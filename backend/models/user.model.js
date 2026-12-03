
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // User name
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    // Email
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Hashed password
    password: {
      type: String,
      required: true,
      select: true,
    },

    // Profile picture
    profilePic: {
      type: String,
      default: "",
    },

    // Online / Offline status
    isOnline: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Last active time
    lastSeen: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
