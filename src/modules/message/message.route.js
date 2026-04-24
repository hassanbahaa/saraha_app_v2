import { Router } from "express";
import {
  sendMessageHandler,
  getMessagesHandler,
  getSpecificMessageHandler,
} from "./message.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  upload,
  validateMagicNumbers,
  IMAGE_SIGNATURES,
} from "../../middlewares/upload.middleware.js";

export const messageRouter = Router();

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authMiddleware()(req, res, next);
  }
  next();
};

messageRouter.post(
  "/",
  optionalAuth,
  upload.single("image"),
  validateMagicNumbers(IMAGE_SIGNATURES),
  sendMessageHandler,
);

messageRouter.use(authMiddleware());
messageRouter.get("/", getMessagesHandler);
messageRouter.get("/:id", getSpecificMessageHandler);

export default messageRouter;
