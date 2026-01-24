import jwt from 'jsonwebtoken'
import User from '../models/User.js';

const verifyUser = async (req, res, next) => {
  try {
    // Check if authorization header exists

    if (req.method === "OPTIONS") return next();

    if (!req.headers || !req.headers.authorization) {
      console.log("No authorization header found");
      return res.status(401).json({success: false, error: "No authorization header"});
    }

    // Check if header has proper format
    const authHeader = req.headers.authorization;
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({success: false, error: "Invalid token format"});
    }

    const token = authHeader.split(' ')[1];
    if(!token || token === "null" || token === "undefined"){
      return res.status(401).json({success: false, error: "Token Not Provided"});
    }
    
    const decoded = jwt.verify(token, process.env.JWT_KEY);
    if(!decoded){
      return res.status(401).json({success: false, error: "Token Not Valid"});
    }

    const user = await User.findById({_id: decoded._id}).select('-password');
    if(!user){
      return res.status(404).json({success: false, error: "User not found"});
    }

    req.user = user;
    next();

  } catch (error) {
    console.error("Auth error:", error.message);
    return res.status(500).json({success: false, error: "server error: " + error.message});
  }
}

export default verifyUser;