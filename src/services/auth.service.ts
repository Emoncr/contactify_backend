import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { User, IUser } from '../models/User.model';

// Initialize the Google OAuth2 client with credentials from env
const client = new OAuth2Client(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  env.GOOGLE_REDIRECT_URL,
);

/**
 * Generates a URL for the Google consent screen
 */
export const getGoogleAuthUrl = () => {
  return client.generateAuthUrl({
    access_type: 'offline', // Request refresh token for long-term access
    scope: ['openid', 'email', 'profile'],
    prompt: 'consent', // Force consent to ensure we always get a refresh token if needed
  });
};

/**
 * Exchanges authorization code for Google tokens and verifies the identity
 */
export const verifyGoogleCode = async (code: string) => {
  const { tokens } = await client.getToken(code);
  const idToken = tokens.id_token;

  if (!idToken) {
    throw new Error('Google identity token not found');
  }

  // Verify the integrity of the id_token
  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new Error('Invalid Google token payload');
  }

  return {
    email: payload.email,
    name: payload.name || 'User',
    picture: payload.picture,
  };
};

/**
 * Finds or creates a user based on Google profile information
 */
export const findOrCreateUser = async (profile: { email: string; name: string }) => {
  let user = await User.findOne({ email: profile.email });

  if (!user) {
    // Create a new user if they don't exist (Auto Sign-up)
    user = await User.create({
      email: profile.email,
      name: profile.name,
      isEmailVerified: true, // Google verified emails are trusted
      password: '', // Placeholder
      role: 'user',
    });
  }

  return user;
};

/**
 * Generates short-lived access token and long-lived refresh token
 */
export const generateTokens = (user: IUser) => {
  const accessToken = jwt.sign({ userId: user._id, role: user.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });

  const refreshToken = jwt.sign({ userId: user._id }, env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });

  return { accessToken, refreshToken };
};

/**
 * Hashes the refresh token and stores it in the database
 * We hash it because if the DB is compromised, tokens cannot be used
 */
export const updateRefreshToken = async (userId: string, refreshToken: string) => {
  const hash = await bcrypt.hash(refreshToken, 10);
  await User.findByIdAndUpdate(userId, { refreshTokenHash: hash });
};

/**
 * Clears the refresh token from the database (on logout)
 */
export const clearRefreshToken = async (userId: string) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};
