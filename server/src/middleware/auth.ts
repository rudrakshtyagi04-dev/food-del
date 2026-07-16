import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "../services/db";

const JWT_SECRET = process.env.JWT_SECRET || "ahaar_secret_key_2026_super_secure";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    let token = req.cookies?.token;

    // Fallback to Auth Header
    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(410).json({ success: false, message: "Authentication required. Please login." });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };
    
    // Retrieve user from DB to confirm active status
    const user = await db.users.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User session not found." });
    }

    if (!user.active) {
      return res.status(403).json({ success: false, message: "Your account has been suspended by an Administrator." });
    }

    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token. Please sign in again." });
  }
}

export function roleMiddleware(roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized. Authentication required." });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. You do not have permission to access this resource. Required role: [${roles.join(", ")}]`
      });
    }

    next();
  };
}
