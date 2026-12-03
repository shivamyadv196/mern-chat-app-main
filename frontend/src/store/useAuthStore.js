
import toast from "react-hot-toast";
import { create } from "zustand";
import { io } from "socket.io-client";
import { axiosInstance } from "../lib/axios";

const BASE_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const getUserFromResponse = (data) =>
  data?.user || data?.updatedUser || data?.data?.user || data;

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isCheckingAuth: true,
  isUpdatingProfile: false,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/users/check");
      const authUser = getUserFromResponse(res.data);

      set({ authUser });

      if (authUser) {
        get().connectSocket();
      }
    }catch (error) {
      if (error.response?.status !== 401) {
        console.error("Error in checkAuth:", error);
      }

      set({ authUser: null });
      get().disconnectSocket();
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });

    try {
      const res = await axiosInstance.post("/users/signup", data);
      const authUser = getUserFromResponse(res.data);

      set({ authUser });
      toast.success(res.data?.message || "Account created successfully");

      if (authUser) {
        get().connectSocket();
      }

      return authUser;
    } catch (error) {
      console.error("Error in signup:", error);
      toast.error(getErrorMessage(error, "Signup failed"));
      return null;
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });

    try {
      const res = await axiosInstance.post("/users/login", data);
      const authUser = getUserFromResponse(res.data);

      set({ authUser });
      toast.success(res.data?.message || "Login successful");

      if (authUser) {
        get().connectSocket();
      }

      return authUser;
    } catch (error) {
      console.error("Error in login:", error);
      toast.error(getErrorMessage(error, "Login failed"));
      return null;
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      const res = await axiosInstance.post("/users/logout");

      get().disconnectSocket();

      set({
        authUser: null,
        onlineUsers: [],
      });

      toast.success(res.data?.message || "Logged out successfully");
    } catch (error) {
      console.error("Error in logout:", error);
      toast.error(getErrorMessage(error, "Logout failed"));
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });

    try {
      const res = await axiosInstance.put(
        "/users/update-profile",
        data
      );

      const updatedUser = getUserFromResponse(res.data);

      set({ authUser: updatedUser });

      toast.success(
        res.data?.message || "Profile updated successfully"
      );

      return updatedUser;
    } catch (error) {
      console.error("Error in updateProfile:", error);
      toast.error(getErrorMessage(error, "Profile update failed"));
      return null;
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  connectSocket: () => {
    const { authUser, socket } = get();

    if (!authUser) return;

    // Reuse an existing socket instead of creating duplicates.
    if (socket) {
      if (!socket.connected) {
        socket.connect();
      }
      return;
    }

    const newSocket = io(BASE_URL, {
      withCredentials: true,
      autoConnect: true,
    });

    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
    });

    newSocket.on("getOnlineUsers", (userIds) => {
      set({
        onlineUsers: Array.isArray(userIds) ? userIds : [],
      });
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    newSocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    set({ socket: newSocket });
  },

  disconnectSocket: () => {
    const { socket } = get();

    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
    }

    set({
      socket: null,
      onlineUsers: [],
    });
  },
}));
