import { Schema, model, Document } from 'mongoose';

/**
 * User interface extending Mongoose Document
 * We use a separate interface to ensure full type safety across the app
 */
export interface IUser extends Document {
  name: string;
  email: string;
  role: 'user' | 'admin';
  password?: string; // Optional because Google users won't have it initially
  isEmailVerified: boolean;
  refreshTokenHash?: string; // Stored as a hash for security (one-way transformation)
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    password: {
      type: String,
      default: '', // Placeholder for future email/password implementation
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    refreshTokenHash: {
      type: String,
      select: false, // Don't include in queries by default for security
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  },
);

// Indexing email for faster lookups since it's used in every auth check
userSchema.index({ email: 1 });

export const User = model<IUser>('User', userSchema);
