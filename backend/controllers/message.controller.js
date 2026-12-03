import mongoose from "mongoose";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { io } from "../lib/socket.js";
import cloudinary from "../lib/cloudinary.js";

// ==================== CONFIGURATION ====================

const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const MAX_TEXT_LENGTH = 10000;
const EDIT_DELETE_LIMIT = 15 * 60 * 1000;

const ALLOWED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "application/zip",
  "application/octet-stream",
]);

// ==================== HELPERS ====================

const isValidId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const emitToUser = (userId, event, data) => {
  if (!userId) return;
  io.to(`user:${userId.toString()}`).emit(event, data);
};

const notifyConversation = (senderId, receiverId, event, data) => {
  emitToUser(senderId, event, data);
  emitToUser(receiverId, event, data);
};

const getConversationFilter = (userId, receiverId) => ({
  $or: [
    { senderId: userId, receiverId },
    { senderId: receiverId, receiverId: userId },
  ],
});

const getMediaInfo = (dataUri, { imageOnly = false } = {}) => {
  if (typeof dataUri !== "string" || !dataUri.startsWith("data:")) {
    throw new Error("Media must be provided as a base64 data URL.");
  }

  const match = dataUri.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("Invalid media data. Please select the file again.");
  }

  const mimeType = match[1].toLowerCase();
  const base64Data = match[2].replace(/\s/g, "");

  if (!ALLOWED_MEDIA_TYPES.has(mimeType)) {
    throw new Error("This file type is not supported.");
  }

  if (imageOnly && !mimeType.startsWith("image/")) {
    throw new Error("Please upload a valid image.");
  }

  const estimatedBytes = Math.floor((base64Data.length * 3) / 4);
  if (!base64Data || estimatedBytes > MAX_MEDIA_BYTES) {
    throw new Error("Each attachment must be 8 MB or smaller.");
  }

  return { estimatedBytes };
};

const uploadMedia = async (dataUri, folder, options = {}) => {
  if (!dataUri) return null;

  getMediaInfo(dataUri, options);

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "auto",
    allowed_formats: [
      "jpg", "jpeg", "png", "webp", "gif", "avif",
      "mp4", "webm", "mp3", "wav", "ogg",
      "pdf", "doc", "docx", "xls", "xlsx",
      "ppt", "pptx", "txt", "zip",
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format || "",
    bytes: result.bytes || 0,
  };
};

const isMessageVisibleToUser = (message, userId) =>
  !message.deletedFor?.some((id) => id.toString() === userId.toString()) &&
  !message.deletedForEveryone;

const validateText = (text, { required = false } = {}) => {
  if (text !== undefined && typeof text !== "string") {
    return "Message text must be a string.";
  }

  if (typeof text === "string" && text.length > MAX_TEXT_LENGTH) {
    return `Message cannot exceed ${MAX_TEXT_LENGTH} characters.`;
  }

  if (required && (typeof text !== "string" || !text.trim())) {
    return "Message text is required.";
  }

  return null;
};

const sendServerError = (res, error, fallbackMessage) => {
  console.error(fallbackMessage, error);
  return res.status(500).json({
    message: fallbackMessage,
    success: false,
  });
};

// ==================== GET USERS ====================

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id },
    })
      .select("-password")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json(users);
  } catch (error) {
    return sendServerError(res, error, "Unable to get users.");
  }
};

// ==================== GET MESSAGES ====================

