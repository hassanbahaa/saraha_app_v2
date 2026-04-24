import { Router } from "express";
import {
  getProfileHandler,
  updateProfileHandler,
  deleteProfileHandler,
  getPublicProfileHandler,
  updateCoverImagesHandler,
} from "./user.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  upload,
  validateMagicNumbers,
  IMAGE_SIGNATURES,
} from "../../middlewares/upload.middleware.js";

export const userRouter = Router();

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authMiddleware()(req, res, next);
  }
  next();
};

userRouter.get("/profile/:userId", optionalAuth, getPublicProfileHandler);

userRouter.use(authMiddleware());

userRouter.get("/profile", getProfileHandler);
userRouter.put(
  "/profile",
  upload.single("profilePic"),
  validateMagicNumbers(IMAGE_SIGNATURES),
  updateProfileHandler,
);
userRouter.put(
  "/profile/cover",
  upload.array("coverImages", 2),
  validateMagicNumbers(IMAGE_SIGNATURES),
  updateCoverImagesHandler,
);
userRouter.delete("/profile", deleteProfileHandler);

export default userRouter;
