import { Request } from 'express';
import { Role as PrismaRole, User as PrismaUser } from '@prisma/client';

// Re-export Prisma types for compatibility
export type Role = PrismaRole;

export type User = Omit<PrismaUser, 'password'>;

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
  type: 'access' | 'refresh';
}

// Re-export LoginRequest and RegisterRequest interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
  // user is already Omit<PrismaUser, 'password'>
}

// Keep Permission and RolePermission interfaces for compatibility
export interface Permission {
  id: string;
  name: string;
  description?: string;
  resource: string;
  action: string;
}

export interface RolePermission {
  id: string;
  role: Role;
  permissionId: string;
  permission: Permission;
}