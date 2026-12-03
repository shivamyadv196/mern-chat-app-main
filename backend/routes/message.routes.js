
import express from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

import {
  getMessages,
  getUsers,
  sendMessage,
  editMessage,
  deleteMessageForMe,
  deleteMessageForEveryone,
  reactToMessage,
  forwardMessage,
  markMessagesAsDelivered,
  markMessagesAsSeen,
  getUnreadCount,
  togglePinMessage,
  searchMessages,
  clearChat,
  deleteConversation,
} from "../controllers/message.controller.js";

const router = express.Router();

// All message routes require authentication
router.use(isAuthenticated);

// ==================== USERS ====================

router.get("/users", getUsers);

// ==================== MESSAGE OPERATIONS ====================

router.get("/unread-count", getUnreadCount);

router.get("/:id/search", searchMessages);

router.get("/:id", getMessages);

router.post("/send/:receiverId", sendMessage);

router.post("/forward/:messageId", forwardMessage);

// ==================== MESSAGE STATUS ====================

router.patch("/delivered/:senderId", markMessagesAsDelivered);

router.patch("/seen/:senderId", markMessagesAsSeen);

// ==================== EDIT / DELETE ====================

router.patch("/edit/:messageId", editMessage);

router.delete("/delete/me/:messageId", deleteMessageForMe);

router.delete(
  "/delete/everyone/:messageId",
  deleteMessageForEveryone
);

// ==================== REACTIONS ====================

router.patch("/reaction/:messageId", reactToMessage);

// ==================== PIN / UNPIN ====================

router.patch("/pin/:messageId", togglePinMessage);

// ==================== CHAT MANAGEMENT ====================

router.delete("/clear/:id", clearChat);

router.delete("/conversation/:id", deleteConversation);

export default router;
