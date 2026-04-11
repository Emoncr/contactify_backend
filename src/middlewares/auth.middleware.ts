import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

/**
 * Middleware to protect routes and verify the JWT access token
 * We check the access token in cookies since we're not using headers
 */
export const protect = (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies.accessToken;

  if (!token) {
    res.status(401).json({ 
      message: 'Not authorized, please log in' 
    });
    return;
  }

  try {
    // Verify token using the access secret
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    
    // Attach decoded user info to request object for use in controllers
    req.user = decoded as { userId: string; role: string };
    
    next();
  } catch (error) {
    res.status(401).json({ 
      message: 'Not authorized, token expired or invalid' 
    });
    return;
  }
};