export const getMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: receiverId } = req.params;

    if (!isValidId(receiverId)) {
      return res.status(400).json({
        message: "Invalid receiver ID.",
        success: false,
      });
    }

    if (userId.toString() === receiverId) {
      return res.status(400).json({
        message: "You cannot open a conversation with yourself.",
        success: false,
      });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    const parsedPage = Number.parseInt(req.query.page, 10);
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, 100)
        : 30;

    const filter = {
      ...getConversationFilter(userId, receiverId),
      deletedFor: { $ne: userId },
    };

    const [total, messages] = await Promise.all([
      Message.countDocuments(filter),
      Message.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return res.status(200).json({
      messages: messages.reverse(),
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total,
      },
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to get messages.");
  }
};

// ==================== SEND MESSAGE ====================

export const sendMessage = async (req, res) => {
  let uploadedImage = null;
  let uploadedFile = null;

  try {
    const { text, image, file, replyTo } = req.body || {};
    const { receiverId } = req.params;
    const senderId = req.user._id;

    if (!isValidId(receiverId)) {
      return res.status(400).json({
        message: "Invalid receiver ID.",
        success: false,
      });
    }

    if (senderId.toString() === receiverId) {
      return res.status(400).json({
        message: "You cannot message yourself.",
        success: false,
      });
    }

    const textError = validateText(text);
    if (textError) {
      return res.status(400).json({ message: textError, success: false });
    }

    if (!text?.trim() && !image && !file) {
      return res.status(400).json({
        message: "Message cannot be empty.",
        success: false,
      });
    }

    if (image && file) {
      return res.status(400).json({
        message: "Send either an image or a file in one message.",
        success: false,
      });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({
        message: "Receiver not found.",
        success: false,
      });
    }

    // Validate reply before uploading anything to Cloudinary.
    if (replyTo) {
      if (!isValidId(replyTo)) {
        return res.status(400).json({
          message: "Invalid reply message ID.",
          success: false,
        });
      }

      const originalMessage = await Message.findOne({
        _id: replyTo,
        ...getConversationFilter(senderId, receiverId),
        deletedFor: { $ne: senderId },
        deletedForEveryone: { $ne: true },
      }).select("_id");

      if (!originalMessage) {
        return res.status(404).json({
          message: "The message you are replying to was not found.",
          success: false,
        });
      }
    }

    // Validate attachment payloads before starting external uploads.
    if (image) getMediaInfo(image, { imageOnly: true });
    if (file) getMediaInfo(file);

    if (image) {
      uploadedImage = await uploadMedia(image, "chat-app/images", {
        imageOnly: true,
      });
    }

    if (file) {
      uploadedFile = await uploadMedia(file, "chat-app/files");
    }

    const message = await Message.create({
      senderId,
      receiverId,
      text: typeof text === "string" ? text.trim() : "",
      image: uploadedImage?.url || null,
      imageData: uploadedImage || undefined,
      file: uploadedFile || undefined,
      replyTo: replyTo || null,
      status: "sent",
    });

    // The sender receives the HTTP response; the recipient receives this event.
    emitToUser(receiverId, "newMessage", message);

    return res.status(201).json({
      message,
      success: true,
    });
  } catch (error) {
    // Remove newly uploaded assets if message creation fails.
    const uploadedAssets = [uploadedImage, uploadedFile].filter(
      (asset) => asset?.publicId
    );

    await Promise.allSettled(
      uploadedAssets.map((asset) =>
        cloudinary.uploader.destroy(asset.publicId, {
          resource_type: asset.resourceType || "image",
        })
      )
    );

    if (
      error.message?.includes("Media") ||
      error.message?.includes("file type") ||
      error.message?.includes("image") ||
      error.message?.includes("8 MB") ||
      error.message?.includes("base64")
    ) {
      return res.status(400).json({
        message: error.message,
        success: false,
      });
    }

    return sendServerError(res, error, "Unable to send message.");
  }
};

// ==================== EDIT MESSAGE ====================

export const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { text } = req.body || {};
    const userId = req.user._id;

    if (!isValidId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID.",
        success: false,
      });
    }

    const textError = validateText(text, { required: true });
    if (textError) {
      return res.status(400).json({ message: textError, success: false });
    }

    const message = await Message.findOne({
      _id: messageId,
      senderId: userId,
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found or you are not allowed to edit it.",
        success: false,
      });
    }

    if (Date.now() - message.createdAt.getTime() > EDIT_DELETE_LIMIT) {
      return res.status(403).json({
        message: "The 15-minute message editing limit has expired.",
        success: false,
      });
    }

    message.text = text.trim();
    message.isEdited = true;
    message.editedAt = new Date();

    await message.save();

    notifyConversation(
      message.senderId,
      message.receiverId,
      "messageUpdated",
      message
    );

    return res.status(200).json({ message, success: true });
  } catch (error) {
    return sendServerError(res, error, "Unable to edit message.");
  }
};

// ==================== DELETE FOR EVERYONE ====================

export const deleteMessageForEveryone = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    if (!isValidId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID.",
        success: false,
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      senderId: userId,
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found or you are not allowed to delete it.",
        success: false,
      });
    }

    if (Date.now() - message.createdAt.getTime() > EDIT_DELETE_LIMIT) {
      return res.status(403).json({
        message: "The 15-minute message deletion limit has expired.",
        success: false,
      });
    }

    message.deletedForEveryone = true;
    message.text = "";
    message.image = null;
    message.imageData = undefined;
    message.file = undefined;
    message.reactions = [];

    await message.save();

    notifyConversation(
      message.senderId,
      message.receiverId,
      "messageDeleted",
      { messageId: message._id.toString() }
    );

    return res.status(200).json({
      message: "Message deleted for everyone.",
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to delete message.");
  }
};

