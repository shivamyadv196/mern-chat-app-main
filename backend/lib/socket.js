import { Server } from "socket.io";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const app = express();
const server = http.createServer(app);

// ==================== SOCKET SERVER ====================

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// userId -> Set of socket IDs
const userSocketMap = new Map();

const isValidUserId = (id) => /^[a-fA-F0-9]{24}$/.test(String(id || ""));

// ==================== HELPERS ====================

export function getReceiverSocketIds(userId) {
  return [...(userSocketMap.get(String(userId)) || [])];
}

export function getReceiverSocketId(userId) {
  return getReceiverSocketIds(userId)[0] || null;
}

export function getOnlineUsers() {
  return [...userSocketMap.keys()];
}

export function emitToUser(userId, event, data) {
  if (!userId) return;

  io.to(`user:${String(userId)}`).emit(event, data);
}

async function updateUserOnlineStatus(userId, isOnline) {
  try {
    await User.findByIdAndUpdate(userId, {
      isOnline,
      lastSeen: isOnline ? null : new Date(),
    });
  } catch (error) {
    console.error("User online status update failed:", error.message);
  }
}

// ==================== SOCKET AUTHENTICATION ====================

io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const tokenCookie = cookieHeader
      .split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("token="));

    let token = null;

    if (tokenCookie) {
      token = decodeURIComponent(tokenCookie.substring(6));
    }

    // Fallback for clients that explicitly send a token
    if (!token) {
      token = socket.handshake.auth?.token;
    }

    if (!token) {
      return next(new Error("Unauthorized: No token"));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("Server authentication is not configured"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.userId || !isValidUserId(decoded.userId)) {
      return next(new Error("Unauthorized: Invalid token"));
    }

    const user = await User.findById(decoded.userId).select("_id");

    if (!user) {
      return next(new Error("Unauthorized: User not found"));
    }

    socket.userId = user._id.toString();

    next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);
    next(new Error("Unauthorized: Authentication failed"));
  }
});

// ==================== CONNECTION ====================

io.on("connection", async (socket) => {
  const userId = socket.userId;
  const typingReceivers = new Set();

  console.log("User connected:", userId, socket.id);

  // Join personal room for all devices
  socket.join(`user:${userId}`);

  const isFirstConnection = !userSocketMap.has(userId);

  if (isFirstConnection) {
    userSocketMap.set(userId, new Set());
  }

  userSocketMap.get(userId).add(socket.id);

  // Update database only for the first active connection
  if (isFirstConnection) {
    await updateUserOnlineStatus(userId, true);
  }

  io.emit("getOnlineUsers", getOnlineUsers());

  io.emit("userStatus", {
    userId,
    isOnline: true,
    lastSeen: null,
  });

  // ==================== TYPING START ====================

  socket.on("typing:start", ({ receiverId } = {}) => {
    if (!isValidUserId(receiverId) || receiverId === userId) return;

    typingReceivers.add(receiverId);

    emitToUser(receiverId, "typing:start", {
      senderId: userId,
      receiverId,
      isTyping: true,
    });
  });

  // ==================== TYPING STOP ====================

  socket.on("typing:stop", ({ receiverId } = {}) => {
    if (!isValidUserId(receiverId) || receiverId === userId) return;

    typingReceivers.delete(receiverId);

    emitToUser(receiverId, "typing:stop", {
      senderId: userId,
      receiverId,
      isTyping: false,
    });
  });

  // ==================== DISCONNECT ====================

  socket.on("disconnect", async () => {
    console.log("User disconnected:", userId, socket.id);

    // Stop typing indicators when this socket disconnects
    for (const receiverId of typingReceivers) {
      emitToUser(receiverId, "typing:stop", {
        senderId: userId,
        receiverId,
        isTyping: false,
      });
    }

    const userSockets = userSocketMap.get(userId);

    if (!userSockets) return;

    userSockets.delete(socket.id);

    // Other devices are still connected
    if (userSockets.size > 0) {
      return;
    }

    userSocketMap.delete(userId);

    const lastSeen = new Date();

    try {
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen,
      });

      // If the user reconnected while the DB update was running,
      // restore the online state.
      if (userSocketMap.has(userId)) {
        await User.findByIdAndUpdate(userId, {
          isOnline: true,
          lastSeen: null,
        });

        return;
      }
    } catch (error) {
      console.error("Offline status error:", error.message);
    }

    io.emit("userStatus", {
      userId,
      isOnline: false,
      lastSeen,
    });

    io.emit("getOnlineUsers", getOnlineUsers());
  });
});

export { io, app, server };