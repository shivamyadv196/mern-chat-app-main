
import express from "express";

import {
  isAuth,
  login,
  logout,
  signup,
  updateProfile,
} from "../controllers/user.controller.js";

import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ==================== PUBLIC ROUTES ====================

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

// ==================== PROTECTED ROUTES ====================

router.use(isAuthenticated);

router.get("/check", isAuth);

router.put("/update-profile", updateProfile);

export default router;
