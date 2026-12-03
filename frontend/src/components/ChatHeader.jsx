
import {
  ArrowLeft,
  Search,
  MoreVertical,
  Circle,
} from "lucide-react";

import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { getInitials } from "../lib/utils";

const ChatHeader = () => {
  const selectedUser = useChatStore((state) => state.selectedUser);
  const setSelectedUser = useChatStore(
    (state) => state.setSelectedUser
  );

  const onlineUsers = useAuthStore((state) => state.onlineUsers);

  if (!selectedUser) return null;

  const userId = String(selectedUser._id);

  const isOnline = onlineUsers.some(
    (id) => String(id) === userId
  );

  const name =
    selectedUser.fullName ||
    selectedUser.name ||
    selectedUser.username ||
    "Unknown User";

  const profileImage =
    selectedUser.profilePic ||
    selectedUser.profileImage ||
    selectedUser.avatar;

  return (
    <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#11141e] px-3 sm:px-5">
      {/* User details */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setSelectedUser(null)}
          aria-label="Back to conversations"
          className="icon-button size-9 shrink-0 md:hidden"
        >
          <ArrowLeft className="size-5" />
        </button>

        <div className="relative shrink-0">
          {profileImage ? (
            <img
              src={profileImage}
              alt={name}
              className="size-11 rounded-xl object-cover"
            />
          ) : (
            <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-semibold text-violet-300">
              {getInitials(name) || "U"}
            </div>
          )}

          {isOnline && <span className="online-indicator" />}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-white sm:text-base">
            {name}
          </h2>

          <div className="mt-1 flex items-center gap-1.5">
            <Circle
              className={`size-1.5 fill-current ${
                isOnline ? "text-emerald-400" : "text-slate-500"
              }`}
            />

            <p
              className={`text-xs ${
                isOnline ? "text-emerald-400" : "text-slate-500"
              }`}
            >
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          aria-label="Search messages"
          title="Search messages"
          className="icon-button size-10"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("chat:open-search")
            )
          }
        >
          <Search className="size-5" />
        </button>

        <button
          type="button"
          aria-label="More options"
          title="More options"
          className="icon-button size-10"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("chat:open-menu")
            )
          }
        >
          <MoreVertical className="size-5" />
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;
