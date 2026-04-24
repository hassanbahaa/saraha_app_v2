import { Router } from "express";
import {
  login,
  register,
  forgetPasswordHandler,
  verifyOtpHandler,
  resetPasswordHandler,
  logoutHandler,
  logoutAllHandler,
  login2FA,
  refreshToken,
  enable2FA,
  verifyEnable2FAHandler,
  disable2FA,
  googleLoginHandler,
} from "./auth.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validationMiddleware } from "../../middlewares/validation.middleware.js";
import {
  registerSchema,
  loginSchema,
  login2FASchema,
  verifyOtpSchema,
  resetPasswordSchema,
  verify2FASchema,
} from "./auth.schema.js";

export const authRouter = Router();
authRouter.post("/register", validationMiddleware(registerSchema), register);
authRouter.post("/login", validationMiddleware(loginSchema), login);
authRouter.post("/google", googleLoginHandler);
authRouter.post("/2fa-login", validationMiddleware(login2FASchema), login2FA);
authRouter.post("/refresh", refreshToken);

authRouter.post("/forget-password", forgetPasswordHandler);
authRouter.post("/verify-otp", validationMiddleware(verifyOtpSchema), verifyOtpHandler);
authRouter.post("/reset-password", validationMiddleware(resetPasswordSchema), resetPasswordHandler);

authRouter.use(authMiddleware());
authRouter.post("/logout", logoutHandler);
authRouter.post("/logout-all", logoutAllHandler);

authRouter.post("/2fa/enable", enable2FA);
authRouter.post("/2fa/verify-enable", validationMiddleware(verify2FASchema), verifyEnable2FAHandler);
authRouter.post("/2fa/disable", disable2FA);

export default authRouter;
