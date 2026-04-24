import { model, Schema } from "mongoose";
import { SYS_GENDER, SYS_ROLE } from "../../../constant/index.js";

const schema = new Schema(
  {
    userName: {
      type: String,
      required: [true, "User name is required"],
      minlength: 3,
      maxlength: 20,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { 
      type: String, 
      required: function() {
        return !this.googleId;
      }
    },
    role: {
      type: Number,
      required: false,
      enum: Object.values(SYS_ROLE),
      default: SYS_ROLE.USER,
    },
    gender: {
      type: Number,
      required: false,
      enum: Object.values(SYS_GENDER),
      default: SYS_GENDER.MALE,
    },
    phoneNumber: { 
      type: String, 
      required: function() {
        return !this.googleId;
      }
    },
    profilePicUrl: { type: String },
    coverImages: [{ type: String }],
    gallery: [{ type: String }],
    isDeleted: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    twoFactorEnabled: { type: Boolean, default: false },
    passwordChangedAt: { type: Date, default: null },
    emailVerificationDeadline: { type: Date, default: null },
    visitCount: { type: Number, default: 0 },
    googleId: { type: String, default: null },
  },
  { timestamps: true },
);

schema.index({ emailVerificationDeadline: 1 }, { expireAfterSeconds: 0 });

export const User = model("User", schema);
