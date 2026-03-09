import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import * as JwtUtils from '../utils/jwt';
import { AuthenticatedRequest } from '../types/auth';

const prisma = new PrismaClient();

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'] as string | undefined;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (JwtUtils.isTokenExpired(token)) {
      res.status(401).json({ error: 'Access token expired' });
      return;
    }

    const payload = JwtUtils.verifyAccessToken(token);
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
      },
    });

    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({ error: 'User account is inactive' });
      return;
    }

    req.user = user as any;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ error: 'Invalid access token' });
  }
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'] as string | undefined;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      if (!JwtUtils.isTokenExpired(token)) {
        const payload = JwtUtils.verifyAccessToken(token);
        const user = await prisma.user.findUnique({
          where: { id: payload.sub },
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            isEmailVerified: true,
            createdAt: true,
            updatedAt: true,
            lastLoginAt: true,
          },
        });

        if (user && user.isActive) {
          req.user = user as any;
        }
      }
    }
    
    next();
  } catch (error) {
    // For optional auth, we don't fail if token is invalid
    next();
  }
};