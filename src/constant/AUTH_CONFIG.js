export const OTP_TYPES = {
  VERIFY_EMAIL: "verifyEmail",
  FORGET_PASSWORD: "forgetPassword",
  ENABLE_2FA: "enable2FA",
};

export const LOGIN_CONFIG = {
  MAX_ATTEMPTS: 5,
  LOCK_TIME: 5 * 60 * 1000, // 5 minutes in milliseconds
};
