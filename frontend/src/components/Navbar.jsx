
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MessageCircle,
  UserRound,
  LogOut,
  ChevronDown,
  CircleUserRound,
} from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const authUser = useAuthStore((state) => state.authUser);
  const logout = useAuthStore((state) => state.logout);

  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const profileImage =
    authUser?.profilePic ||
    authUser?.profileImage ||
    authUser?.avatar;

  const displayName =
    authUser?.fullName ||
    authUser?.name ||
    authUser?.username ||
    "User";

  return (
    <header className="relative z-50 h-16 border-b border-white/[0.06] bg-[#0e1019]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1500px] items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-3"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20 transition-transform group-hover:scale-105">
            <MessageCircle className="size-5 text-white" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Chati<span className="text-violet-400">Fy</span>
            </h1>
            <p className="hidden text-[10px] tracking-[0.18em] text-slate-500 sm:block">
              CONNECT · CHAT · SHARE
            </p>
          </div>
        </Link>

        {/* User menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1.5 pr-3 transition hover:border-violet-400/30 hover:bg-white/[0.06]"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt={displayName}
                className="size-9 rounded-lg object-cover"
              />
            ) : (
              <div className="flex size-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                <CircleUserRound className="size-5" />
              </div>
            )}

            <span className="hidden max-w-32 truncate text-sm font-medium text-slate-200 sm:block">
              {displayName}
            </span>

            <ChevronDown
              className={`size-4 text-slate-400 transition-transform ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setMenuOpen(false)}
              />

              <div className="animate-fade-in absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#171b28] p-2 shadow-2xl shadow-black/40">
                <div className="border-b border-white/[0.07] px-3 py-3">
                  <p className="truncate text-sm font-semibold text-white">
                    {displayName}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {authUser?.email || ""}
                  </p>
                </div>

                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <UserRound className="size-4" />
                  My Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-rose-400 transition hover:bg-rose-500/10"
                >
                  <LogOut className="size-4" />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
