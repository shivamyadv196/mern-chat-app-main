
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MessageCircle,
  Users,
  CircleDot,
  X,
} from "lucide-react";

import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { getInitials } from "../lib/utils";
import SidebarSkeleton from "./SidebarSkeleton";

const Sidebar = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const users = useChatStore((state) => state.users);
  const getUsers = useChatStore((state) => state.getUsers);
  const isUsersLoading = useChatStore(
    (state) => state.isUsersLoading
  );
  const selectedUser = useChatStore(
    (state) => state.selectedUser
  );
  const setSelectedUser = useChatStore(
    (state) => state.setSelectedUser
  );

  const onlineUsers = useAuthStore((state) => state.onlineUsers);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const name = user.fullName || user.name || user.username || "";
      const username = user.username || "";
      const query = search.toLowerCase().trim();

      const matchesSearch =
        name.toLowerCase().includes(query) ||
        username.toLowerCase().includes(query);

      const isOnline = onlineUsers.some(
        (id) => String(id) === String(user._id)
      );

      const matchesFilter =
        filter === "all" || (filter === "online" && isOnline);

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter, onlineUsers]);

  const getProfileImage = (user) =>
    user.profilePic || user.profileImage || user.avatar || "";

  const getName = (user) =>
    user.fullName || user.name || user.username || "Unknown User";

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-white/[0.06] bg-[#11141e] sm:w-[320px]">
      {/* Heading */}
      <div className="border-b border-white/[0.06] px-4 pb-4 pt-5 sm:px-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Messages
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Stay connected with your people
            </p>
          </div>

          <div className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <MessageCircle className="size-5" />
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search people..."
            className="custom-input h-11 pl-10 pr-9 text-sm"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="icon-button absolute right-2 top-1/2 size-7 -translate-y-1/2"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
              filter === "all"
                ? "bg-violet-500/15 text-violet-300"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <Users className="size-3.5" />
            All
            <span className="text-[10px] opacity-70">
              {users.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("online")}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
              filter === "online"
                ? "bg-emerald-500/10 text-emerald-300"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <CircleDot className="size-3.5" />
            Online
            <span className="text-[10px] opacity-70">
              {onlineUsers.length}
            </span>
          </button>
        </div>
      </div>

      {/* User list */}
      <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">
        {isUsersLoading ? (
          <SidebarSkeleton />
        ) : filteredUsers.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center px-4 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-white/[0.04]">
              <Users className="size-5 text-slate-500" />
            </div>

            <p className="text-sm font-medium text-slate-300">
              {search ? "No users found" : "No users available"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {search
                ? "Try another name or username"
                : "People will appear here"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredUsers.map((user) => {
              const isOnline = onlineUsers.some(
                (id) => String(id) === String(user._id)
              );

              const isSelected =
                String(selectedUser?._id) === String(user._id);

              const image = getProfileImage(user);
              const name = getName(user);

              return (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => setSelectedUser(user)}
                  className={`group flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                    isSelected
                      ? "border border-violet-400/15 bg-violet-500/10"
                      : "border border-transparent hover:bg-white/[0.04]"
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    {image ? (
                      <img
                        src={image}
                        alt={name}
                        className="size-11 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-semibold text-violet-300">
                        {getInitials(name) || "U"}
                      </div>
                    )}

                    {isOnline && (
                      <span className="online-indicator" />
                    )}
                  </div>

                  {/* User details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`truncate text-sm font-semibold ${
                          isSelected ? "text-white" : "text-slate-200"
                        }`}
                      >
                        {name}
                      </p>

                      {isOnline && (
                        <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {isOnline
                        ? "Online now"
                        : user.username
                          ? `@${user.username}`
                          : "Offline"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-white/[0.06] px-4 py-3">
        <p className="text-center text-[10px] tracking-wide text-slate-600">
          YOUR PERSONAL CHAT SPACE
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
