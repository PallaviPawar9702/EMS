import jwt from 'jsonwebtoken'
import User from '../models/User.js';

const verifyUser = async (req, res, next) => {
  try {
    if (req.method === "OPTIONS") return next();

    if (!req.headers.authorization) {
      return res.status(401).json({
        success: false,
        error: "No authorization header"
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: "Invalid token format"
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token || token === "null" || token === "undefined") {
      return res.status(401).json({
        success: false,
        error: "Token not provided"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_KEY);

    const user = await User.findById(decoded._id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error("Auth error:", error.message);

    return res.status(401).json({
      success: false,
      error: "Invalid or expired token"
    });
  }
};

export default verifyUser;