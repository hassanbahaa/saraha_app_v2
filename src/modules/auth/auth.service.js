import {
  ConflictException,
  generateToken,
  verifyToken,
  hashPassword,
  isMatch,
  NotFoundException,
  SYS_MESSAGES,
  SYS_ROLE,
  UnauthorizedException,
  LOGIN_CONFIG,
  OTP_TYPES,
} from "../../constant/index.js";
import {
  expiresAt,
  sendOtpEmail,
} from "../../constant/utils/verifyEmail.utils.js";
import { userRepository } from "../../DB/models/user/user.repository.js";
import { tokenRepository } from "../../DB/models/token/token.repository.js";
import { checkUserExist } from "../user/user.service.js";
import redisClient from "../../DB/redis.connection.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function setOtpInRedis(email, otp, type = OTP_TYPES.VERIFY_EMAIL) {
  const key = `otp:${type}:${email}`;
  const hashedOtp = await hashPassword(otp);
  await redisClient.set(key, hashedOtp, "EX", 300);
}

async function getOtpFromRedis(email, type = OTP_TYPES.VERIFY_EMAIL) {
  const key = `otp:${type}:${email}`;
  return await redisClient.get(key);
}

async function deleteOtpFromRedis(email, type = OTP_TYPES.VERIFY_EMAIL) {
  const key = `otp:${type}:${email}`;
  await redisClient.del(key);
}

async function setPendingUser(email, userData) {
  const key = `pendingUser:${email}`;
  await redisClient.set(key, JSON.stringify(userData), "EX", 24 * 60 * 60);
}

async function getPendingUser(email) {
  const key = `pendingUser:${email}`;
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}

async function deletePendingUser(email) {
  const key = `pendingUser:${email}`;
  await redisClient.del(key);
}

export async function createUser(user) {
  const userExist = await checkUserExist(user.email);
  if (userExist) {
    throw new ConflictException("User already exist");
  }
  const hashedPassword = await hashPassword(user.password);
  user.password = hashedPassword;
  user.role = SYS_ROLE.USER;
  user.isVerified = false;
  
  await setPendingUser(user.email, user);

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  await setOtpInRedis(user.email, otpCode, OTP_TYPES.VERIFY_EMAIL);

  await sendOtpEmail(user.email, otpCode);
  return true;
}

export async function loginUser(user) {
  const userData = await userRepository.getOne({ email: user.email });
  if (!userData) {
    throw new NotFoundException(SYS_MESSAGES.user.NOT_FOUND);
  }

  if (userData.lockUntil && userData.lockUntil > Date.now()) {
    const minutesLeft = Math.ceil((userData.lockUntil - Date.now()) / 60000);
    throw new UnauthorizedException(`Account is locked. Try again in ${minutesLeft} minutes.`);
  }

  const isPasswordCorrect = await isMatch(user.password, userData.password);
  if (!isPasswordCorrect) {
    const attempts = userData.loginAttempts + 1;
    let updateData = { loginAttempts: attempts };
    
    if (attempts >= LOGIN_CONFIG.MAX_ATTEMPTS) {
      updateData.lockUntil = new Date(Date.now() + LOGIN_CONFIG.LOCK_TIME);
      updateData.loginAttempts = 0;
    }
    
    await userRepository.update({ _id: userData._id }, updateData);
    
    throw new UnauthorizedException(
      SYS_MESSAGES.user.INVALID_EMAIL_OR_PASSWORD,
    );
  }

  if (userData.loginAttempts > 0) {
    await userRepository.update({ _id: userData._id }, { loginAttempts: 0, lockUntil: null });
  }

  if (userData.twoFactorEnabled) {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    await setOtpInRedis(userData.email, otpCode, OTP_TYPES.ENABLE_2FA);
    await sendOtpEmail(userData.email, otpCode);
    return { require2FA: true, message: "OTP sent to email for 2FA" };
  }

  return await createTokens(userData);
}

export async function googleLoginService(idToken) {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  const { sub: googleId, email, name, picture } = payload;

  let user = await userRepository.getOne({ email });

  if (!user) {
    user = await userRepository.create({
      userName: name,
      email,
      googleId,
      profilePicUrl: picture,
      isVerified: true,
    });
  } else if (!user.googleId) {
    user = await userRepository.update({ _id: user._id }, { googleId, isVerified: true }, { new: true });
  }

  return await createTokens(user);
}

