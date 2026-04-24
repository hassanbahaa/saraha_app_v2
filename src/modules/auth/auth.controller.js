import {
  createUser,
  loginUser,
  forgetPassword,
  verifyOtp,
  resetPassword,
  logoutAll,
  logoutCurrent,
  verify2FALogin,
  refreshTokenService,
  enable2FAService,
  verifyEnable2FA,
  disable2FAService,
  googleLoginService,
} from "./auth.service.js";
import { SYS_MESSAGES } from "../../constant/messages.js";
import { BadRequestException } from "../../constant/index.js";

export const googleLoginHandler = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) throw new BadRequestException("Google ID Token is required");
    const result = await googleLoginService(idToken);
    res.status(200).json({ message: SYS_MESSAGES.user.LOGIN_SUCCESS, ...result });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const user = req.body;
    await createUser(user);
    res.status(201).json({
      message: "Please verify your email to complete registration. OTP has been sent.",
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const user = req.body;
    const result = await loginUser(user);
    if (result.require2FA) {
      return res.status(200).json(result);
    }
    res
      .status(200)
      .json({ message: SYS_MESSAGES.user.LOGIN_SUCCESS, ...result });
  } catch (error) {
    next(error);
  }
};

export const login2FA = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const tokens = await verify2FALogin(email, otp);
    res.status(200).json({ message: SYS_MESSAGES.user.LOGIN_SUCCESS, ...tokens });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.headers["refresh-token"] || req.body.refreshToken;
    if (!token) throw new BadRequestException("Refresh token is required");
    const tokens = await refreshTokenService(token);
    res.status(200).json(tokens);
  } catch (error) {
    next(error);
  }
};

export const enable2FA = async (req, res, next) => {
  try {
    await enable2FAService(req.user.userId);
    res.status(200).json({ message: "OTP sent to email for 2FA activation" });
  } catch (error) {
    next(error);
  }
};

export const verifyEnable2FAHandler = async (req, res, next) => {
  try {
    await verifyEnable2FA(req.user.userId, req.body.otp);
    res.status(200).json({ message: "2FA enabled successfully" });
  } catch (error) {
    next(error);
  }
};

export const disable2FA = async (req, res, next) => {
  try {
    await disable2FAService(req.user.userId);
    res.status(200).json({ message: "2FA disabled successfully" });
  } catch (error) {
    next(error);
  }
};

export const forgetPasswordHandler = async (req, res, next) => {
  try {
    await forgetPassword(req.body.email);
    res.status(200).json({ message: "OTP sent to your email" });
  } catch (error) {
    next(error);
  }
};

export const verifyOtpHandler = async (req, res, next) => {
  try {
    await verifyOtp(req.body.email, req.body.otp);
    res.status(200).json({ message: "OTP verified, account is now active" });
  } catch (error) {
    next(error);
  }
};

export const resetPasswordHandler = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    await resetPassword(email, otp, newPassword);
    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    next(error);
  }
};

export const logoutHandler = async (req, res, next) => {
  try {
    const refreshToken =
      req.body?.refreshToken || req.headers["refresh-token"] || req.token;
    if (!refreshToken) {
      throw new BadRequestException("Refresh token is required");
    }
    await logoutCurrent(
      refreshToken,
      req.user.userId || req.user.id,
      req.user.sessionId,
    );
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

export const logoutAllHandler = async (req, res, next) => {
  try {
    await logoutAll(req.user.userId || req.user.id);
    res.status(200).json({ message: "Logged out from all devices" });
  } catch (error) {
    next(error);
  }
};
