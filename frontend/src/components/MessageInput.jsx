
import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Send,
  X,
  LoaderCircle,
  Smile,
} from "lucide-react";
import toast from "react-hot-toast";

import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const selectedUser = useChatStore((state) => state.selectedUser);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const isSendingMessage = useChatStore(
    (state) => state.isSendingMessage
  );

  const socket = useAuthStore((state) => state.socket);

  const stopTyping = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTyping && selectedUser?._id) {
      socket?.emit("typing:stop", {
        receiverId: selectedUser._id,
      });
    }

    setIsTyping(false);
  };

  const handleTyping = (value) => {
    setText(value);

    if (!selectedUser?._id || !socket) return;

    if (value.trim() && !isTyping) {
      socket.emit("typing:start", {
        receiverId: selectedUser._id,
      });

      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing:stop", {
        receiverId: selectedUser._id,
      });

      setIsTyping(false);
      typingTimeoutRef.current = null;
    }, 1500);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImage(reader.result);
      setImagePreview(reader.result);
    };

    reader.onerror = () => {
      toast.error("Unable to read image");
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSendMessage = async (event) => {
    event?.preventDefault();

    const trimmedText = text.trim();

    if (!trimmedText && !image) return;
    if (isSendingMessage) return;

    stopTyping();

    const messageData = {
      text: trimmedText,
      image: image || undefined,
    };

    const result = await sendMessage(messageData);

    if (result) {
      setText("");
      removeImage();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage(event);
    }
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (socket && selectedUser?._id) {
        socket.emit("typing:stop", {
          receiverId: selectedUser._id,
        });
      }
    };
  }, [socket, selectedUser?._id]);

  return (
    <form
      onSubmit={handleSendMessage}
      className="shrink-0 border-t border-white/[0.06] bg-[#11141e] px-3 py-3 sm:px-5 sm:py-4"
    >
      {/* Image preview */}
      {imagePreview && (
        <div className="animate-fade-in mb-3 flex items-start gap-3">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Selected attachment"
              className="size-20 rounded-xl border border-white/10 object-cover"
            />

            <button
              type="button"
              onClick={removeImage}
              aria-label="Remove image"
              className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full border border-white/10 bg-[#272b3b] text-white shadow-lg hover:bg-rose-500"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <p className="pt-1 text-xs text-slate-400">
            Image ready to send
          </p>
        </div>
      )}

      <div className="flex items-end gap-2 sm:gap-3">
        {/* Image attachment */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach image"
          title="Attach image"
          className="icon-button size-11 shrink-0 rounded-xl border border-white/[0.06] bg-white/[0.03] hover:border-violet-400/30 hover:text-violet-300"
        >
          <ImagePlus className="size-5" />
        </button>

        {/* Message field */}
        <div className="flex min-h-11 min-w-0 flex-1 items-end rounded-xl border border-white/[0.07] bg-[#1a1e2b] px-3 transition focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/10">
          <textarea
            value={text}
            onChange={(event) => handleTyping(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            maxLength={5000}
            className="max-h-32 min-h-11 w-full resize-none bg-transparent py-3 text-sm leading-5 text-white outline-none placeholder:text-slate-500"
          />

          <span className="mb-3 ml-2 shrink-0 text-[10px] text-slate-600">
            {text.length > 4500 ? `${text.length}/5000` : ""}
          </span>
        </div>

        {/* Send button */}
        <button
          type="submit"
          disabled={(!text.trim() && !image) || isSendingMessage}
          aria-label="Send message"
          title="Send message"
          className="accent-button flex size-11 shrink-0 items-center justify-center rounded-xl shadow-lg shadow-violet-900/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSendingMessage ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <Send className="size-5" />
          )}
        </button>
      </div>

      <div className="mt-2 hidden items-center justify-between px-1 sm:flex">
        <p className="text-[10px] text-slate-600">
          Press Enter to send · Shift + Enter for a new line
        </p>

        <div className="flex items-center gap-1 text-[10px] text-slate-600">
          <Smile className="size-3" />
          <span>Stay connected</span>
        </div>
      </div>
    </form>
  );
};

export default MessageInput;
