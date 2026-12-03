import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  Trash2,
  Pin,
  Forward,
  Check,
  CheckCheck,
  MessageCircle,
  ChevronDown,
  Smile,
} from "lucide-react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./MessageSkeleton";

import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

const REACTIONS = ["❤️", "😂", "👍", "😮", "😢", "🔥"];

const getId = (value) =>
  String(value?._id || value?.id || value || "");

const ChatContainer = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typingUser, setTypingUser] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [showPinnedMessages, setShowPinnedMessages] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardingMessage, setForwardingMessage] = useState(null);
  const [forwardSearch, setForwardSearch] = useState("");
  const [showReactionPickerFor, setShowReactionPickerFor] = useState("");
  const [pendingScrollId, setPendingScrollId] = useState("");

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messageRefs = useRef(new Map());

  // ==================== CHAT STORE ====================

  const selectedUser = useChatStore((state) => state.selectedUser);
  const messages = useChatStore((state) => state.messages);
  const users = useChatStore((state) => state.users);

  const isMessagesLoading = useChatStore(
    (state) => state.isMessagesLoading
  );

  const getMessages = useChatStore((state) => state.getMessages);
  const getUsers = useChatStore((state) => state.getUsers);

  const subscribeToMessages = useChatStore(
    (state) => state.subscribeToMessages
  );

  const unsubscribeFromMessages = useChatStore(
    (state) => state.unsubscribeFromMessages
  );

  const markMessagesAsDelivered = useChatStore(
    (state) => state.markMessagesAsDelivered
  );

  const markMessagesAsSeen = useChatStore(
    (state) => state.markMessagesAsSeen
  );

  const searchMessages = useChatStore(
    (state) => state.searchMessages
  );

  const searchResults = useChatStore(
    (state) => state.searchResults
  );

  const clearChat = useChatStore((state) => state.clearChat);

  const deleteMessageForMe = useChatStore(
    (state) => state.deleteMessageForMe
  );

  const deleteMessageForEveryone = useChatStore(
    (state) => state.deleteMessageForEveryone
  );

  const reactToMessage = useChatStore(
    (state) => state.reactToMessage
  );

  const togglePinMessage = useChatStore(
    (state) => state.togglePinMessage
  );

  const forwardMessage = useChatStore(
    (state) => state.forwardMessage
  );

  // ==================== AUTH STORE ====================

  const socket = useAuthStore((state) => state.socket);
  const authUser = useAuthStore((state) => state.authUser);

  const currentUserId = getId(authUser);
  const selectedUserId = getId(selectedUser);

  // ==================== SCROLL ====================

  const scrollToBottom = useCallback((behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  // ==================== LOAD CHAT ====================

  useEffect(() => {
    if (!selectedUserId) return;

    let isActive = true;

    const loadChat = async () => {
      await getMessages(selectedUserId);

      if (!isActive) return;

      await markMessagesAsDelivered(selectedUserId);
      await markMessagesAsSeen(selectedUserId);

      if (isActive) {
        scrollToBottom("instant");
      }
    };

    subscribeToMessages();
    loadChat();

    return () => {
      isActive = false;
      unsubscribeFromMessages();
      messageRefs.current.clear();
    };
  }, [
    selectedUserId,
    getMessages,
    markMessagesAsDelivered,
    markMessagesAsSeen,
    subscribeToMessages,
    unsubscribeFromMessages,
    scrollToBottom,
  ]);

  // ==================== AUTO SCROLL ====================
  useEffect(() => {
  if (pendingScrollId) return;

  const container = messagesContainerRef.current;

  if (!container) return;

  const isNearBottom =
    container.scrollHeight -
    container.scrollTop -
    container.clientHeight < 150;

  if (isNearBottom) {
    scrollToBottom();
  }
}, [messages, scrollToBottom, pendingScrollId]);

  // ==================== PINNED MESSAGE SCROLL ====================

useEffect(() => {
  if (!pendingScrollId || searchQuery) return;

  const messageElement = messageRefs.current.get(pendingScrollId);
  const container = messagesContainerRef.current;

  if (!messageElement || !container) return;

  const containerRect = container.getBoundingClientRect();
  const messageRect = messageElement.getBoundingClientRect();

  const targetScrollTop =
    container.scrollTop +
    messageRect.top -
    containerRect.top -
    (container.clientHeight - messageElement.clientHeight) / 2;

  container.scrollTo({
    top: targetScrollTop,
    behavior: "smooth",
  });

  const timer = setTimeout(() => {
    setPendingScrollId("");
  }, 500);

  return () => clearTimeout(timer);
}, [pendingScrollId, searchQuery, messages]);

  // ==================== TYPING EVENTS ====================

  useEffect(() => {
    if (!socket || !selectedUserId) return;

    const handleTypingStart = (payload) => {
      if (getId(payload?.senderId) === selectedUserId) {
        setTypingUser(true);
      }
    };

    const handleTypingStop = (payload) => {
      if (getId(payload?.senderId) === selectedUserId) {
        setTypingUser(false);
      }
    };

    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [socket, selectedUserId]);

  // ==================== HEADER EVENTS ====================

  useEffect(() => {
    const openSearch = () => {
      setShowSearch(true);
      setShowMenu(false);
    };

    const openMenu = () => {
      setShowMenu((previous) => !previous);
      setShowSearch(false);
    };

    window.addEventListener("chat:open-search", openSearch);
    window.addEventListener("chat:open-menu", openMenu);

    return () => {
      window.removeEventListener("chat:open-search", openSearch);
      window.removeEventListener("chat:open-menu", openMenu);
    };
  }, []);

  // ==================== SEARCH MESSAGES ====================

  useEffect(() => {
    if (!searchQuery.trim()) return;

    const timer = setTimeout(() => {
      searchMessages(selectedUserId, searchQuery);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedUserId, searchMessages]);

  // ==================== FILTERED MESSAGES ====================

  const filteredMessages = searchQuery.trim()
    ? searchResults
    : messages;

  // ==================== PINNED MESSAGES ====================

  const pinnedMessages = messages.filter((message) => {
    return (
      Array.isArray(message.pinnedBy) &&
      message.pinnedBy.some(
        (id) => getId(id) === currentUserId
      )
    );
  });

const handlePinnedClick = (messageId) => {
  setPendingScrollId(messageId);
  setShowSearch(false);
  setSearchQuery("");
  setShowPinnedMessages(false);
};

  // ==================== FILTERED FORWARD USERS ====================

  const filteredUsers = users.filter((user) => {
    if (getId(user) === currentUserId) return false;

    const query = forwardSearch.trim().toLowerCase();

    const name = user.fullName || user.name || "";
    const email = user.email || "";
    const username = user.username || "";

    return (
      name.toLowerCase().includes(query) ||
      email.toLowerCase().includes(query) ||
      username.toLowerCase().includes(query)
    );
  });

  // ==================== CLEAR CHAT ====================

  const handleClearChat = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear this chat?"
    );

    if (!confirmed) return;

    await clearChat(selectedUserId);
    setShowMenu(false);
  };

  // ==================== DELETE MESSAGE ====================

  const handleDeleteMessage = async (message) => {
    const messageId = getId(message);

    if (!messageId) return;

    const isMine = getId(message.senderId) === currentUserId;

    if (isMine) {
      const deleteForEveryone = window.confirm(
        "Delete this message for everyone? Press Cancel to delete only for yourself."
      );

      if (deleteForEveryone) {
        await deleteMessageForEveryone(messageId);
      } else {
        await deleteMessageForMe(messageId);
      }
    } else {
      await deleteMessageForMe(messageId);
    }
  };

  // ==================== REACTIONS ====================

  const handleReaction = async (messageId, emoji) => {
  await reactToMessage(messageId, emoji);
  setShowReactionPickerFor("");
  };

  // ==================== PIN / UNPIN ====================

  const handlePin = async (messageId) => {
    await togglePinMessage(messageId);
  };

  // ==================== FORWARD MESSAGE ====================

  const handleOpenForward = async (message) => {
    setForwardingMessage(message);
    setForwardSearch("");
    setShowForwardModal(true);

    if (users.length === 0) {
      await getUsers();
    }
  };

  const handleCloseForward = () => {
    setShowForwardModal(false);
    setForwardingMessage(null);
    setForwardSearch("");
  };

  const handleForward = async (receiverId) => {
    if (!forwardingMessage) return;

    const result = await forwardMessage(
      getId(forwardingMessage),
      receiverId
    );

    if (result) {
      handleCloseForward();
    }
  };

  // ==================== MESSAGE HELPERS ====================

  const isMyMessage = (message) =>
    getId(message.senderId) === currentUserId;

  const isPinnedByMe = (message) =>
    Array.isArray(message.pinnedBy) &&
    message.pinnedBy.some(
      (id) => getId(id) === currentUserId
    );

  const getMessageStatus = (message) => {
    if (message.status) return message.status;
    if (message.seen || message.seenAt) return "seen";
    if (message.delivered || message.deliveredAt) return "delivered";

    return "sent";
  };

  const renderStatus = (message) => {
    const status = getMessageStatus(message);

    if (status === "seen") {
      return <CheckCheck className="size-3.5 text-sky-300" />;
    }

    if (status === "delivered") {
      return <CheckCheck className="size-3.5 text-slate-300" />;
    }

    return <Check className="size-3.5 text-slate-400" />;
  };

  if (!selectedUser) return null;

  // ==================== UI ====================

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#0e111a]">
      <ChatHeader />

      {/* SEARCH BAR */}

      {showSearch && (
        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#151925] px-4 py-3">
          <Search className="size-4 shrink-0 text-slate-500" />

          <input
            autoFocus
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search messages..."
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />

          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setShowSearch(false);
            }}
            className="icon-button size-8"
            aria-label="Close search"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* MORE MENU */}

      {showMenu && (
        <div className="relative z-20">
          <div className="absolute right-4 top-2 w-52 rounded-xl border border-white/10 bg-[#1b2030] p-2 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setShowSearch(true);
                setShowMenu(false);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-white/[0.06]"
            >
              <Search className="size-4" />
              Search messages
            </button>

            <button
              type="button"
              onClick={handleClearChat}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="size-4" />
              Clear chat
            </button>
          </div>
        </div>
      )}


      {/* PINNED MESSAGES */}

      {pinnedMessages.length > 0 && (
        <div className="border-b border-white/[0.06] bg-[#151925] px-4 py-3">
          <button
            type="button"
            onClick={() => setShowPinnedMessages((prev) => !prev)}
            className="flex w-full items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Pin className="size-4 text-violet-400" />

              <span className="text-sm font-semibold text-violet-300">
                Pinned Messages
              </span>

              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-xs text-violet-300">
                {pinnedMessages.length}
              </span>
            </div>

            <ChevronDown
              className={`size-4 text-slate-400 transition-transform ${
                showPinnedMessages ? "rotate-180" : ""
              }`}
            />
          </button>

          {showPinnedMessages && (
            <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
              {pinnedMessages.map((message) => {
                const preview =
                  message.text ||
                  message.content ||
                  (message.image || message.media?.url
                    ? "📷 Image"
                    : message.file?.name || "Attachment");

                return (
                  <div
                    key={getId(message)}
                    className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-slate-300">
                        {preview}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {message.createdAt
                          ? formatMessageTime(message.createdAt)
                          : ""}
                      </p>
                    </div>

                    {/* CLICK PIN ICON TO JUMP TO MESSAGE */}

                    <button
                      type="button"
                      title="Go to message"
                      onClick={() => handlePinnedClick(getId(message))}
                      className="icon-button size-8 shrink-0 text-violet-400 hover:bg-violet-500/10"
                    >
                      <Pin className="size-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}


      {/* MESSAGES AREA */}

      <div
        ref={messagesContainerRef}
        onScroll={(event) => {
          const element = event.currentTarget;

          const distanceFromBottom =
            element.scrollHeight -
            element.scrollTop -
            element.clientHeight;

          setShowScrollButton(distanceFromBottom > 250);
        }}
       className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5 sm:px-5 sm:py-6"
      >
        {isMessagesLoading ? (
          <MessageSkeleton />
        ) : filteredMessages.length === 0 ? (
          <div className="flex h-full min-h-[250px] flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03]">
              {searchQuery ? (
                <Search className="size-7 text-slate-500" />
              ) : (
                <MessageCircle className="size-7 text-violet-300" />
              )}
            </div>

            <p className="text-sm font-semibold text-slate-300">
              {searchQuery
                ? "No matching messages"
                : "Start a conversation"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {searchQuery
                ? "Try a different search term"
                : `Send a message to ${
                    selectedUser.fullName ||
                    selectedUser.name ||
                    "your contact"
                  }`}
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl flex-col gap-4">
            {filteredMessages.map((message) => {
              const mine = isMyMessage(message);
              const pinned = isPinnedByMe(message);
              const messageId = getId(message);

              const senderName =
                message.senderId?.fullName ||
                message.senderId?.name ||
                selectedUser.fullName ||
                selectedUser.name ||
                "User";

              const messageText =
                message.text ||
                message.content ||
                "";

              const messageImage =
                message.image ||
                message.media?.url ||
                "";

              const reactions = Array.isArray(message.reactions)
                ? message.reactions
                : [];

              return (
              <div
                    key={messageId}
                    ref={(element) => {
                      if (element) messageRefs.current.set(messageId, element);
                      else messageRefs.current.delete(messageId);
                    }}
                    className={`group relative flex w-full ${
                      mine ? "justify-end" : "justify-start"
                    }`}
                  >
                  <div
                    className={`flex max-w-[88%] items-end gap-2 sm:max-w-[75%] ${
                      mine ? "flex-row-reverse" : ""
                    }`}
                  >
                    {!mine && (
                      <div className="mb-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-semibold text-violet-300">
                        {(senderName[0] || "U").toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      {/* MESSAGE BUBBLE */}

                      <div
                        className={`relative min-w-[90px] overflow-visible px-3.5 py-2.5 shadow-sm ${
                          mine ? "message-out" : "message-in"
                        }`}
                      >
                        {message.isForwarded && (
                          <p className="mb-1 flex items-center gap-1 text-[10px] italic opacity-60">
                            <Forward className="size-3" />
                            Forwarded
                          </p>
                        )}

                        {messageImage && (
                          <a
                            href={messageImage}
                            target="_blank"
                            rel="noreferrer"
                            className="mb-2 block"
                          >
                            <img
                              src={messageImage}
                              alt="Shared attachment"
                              loading="lazy"
                              className="max-h-72 w-full rounded-xl object-cover"
                            />
                          </a>
                        )}

                        {messageText && (
                          <p className="whitespace-pre-wrap break-words text-sm leading-6">
                            {messageText}
                          </p>
                        )}

                        {!messageText && !messageImage && (
                          <p className="text-xs italic opacity-70">
                            Message unavailable
                          </p>
                        )}
                    {/* REACTION BADGE */}

                      {reactions.length > 0 && (
                        <div className="absolute -bottom-2 left-3 z-10">
                          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#30364A] px-2 py-1 shadow-md">
                            {[...new Set(
                              reactions.map((r) => r.emoji || r)
                            )].map((emoji) => (
                              <span key={emoji} className="text-xs">
                                {emoji}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                        <div
                          className={`mt-1.5 flex items-center justify-end gap-1.5 ${
                            mine ? "text-white/60" : "text-slate-500"
                          }`}
                        >
                          {message.createdAt && (
                            <span className="text-[10px]">
                              {formatMessageTime(message.createdAt)}
                            </span>
                          )}

                          {mine && renderStatus(message)}
                        </div>
                      </div>

                      {/* MESSAGE ACTIONS */}

                     <div
                        className={`mt-1 flex items-center gap-1 opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 group-hover:pointer-events-auto ${
                          mine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.06] bg-[#171b28] px-1">
                          <div className="relative">
                      <button
                        type="button"
                        title="React to message"
                        onClick={() =>
                          setShowReactionPickerFor((prev) =>
                            prev === messageId ? "" : messageId
                          )
                        }
                        className="icon-button size-7"
                      >
                        <Smile className="size-4" />
                      </button>

                      {showReactionPickerFor === messageId && (
                        <div className="absolute bottom-full right-0 left-auto z-30 mb-2 flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-1 rounded-full border border-white/10 bg-[#252a3a] p-2 shadow-xl">
                          {REACTIONS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleReaction(messageId, emoji)}
                              className="rounded-full p-1.5 text-lg transition hover:scale-125 hover:bg-white/10"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                          {/* PIN / UNPIN */}

                          <button
                            type="button"
                            title={
                              pinned ? "Unpin message" : "Pin message"
                            }
                            onClick={() => handlePin(messageId)}
                            className={`icon-button size-7 ${
                              pinned ? "text-violet-400" : ""
                            }`}
                          >
                            <Pin className="size-3.5" />
                          </button>

                          {/* FORWARD */}

                          <button
                            type="button"
                            title="Forward message"
                            onClick={() => handleOpenForward(message)}
                            className="icon-button size-7"
                          >
                            <Forward className="size-3.5" />
                          </button>

                          {/* DELETE */}

                          <button
                            type="button"
                            title="Delete message"
                            onClick={() => handleDeleteMessage(message)}
                            className="icon-button size-7 hover:text-rose-400"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* PINNED LABEL */}

                      {pinned && (
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-violet-300">
                          <Pin className="size-3" />
                          Pinned message
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>
        )}

        {/* TYPING INDICATOR */}

        {typingUser && (
          <div className="sticky bottom-1 mt-3 flex items-center gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-1 rounded-full border border-white/[0.06] bg-[#1b2030] px-3 py-2">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>

            <span>
              {selectedUser.fullName ||
                selectedUser.name ||
                "User"} is typing...
            </span>
          </div>
        )}

        {/* SCROLL TO BOTTOM */}

        {showScrollButton && (
          <button
            type="button"
            onClick={() => scrollToBottom()}
            aria-label="Scroll to latest message"
            className="icon-button absolute bottom-4 right-4 size-10 rounded-full border border-white/10 bg-[#252a3a] text-white shadow-xl"
          >
            <ChevronDown className="size-5" />
          </button>
        )}
      </div>

      {/* FORWARD MODAL */}

      {showForwardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseForward();
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#171b28] shadow-2xl">
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
              <div>
                <h3 className="font-semibold text-white">
                  Forward message
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Select a person to forward this message
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForward}
                className="icon-button size-8"
                aria-label="Close forward dialog"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* SEARCH USERS */}

            <div className="p-4">
              <input
                type="text"
                autoFocus
                value={forwardSearch}
                onChange={(event) =>
                  setForwardSearch(event.target.value)
                }
                placeholder="Search people..."
                className="custom-input w-full"
              />

              {/* USERS LIST */}

              <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
                {filteredUsers.map((user) => {
                  const name = user.fullName || user.name || "User";

                  return (
                    <button
                      key={getId(user)}
                      type="button"
                      onClick={() => handleForward(getId(user))}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-white/[0.06]"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-500/20 text-sm font-semibold text-violet-300">
                        {user.profilePic ? (
                          <img
                            src={user.profilePic}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          name[0].toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {name}
                        </p>

                        <p className="truncate text-xs text-slate-500">
                          {user.email || user.username || ""}
                        </p>
                      </div>

                      <Forward className="size-4 text-slate-400" />
                    </button>
                  );
                })}

                {filteredUsers.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No users found
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <MessageInput />
    </div>
  );
};

export default ChatContainer;