async function createTokens(userData) {
  const refreshToken = generateToken({ userId: userData._id }, "7d");

  const storedToken = await tokenRepository.create({
    token: refreshToken,
    userId: userData._id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const accessToken = generateToken(
    {
      userId: userData._id,
      name: userData.userName,
      email: userData.email,
      role: userData.role,
      sessionId: storedToken._id,
    },
    "15m",
  );

  return { accessToken, refreshToken };
}

export async function verify2FALogin(email, otp) {
  const user = await userRepository.getOne({ email });
  if (!user) throw new NotFoundException("User not found");

  const storedHashedOtp = await getOtpFromRedis(email, OTP_TYPES.ENABLE_2FA);
  if (!storedHashedOtp) throw new UnauthorizedException("OTP expired or invalid");

  const isOtpValid = await isMatch(otp, storedHashedOtp);
  if (!isOtpValid) throw new UnauthorizedException("Invalid OTP");

  await deleteOtpFromRedis(email, OTP_TYPES.ENABLE_2FA);

  return await createTokens(user);
}

export async function refreshTokenService(refreshToken) {
  const decoded = verifyToken(refreshToken);
  if (!decoded) throw new UnauthorizedException("Invalid refresh token");

  const storedToken = await tokenRepository.getOne({ token: refreshToken, userId: decoded.userId });
  if (!storedToken) throw new UnauthorizedException("Session expired or invalid");

  await tokenRepository.delete({ _id: storedToken._id });

  const user = await userRepository.getOne({ _id: decoded.userId });
  if (!user) throw new NotFoundException("User not found");

  return await createTokens(user);
}

export async function enable2FAService(userId) {
  const user = await userRepository.getById(userId);
  if (!user) throw new NotFoundException("User not found");

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  await setOtpInRedis(user.email, otpCode, OTP_TYPES.ENABLE_2FA);
  
  await sendOtpEmail(user.email, otpCode);
  return true;
}

export async function verifyEnable2FA(userId, otp) {
  const user = await userRepository.getById(userId);
  if (!user) throw new NotFoundException("User not found");
  
  const storedHashedOtp = await getOtpFromRedis(user.email, OTP_TYPES.ENABLE_2FA);
  if (!storedHashedOtp) throw new UnauthorizedException("OTP expired or invalid");
  
  const isOtpValid = await isMatch(otp, storedHashedOtp);
  if (!isOtpValid) throw new UnauthorizedException("Invalid OTP");

  await deleteOtpFromRedis(user.email, OTP_TYPES.ENABLE_2FA);

  await userRepository.update(
    { _id: userId },
    { twoFactorEnabled: true }
  );
  return true;
}

export async function disable2FAService(userId) {
  await userRepository.update({ _id: userId }, { twoFactorEnabled: false });
  return true;
}

export async function forgetPassword(email) {
  const user = await userRepository.getOne({ email });
  if (!user) return true;

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  await setOtpInRedis(email, otpCode, OTP_TYPES.FORGET_PASSWORD);

  await sendOtpEmail(email, otpCode);
  return true;
}

export async function verifyOtp(email, otp) {
  const pendingUser = await getPendingUser(email);
  if (!pendingUser) {
    throw new NotFoundException("No pending registration found for this email or OTP expired");
  }

  const storedHashedOtp = await getOtpFromRedis(email, OTP_TYPES.VERIFY_EMAIL);
  if (!storedHashedOtp) throw new UnauthorizedException("OTP expired or invalid");

  const isOtpValid = await isMatch(otp, storedHashedOtp);
  if (!isOtpValid) throw new UnauthorizedException("Invalid OTP");

  pendingUser.isVerified = true;
  await userRepository.create(pendingUser);

  await deleteOtpFromRedis(email, OTP_TYPES.VERIFY_EMAIL);
  await deletePendingUser(email);

  return true;
}

export async function resetPassword(email, otp, newPassword) {
  const user = await userRepository.getOne({ email });
  if (!user) throw new NotFoundException(SYS_MESSAGES.user.NOT_FOUND);

  const storedHashedOtp = await getOtpFromRedis(email, OTP_TYPES.FORGET_PASSWORD);
  if (!storedHashedOtp) throw new UnauthorizedException("OTP expired or invalid");

  const isOtpValid = await isMatch(otp, storedHashedOtp);
  if (!isOtpValid) throw new UnauthorizedException("Invalid OTP");

  await deleteOtpFromRedis(email, OTP_TYPES.FORGET_PASSWORD);

  const hashedPassword = await hashPassword(newPassword);
  await userRepository.update(
    { email },
    { 
      password: hashedPassword, 
      passwordChangedAt: new Date()
    },
  );
  
  await logoutAll(user._id);
  return true;
}

export async function logoutAll(userId) {
  await tokenRepository.deleteMany({ userId });
  return true;
}

export async function logoutCurrent(token, userId, sessionId = null) {
  let deletedToken = null;
  if (sessionId) {
    deletedToken = await tokenRepository.delete({ _id: sessionId, userId });
  } else {
    deletedToken = await tokenRepository.delete({ token, userId });
  }

  if (!deletedToken) {
    throw new UnauthorizedException("Invalid or already revoked token");
  }
  return true;
}
