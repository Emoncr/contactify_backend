import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import * as authService from '../services/auth.service';
import { env } from '../config/env';
import { User } from '../models/User.model';

// Cookie options for security
const COOKIE_OPTIONS = {
  httpOnly: true, // Prevents XSS attacks by making cookie inaccessible to JS
  secure: env.NODE_ENV === 'production', // Use HTTPS in production
  sameSite: 'lax' as const, // Protects against CSRF while allowing some navigation cross-origin
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days (matches refresh token expiry)
};

const ACCESS_TOKEN_OPTIONS = {
  ...COOKIE_OPTIONS,
  maxAge: 15 * 60 * 1000, // 15 minutes
};

/**
 * GET /auth/google
 * Redirects user to Google OAuth consent screen
 */
export const googleLogin = (_req: Request, res: Response) => {
  const url = authService.getGoogleAuthUrl();
  console.log('This is google auth', url);
  res.redirect(url);
};

/**
 * GET /auth/google/callback
 * Handles the redirect back from Google
 */
export const googleCallback = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = req.query.code as string;
    if (!code) {
      res.redirect(`${env.FRONTEND_URL}/login?error=no_code`);
      return;
    }

    // 1. Verify Google code and get profile
    const profile = await authService.verifyGoogleCode(code);

    // 2. Find or Create User
    const user = await authService.findOrCreateUser(profile);

    // 3. Generate internal tokens
    const { accessToken, refreshToken } = authService.generateTokens(user);

    // 4. Update refresh token hash in DB
    await authService.updateRefreshToken(String(user._id), refreshToken);

    // 5. Send tokens in cookies
    res.cookie('accessToken', accessToken, ACCESS_TOKEN_OPTIONS);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    // 6. Redirect to frontend dashboard
    res.redirect(`${env.FRONTEND_URL}/dashboard`);
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

/**
 * POST /auth/refresh
 * Issues new access token using refresh token
 */
export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      res.status(401).json({ message: 'No refresh token' });
      return;
    }

    // Verify token
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
      userId: string;
    };

    // Find user and include refreshTokenHash
    const user = await User.findById(decoded.userId).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      res.status(401).json({ message: 'User not found or logged out' });
      return;
    }

    // Validate hash
    const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!isValid) {
      res.status(401).json({ message: 'Invalid refresh token' });
      return;
    }

    // Generate new tokens
    const tokens = authService.generateTokens(user);

    // Rotate refresh token (optional but recommended)
    await authService.updateRefreshToken(String(user._id), tokens.refreshToken);

    res.cookie('accessToken', tokens.accessToken, ACCESS_TOKEN_OPTIONS);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/logout
 * Clears cookies and deletes refresh token from DB
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (userId) {
      await authService.clearRefreshToken(userId);
    }

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /auth/me
 * Returns current user information
 */
export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