// ==================== DELETE FOR ME ====================

export const deleteMessageForMe = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    if (!isValidId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID.",
        success: false,
      });
    }

    const result = await Message.updateOne(
      {
        _id: messageId,
        $or: [{ senderId: userId }, { receiverId: userId }],
        deletedFor: { $ne: userId },
      },
      { $addToSet: { deletedFor: userId } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Message not found or already deleted from your chat.",
        success: false,
      });
    }

    emitToUser(userId, "messageDeletedForMe", {
      messageId,
    });

    return res.status(200).json({
      message: "Message deleted from your chat.",
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to delete message.");
  }
};

// ==================== MESSAGE REACTIONS ====================

export const reactToMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body || {};
    const userId = req.user._id;

    const allowedEmojis = [
      "❤️", "😂", "👍", "🔥", "😮",
      "😢", "👏", "😍", "🙏", "🎉",
    ];

    if (!isValidId(messageId) || !allowedEmojis.includes(emoji)) {
      return res.status(400).json({
        message: "Invalid message ID or reaction.",
        success: false,
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      $or: [{ senderId: userId }, { receiverId: userId }],
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found.",
        success: false,
      });
    }

    const existingReaction = message.reactions.find(
      (reaction) => reaction.userId.toString() === userId.toString()
    );

    if (existingReaction?.emoji === emoji) {
      message.reactions = message.reactions.filter(
        (reaction) => reaction.userId.toString() !== userId.toString()
      );
    } else if (existingReaction) {
      existingReaction.emoji = emoji;
    } else {
      message.reactions.push({ userId, emoji });
    }

    await message.save();

    const reactionData = {
      messageId: message._id.toString(),
      reactions: message.reactions,
    };

    notifyConversation(
      message.senderId,
      message.receiverId,
      "messageReaction",
      reactionData
    );

    return res.status(200).json({
      reactions: message.reactions,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to update reaction.");
  }
};

// ==================== FORWARD MESSAGE ====================

export const forwardMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { receiverId } = req.body || {};
    const senderId = req.user._id;

    if (!isValidId(messageId) || !isValidId(receiverId)) {
      return res.status(400).json({
        message: "Invalid message ID or receiver ID.",
        success: false,
      });
    }

    if (senderId.toString() === receiverId) {
      return res.status(400).json({
        message: "You cannot forward a message to yourself.",
        success: false,
      });
    }

    const original = await Message.findOne({
      _id: messageId,
      $or: [{ senderId }, { receiverId: senderId }],
      deletedFor: { $ne: senderId },
      deletedForEveryone: { $ne: true },
    });

    if (!original || !isMessageVisibleToUser(original, senderId)) {
      return res.status(404).json({
        message: "Original message not found.",
        success: false,
      });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({
        message: "Receiver not found.",
        success: false,
      });
    }

    const forwardedMessage = await Message.create({
      senderId,
      receiverId,
      text: original.text || "",
      image: original.image || null,
      imageData: original.imageData || undefined,
      file: original.file || undefined,
      isForwarded: true,
      status: "sent",
    });

    emitToUser(receiverId, "newMessage", forwardedMessage);

    return res.status(201).json({
      message: forwardedMessage,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to forward message.");
  }
};

// ==================== MARK AS DELIVERED ====================

