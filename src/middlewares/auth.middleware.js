import { verifyToken } from "../constant/utils/jwt.js";
import { UnauthorizedException } from "../constant/index.js";
import { User } from "../DB/models/user/user.model.js";

export const authMiddleware = (roles = []) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new UnauthorizedException("No token provided");
      }

      const token = authHeader.split(" ")[1];
      const decoded = verifyToken(token);

      const user = await User.findById(decoded.userId || decoded.id);
      if (!user) {
        throw new UnauthorizedException("User not found");
      }

      if (user.isDeleted) {
        throw new UnauthorizedException("User account is deleted");
      }

      if (!user.isVerified) {
        throw new UnauthorizedException("Please verify your email first");
      }

      if (user.passwordChangedAt) {
        const passwordChangedTime = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
        if (passwordChangedTime > decoded.iat) {
          throw new UnauthorizedException("Token expired due to password change. Please login again.");
        }
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new UnauthorizedException("You don't have permission to perform this action");
      }

      req.user = decoded;
      req.token = token;
      next();
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        next(new UnauthorizedException("Token expired"));
      } else {
        next(error);
      }
    }
  };
};
