import { PrismaClient, Role as PrismaRole } from '@prisma/client';
import { Request, Response } from 'express';
import * as JwtUtils from '../utils/jwt';
import { PasswordService } from '../utils/password';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/auth';
import * as JwtUtils from '../utils/jwt';
import { PasswordService } from '../utils/password';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/auth';
import { Role } from '../middleware/rbac';

const prisma = new PrismaClient();

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password }: LoginRequest = req.body;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw createError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw createError('User account is inactive', 401);
  }

  // Verify password
  const isPasswordValid = await PasswordService.comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw createError('Invalid email or password', 401);
  }

  // Generate tokens
  const accessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'access' as const,
  };

  const refreshTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'refresh' as const,
  };

  const accessToken = JwtUtils.generateAccessToken(accessTokenPayload);
  const refreshToken = JwtUtils.generateRefreshToken(refreshTokenPayload);

  // Store refresh token in database
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  // Update last login time
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  // Remove password from response
  const userWithoutPassword: User = {
    ...user,
    firstName: user.firstName || undefined,
    lastName: user.lastName || undefined,
  };

  const response: AuthResponse = {
    accessToken,
    refreshToken,
    expiresIn: 15 * 60 * 1000, // 15 minutes in milliseconds
    user: userWithoutPassword,
  };

  res.json(response);
});

export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, username, password, firstName, lastName }: RegisterRequest = req.body;

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { username },
      ],
    },
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw createError('Email already registered', 409);
    }
    if (existingUser.username === username) {
      throw createError('Username already taken', 409);
    }
  }

  // Validate password
  const passwordValidation = PasswordService.validatePassword(password);
  if (!passwordValidation.isValid) {
    throw createError(`Password validation failed: ${passwordValidation.errors.join(', ')}`, 400);
  }

  // Hash password
  const hashedPassword = await PasswordService.hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      username,
      password: hashedPassword,
      firstName,
      lastName,
      role: 'USER', // Default role
    },
  });

  // Generate tokens
  const accessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'access' as const,
  };

  const refreshTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    type: 'refresh' as const,
  };

  const accessToken = JwtUtils.generateAccessToken(accessTokenPayload);
  const refreshToken = JwtUtils.generateRefreshToken(refreshTokenPayload);

  // Store refresh token in database
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  // Remove password from response
  const userWithoutPassword: User = {
    ...user,
    firstName: user.firstName || undefined,
    lastName: user.lastName || undefined,
  };

  const response: AuthResponse = {
    accessToken,
    refreshToken,
    expiresIn: 15 * 60 * 1000, // 15 minutes in milliseconds
    user: userWithoutPassword,
  };

  res.status(201).json(response);
});

export const logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers['authorization'] as string | undefined;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const refreshToken = authHeader.substring(7);
    
    // Remove refresh token from database
    await prisma.refreshToken.delete({
      where: { token: refreshToken },
    });
  }

  res.json({ message: 'Successfully logged out' });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw createError('Refresh token required', 400);
  }

  // Verify refresh token
  const payload = JwtUtils.verifyRefreshToken(refreshToken);

  // Check if refresh token exists in database
  const refreshTokenRecord = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  });

  if (!refreshTokenRecord) {
    throw createError('Invalid refresh token', 401);
  }

  // Check if refresh token is expired
  if (refreshTokenRecord.expiresAt < new Date()) {
    throw createError('Refresh token expired', 401);
  }

  // Generate new tokens
  const accessTokenPayload = {
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
    type: 'access' as const,
  };

  const newAccessToken = JwtUtils.generateAccessToken(accessTokenPayload);
  const newRefreshToken = JwtUtils.generateRefreshToken(payload);

  // Update refresh token in database
  await prisma.refreshToken.update({
    where: { id: refreshTokenRecord.id },
    data: {
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  res.json({
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    expiresIn: 15 * 60 * 1000, // 15 minutes in milliseconds
  });
});