export const markMessagesAsDelivered = async (req, res) => {
  try {
    const { senderId } = req.params;
    const receiverId = req.user._id;

    if (!isValidId(senderId)) {
      return res.status(400).json({
        message: "Invalid sender ID.",
        success: false,
      });
    }

    if (senderId === receiverId.toString()) {
      return res.status(400).json({
        message: "Invalid sender ID.",
        success: false,
      });
    }

    const result = await Message.updateMany(
      {
        senderId,
        receiverId,
        status: "sent",
        deletedFor: { $ne: receiverId },
        deletedForEveryone: { $ne: true },
      },
      {
        $set: {
          status: "delivered",
          deliveredAt: new Date(),
        },
      }
    );

    const data = {
      senderId,
      receiverId: receiverId.toString(),
      modifiedCount: result.modifiedCount,
    };

    emitToUser(senderId, "messagesDelivered", data);

    return res.status(200).json({
      message: "Messages marked as delivered.",
      ...data,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to update delivery status.");
  }
};

// ==================== MARK AS SEEN ====================

export const markMessagesAsSeen = async (req, res) => {
  try {
    const { senderId } = req.params;
    const receiverId = req.user._id;

    if (!isValidId(senderId)) {
      return res.status(400).json({
        message: "Invalid sender ID.",
        success: false,
      });
    }

    if (senderId === receiverId.toString()) {
      return res.status(400).json({
        message: "Invalid sender ID.",
        success: false,
      });
    }

    const now = new Date();

    const result = await Message.updateMany(
      {
        senderId,
        receiverId,
        status: { $in: ["sent", "delivered"] },
        deletedFor: { $ne: receiverId },
        deletedForEveryone: { $ne: true },
      },
      {
        $set: {
          status: "seen",
          deliveredAt: now,
          seenAt: now,
        },
      }
    );

    const data = {
      senderId,
      receiverId: receiverId.toString(),
      modifiedCount: result.modifiedCount,
    };

    emitToUser(senderId, "messagesSeen", data);

    return res.status(200).json({
      message: "Messages marked as seen.",
      ...data,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to update seen status.");
  }
};

// ==================== UNREAD COUNT ====================

export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;

    const unreadCount = await Message.countDocuments({
      receiverId: userId,
      status: { $ne: "seen" },
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    });

    return res.status(200).json({
      unreadCount,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to get unread count.");
  }
};

// ==================== PIN / UNPIN MESSAGE ====================

export const togglePinMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    if (!isValidId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID.",
        success: false,
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      $or: [{ senderId: userId }, { receiverId: userId }],
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found.",
        success: false,
      });
    }

    const alreadyPinned = message.pinnedBy.some(
      (id) => id.toString() === userId.toString()
    );

    if (alreadyPinned) {
      message.pinnedBy = message.pinnedBy.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      message.pinnedBy.push(userId);
    }

    await message.save();

    const pinData = {
      messageId: message._id.toString(),
      pinned: !alreadyPinned,
      pinnedBy: message.pinnedBy,
    };

    // Pinning is per-user, so notify only this user's connected devices.
    emitToUser(userId, "messagePinUpdated", pinData);

    return res.status(200).json({
      pinned: !alreadyPinned,
      pinnedBy: message.pinnedBy,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to update pinned message.");
  }
};

// ==================== SEARCH MESSAGES ====================

export const searchMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: receiverId } = req.params;
    const { q } = req.query;

    if (!isValidId(receiverId)) {
      return res.status(400).json({
        message: "Invalid receiver ID.",
        success: false,
      });
    }

    if (userId.toString() === receiverId) {
      return res.status(400).json({
        message: "You cannot search a conversation with yourself.",
        success: false,
      });
    }

    if (typeof q !== "string" || !q.trim()) {
      return res.status(400).json({
        message: "A search query is required.",
        success: false,
      });
    }

    if (q.trim().length > 100) {
      return res.status(400).json({
        message: "Search query cannot exceed 100 characters.",
        success: false,
      });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    const escapedQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const messages = await Message.find({
      ...getConversationFilter(userId, receiverId),
      text: { $regex: escapedQuery, $options: "i" },
      deletedFor: { $ne: userId },
      deletedForEveryone: { $ne: true },
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      messages,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to search messages.");
  }
};

// ==================== CLEAR CHAT ====================

export const clearChat = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: receiverId } = req.params;

    if (!isValidId(receiverId)) {
      return res.status(400).json({
        message: "Invalid receiver ID.",
        success: false,
      });
    }

    if (userId.toString() === receiverId) {
      return res.status(400).json({
        message: "You cannot clear a conversation with yourself.",
        success: false,
      });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    const result = await Message.updateMany(
      {
        ...getConversationFilter(userId, receiverId),
        deletedFor: { $ne: userId },
      },
      {
        $addToSet: { deletedFor: userId },
      }
    );

    emitToUser(userId, "chatCleared", { receiverId });

    return res.status(200).json({
      message: "Chat cleared successfully.",
      modifiedCount: result.modifiedCount,
      success: true,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to clear chat.");
  }
};

// ==================== DELETE CONVERSATION ====================

// There is no separate Conversation model in the current project.
// Therefore, this currently hides this user's messages in the same way as clearChat.
export const deleteConversation = async (req, res) => clearChat(req, res);