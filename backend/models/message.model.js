
import mongoose from "mongoose";

// ==================== REACTION SCHEMA ====================

const reactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    emoji: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

// ==================== MEDIA SCHEMA ====================

const mediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      default: null,
    },
    resourceType: {
      type: String,
      default: "image",
    },
    format: {
      type: String,
      default: "",
    },
    bytes: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

// ==================== MESSAGE SCHEMA ====================

const messageSchema = new mongoose.Schema(
  {
    // Sender
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Receiver
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Text message
    text: {
      type: String,
      default: "",
      maxlength: 10000,
    },

    // Image URL (preserves existing frontend compatibility)
    image: {
      type: String,
      default: null,
    },

    // Image metadata
    imageData: {
      type: mediaSchema,
      default: undefined,
    },

    // File attachment
    file: {
      type: mediaSchema,
      default: undefined,
    },

    // Reply to another message
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },

    // Forwarded message
    isForwarded: {
      type: Boolean,
      default: false,
    },

    // Edit message
    isEdited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
      default: null,
    },

    // Message delivery status
    status: {
      type: String,
      enum: ["sent", "delivered", "seen"],
      default: "sent",
      index: true,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    seenAt: {
      type: Date,
      default: null,
    },

    // Delete message for individual users
    deletedFor: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Delete message for everyone
    deletedForEveryone: {
      type: Boolean,
      default: false,
    },

    // Message reactions
    reactions: {
      type: [reactionSchema],
      default: [],
    },

    // Pin message for individual users
    pinnedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// ==================== INDEXES ====================

messageSchema.index({
  senderId: 1,
  receiverId: 1,
  createdAt: -1,
});

messageSchema.index({
  receiverId: 1,
  status: 1,
  createdAt: -1,
});

messageSchema.index({
  senderId: 1,
  createdAt: -1,
});

messageSchema.index({
  receiverId: 1,
  createdAt: -1,
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
