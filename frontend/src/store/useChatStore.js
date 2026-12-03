
import toast from "react-hot-toast";
import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const getId = (value) => {
  if (!value) return "";
  return String(value?._id || value?.id || value);
};

const getMessageId = (message) =>
  getId(message?._id || message?.id);

const appendUniqueMessage = (messages, newMessage) => {
  if (!newMessage) return messages;

  const newId = getMessageId(newMessage);

  if (newId && messages.some((message) => getMessageId(message) === newId)) {
    return messages;
  }

  return [...messages, newMessage];
};

const updateMessage = (messages, messageId, updates) =>
  messages.map((message) =>
    getMessageId(message) === getId(messageId)
      ? { ...message, ...updates }
      : message
  );

const isSameConversation = (message, userId, currentUserId) => {
  const senderId = getId(message?.senderId);
  const receiverId = getId(message?.receiverId);
  const selectedId = getId(userId);
  const myId = getId(currentUserId);

  return (
    (senderId === selectedId && receiverId === myId) ||
    (senderId === myId && receiverId === selectedId)
  );
};

export const useChatStore = create((set, get) => ({
  users: [],
  messages: [],
  selectedUser: null,

  isUsersLoading: false,
  isMessagesLoading: false,
  isSendingMessage: false,

  unreadCount: 0,
  searchResults: [],
  pagination: null,

  socketListeners: null,

  // ==================== USERS ====================

  getUsers: async () => {
    set({ isUsersLoading: true });

    try {
      const res = await axiosInstance.get("/messages/users");

      const users = Array.isArray(res.data)
        ? res.data
        : res.data?.users || [];

      set({ users });
      return users;
    } catch (error) {
      console.error("getUsers error:", error);
      toast.error(getErrorMessage(error, "Unable to load users"));
      return [];
    } finally {
      set({ isUsersLoading: false });
    }
  },

  // ==================== MESSAGES ====================

  getMessages: async (userId) => {
    if (!userId) return;

    set({
      isMessagesLoading: true,
      messages: [],
      pagination: null,
    });

    try {
      const res = await axiosInstance.get(`/messages/${userId}`);

      set({
        messages: res.data?.messages || [],
        pagination: res.data?.pagination || null,
      });

      return res.data?.messages || [];
    } catch (error) {
      console.error("getMessages error:", error);
      toast.error(getErrorMessage(error, "Unable to load messages"));
      return [];
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();

    if (!selectedUser?._id) {
      toast.error("Select a user first");
      return null;
    }

    set({ isSendingMessage: true });

    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        messageData
      );

      const newMessage = res.data?.message || res.data;

      if (newMessage) {
        set({
          messages: appendUniqueMessage(get().messages, newMessage),
        });
      }

      return newMessage;
    } catch (error) {
      console.error("sendMessage error:", error);
      toast.error(getErrorMessage(error, "Message could not be sent"));
      return null;
    } finally {
      set({ isSendingMessage: false });
    }
  },

  // ==================== MESSAGE STATUS ====================

  markMessagesAsDelivered: async (senderId) => {
    if (!senderId) return;

    try {
      await axiosInstance.patch(`/messages/delivered/${senderId}`);
    } catch (error) {
      console.error("markMessagesAsDelivered error:", error);
    }
  },

  markMessagesAsSeen: async (senderId) => {
    if (!senderId) return;

    try {
      await axiosInstance.patch(`/messages/seen/${senderId}`);
    } catch (error) {
      console.error("markMessagesAsSeen error:", error);
    }
  },

  // ==================== EDIT MESSAGE ====================

  editMessage: async (messageId, text) => {
    try {
      const res = await axiosInstance.patch(
        `/messages/edit/${messageId}`,
        { text }
      );

      const updatedMessage = res.data?.message || res.data;

      if (updatedMessage) {
        set({
          messages: updateMessage(
            get().messages,
            messageId,
            updatedMessage
          ),
        });
      }

      toast.success("Message updated");
      return updatedMessage;
    } catch (error) {
      console.error("editMessage error:", error);
      toast.error(getErrorMessage(error, "Unable to edit message"));
      return null;
    }
  },

  // ==================== DELETE MESSAGE ====================

  deleteMessageForMe: async (messageId) => {
    try {
      await axiosInstance.delete(`/messages/delete/me/${messageId}`);

      set({
        messages: get().messages.filter(
          (message) => getMessageId(message) !== getId(messageId)
        ),
      });

      toast.success("Message deleted for you");
      return true;
    } catch (error) {
      console.error("deleteMessageForMe error:", error);
      toast.error(getErrorMessage(error, "Unable to delete message"));
      return false;
    }
  },

  deleteMessageForEveryone: async (messageId) => {
    try {
      await axiosInstance.delete(
        `/messages/delete/everyone/${messageId}`
      );

      set({
        messages: get().messages.filter(
          (message) => getMessageId(message) !== getId(messageId)
        ),
      });

      toast.success("Message deleted for everyone");
      return true;
    } catch (error) {
      console.error("deleteMessageForEveryone error:", error);
      toast.error(getErrorMessage(error, "Unable to delete message"));
      return false;
    }
  },

  // ==================== REACTIONS ====================

  reactToMessage: async (messageId, emoji) => {
    try {
      const res = await axiosInstance.patch(
        `/messages/reaction/${messageId}`,
        { emoji }
      );

      const updatedMessage = res.data?.message;

      if (updatedMessage) {
        set({
          messages: updateMessage(
            get().messages,
            messageId,
            updatedMessage
          ),
        });
      } else if (res.data?.reactions) {
        set({
          messages: updateMessage(get().messages, messageId, {
            reactions: res.data.reactions,
          }),
        });
      }

      return res.data;
    } catch (error) {
      console.error("reactToMessage error:", error);
      toast.error(getErrorMessage(error, "Unable to add reaction"));
      return null;
    }
  },

  // ==================== FORWARD MESSAGE ====================

  forwardMessage: async (messageId, receiverId) => {
    if (!receiverId) {
      toast.error("Select a user to forward the message");
      return null;
    }

    try {
      const res = await axiosInstance.post(
        `/messages/forward/${messageId}`,
        { receiverId }
      );

      toast.success("Message forwarded");
      return res.data?.message || res.data;
    } catch (error) {
      console.error("forwardMessage error:", error);
      toast.error(getErrorMessage(error, "Unable to forward message"));
      return null;
    }
  },

  // ==================== PIN MESSAGE ====================

 togglePinMessage: async (messageId) => {
  try {
    const res = await axiosInstance.patch(
      `/messages/pin/${messageId}`
    );

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Unable to update pin");
    }

    set((state) => ({
      messages: updateMessage(state.messages, messageId, {
        pinnedBy: res.data.pinnedBy || [],
      }),
    }));

    toast.success(
      res.data.pinned ? "Message pinned" : "Message unpinned"
    );

    return res.data;
  } catch (error) {
    console.error("togglePinMessage error:", error);
    toast.error(getErrorMessage(error, "Unable to update pin"));
    return null;
  }
},

  // ==================== SEARCH MESSAGES ====================

  searchMessages: async (userId, query) => {
    if (!userId || !query?.trim()) {
      set({ searchResults: [] });
      return [];
    }

    try {
      const res = await axiosInstance.get(
        `/messages/${userId}/search`,
        {
          params: { q: query.trim() },
        }
      );

      const results = Array.isArray(res.data)
        ? res.data
        : res.data?.messages || [];

      set({ searchResults: results });
      return results;
    } catch (error) {
      console.error("searchMessages error:", error);
      toast.error(getErrorMessage(error, "Message search failed"));
      return [];
    }
  },

  // ==================== UNREAD COUNT ====================

  getUnreadCount: async () => {
    try {
      const res = await axiosInstance.get("/messages/unread-count");

      const count =
        res.data?.unreadCount ??
        res.data?.count ??
        0;

      set({ unreadCount: count });
      return count;
    } catch (error) {
      console.error("getUnreadCount error:", error);
      return 0;
    }
  },

  // ==================== CLEAR CHAT ====================

  clearChat: async (userId) => {
    const targetId = userId || get().selectedUser?._id;

    if (!targetId) return false;

    try {
      await axiosInstance.delete(`/messages/clear/${targetId}`);

      if (getId(get().selectedUser) === getId(targetId)) {
        set({ messages: [], pagination: null });
      }

      toast.success("Chat cleared");
      return true;
    } catch (error) {
      console.error("clearChat error:", error);
      toast.error(getErrorMessage(error, "Unable to clear chat"));
      return false;
    }
  },

  // ==================== DELETE CONVERSATION ====================

  deleteConversation: async (userId) => {
    const targetId = userId || get().selectedUser?._id;

    if (!targetId) return false;

    try {
      await axiosInstance.delete(
        `/messages/conversation/${targetId}`
      );

      set((state) => ({
        messages:
          getId(state.selectedUser) === getId(targetId)
            ? []
            : state.messages,
        users: state.users.filter(
          (user) => getId(user) !== getId(targetId)
        ),
        selectedUser:
          getId(state.selectedUser) === getId(targetId)
            ? null
            : state.selectedUser,
      }));

      toast.success("Conversation deleted");
      return true;
    } catch (error) {
      console.error("deleteConversation error:", error);
      toast.error(
        getErrorMessage(error, "Unable to delete conversation")
      );
      return false;
    }
  },

  // ==================== SOCKET EVENTS ====================

  subscribeToMessages: () => {
    const { selectedUser } = get();
    const socket = useAuthStore.getState().socket;
    const currentUserId = useAuthStore.getState().authUser?._id;

    if (!selectedUser?._id || !socket) return;

    // Remove previous listeners before adding new ones.
    get().unsubscribeFromMessages();

    const selectedUserId = getId(selectedUser);

    const onNewMessage = (payload) => {
      const message = payload?.message || payload;

      if (
        !isSameConversation(
          message,
          selectedUserId,
          currentUserId
        )
      ) {
        return;
      }

      set((state) => ({
        messages: appendUniqueMessage(state.messages, message),
      }));
    };

    const onMessageUpdated = (payload) => {
      const message = payload?.message || payload;

      if (!message?._id) return;

      set((state) => ({
        messages: updateMessage(
          state.messages,
          message._id,
          message
        ),
      }));
    };

    const onMessageDeleted = (payload) => {
      const messageId = payload?.messageId || payload?.message?._id;

      if (!messageId) return;

      set((state) => ({
        messages: state.messages.filter(
          (message) => getMessageId(message) !== getId(messageId)
        ),
      }));
    };

    const onMessageReaction = (payload) => {
      if (!payload?.messageId) return;

      set((state) => ({
        messages: updateMessage(
          state.messages,
          payload.messageId,
          { reactions: payload.reactions || [] }
        ),
      }));
    };

    const updateStatus = (payload, status) => {
      if (!payload) return;

      set((state) => ({
        messages: state.messages.map((message) => {
          const isCurrentConversation = isSameConversation(
            message,
            selectedUserId,
            currentUserId
          );

          const isMyMessage =
            getId(message.senderId) === getId(currentUserId);

          if (!isCurrentConversation || !isMyMessage) {
            return message;
          }

          return {
            ...message,
            status,
          };
        }),
      }));
    };

    const onMessagesDelivered = (payload) => {
      updateStatus(payload, "delivered");
    };

    const onMessagesSeen = (payload) => {
      updateStatus(payload, "seen");
    };

    const onMessagePinUpdated = (payload) => {
      if (!payload?.messageId) return;

      set((state) => ({
        messages: updateMessage(
          state.messages,
          payload.messageId,
          { pinnedBy: payload.pinnedBy || [] }
        ),
      }));
    };

    const onChatCleared = (payload) => {
      const affectedUserId = getId(payload?.receiverId);

      if (affectedUserId === selectedUserId) {
        set({ messages: [], pagination: null });
      }
    };

    const listeners = {
      newMessage: onNewMessage,
      messageUpdated: onMessageUpdated,
      messageDeleted: onMessageDeleted,
      messageReaction: onMessageReaction,
      messagesDelivered: onMessagesDelivered,
      messagesSeen: onMessagesSeen,
      messagePinUpdated: onMessagePinUpdated,
      chatCleared: onChatCleared,
    };

    Object.entries(listeners).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    set({ socketListeners: listeners });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    const listeners = get().socketListeners;

    if (socket && listeners) {
      Object.entries(listeners).forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    }

    set({ socketListeners: null });
  },

  // ==================== SELECTED USER ====================

  setSelectedUser: (selectedUser) => {
    get().unsubscribeFromMessages();

    set({
      selectedUser,
      messages: [],
      pagination: null,
      searchResults: [],
    });
  },
}));
