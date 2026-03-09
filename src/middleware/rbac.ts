import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaClient, Role as PrismaRole } from '@prisma/client';
import { AuthenticatedRequest } from '../types/auth';

// Create prisma client instance
const prisma = new PrismaClient();
// Create prisma client instance
const prisma = new PrismaClient();
interface RoleOptions {
  roles: Role[];
  requireAll?: boolean; // true = user must have ALL roles, false = user must have ANY role
}

interface PermissionOptions {
  resource: string;
  actions: string[];
  requireAll?: boolean; // true = user must have ALL actions, false = user must have ANY action
}

export const authorize = (options: RoleOptions) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const userRole = req.user.role;

      // Super admin bypass
      if (userRole === Role.ADMIN) {
        next();
        return;
      }

      if (options.requireAll) {
        // User must have ALL specified roles
        const hasAllRoles = options.roles.every(role => userRole === role);
        if (!hasAllRoles) {
          res.status(403).json({ error: 'Insufficient permissions' });
          return;
        }
      } else {
        // User must have ANY of the specified roles
        if (!options.roles.includes(userRole)) {
          res.status(403).json({ error: 'Insufficient permissions' });
          return;
        }
      }

      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
};

export const authorizeWithPermissions = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const userRole = req.user.role;

    // Super admin bypass
    if (userRole === Role.ADMIN) {
      next();
      return;
    }

    // Check if user has specific permissions for the requested resource and action
    const { url, method } = req;
    const resource = url.split('/').filter(Boolean)[0] || 'unknown';
    const action = mapMethodToAction(method);

    const hasPermission = await userHasPermission(req.user.id, resource, action);

    if (!hasPermission) {
      res.status(403).json({ error: 'Insufficient permissions for this resource' });
      return;
    }

    next();
  } catch (error) {
    console.error('Permission check error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

async function userHasPermission(userId: string, resource: string, action: string): Promise<boolean> {
  try {
    const userRole = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!userRole) return false;

    // Super admin has all permissions
    if (userRole.role === Role.ADMIN) return true;

    const permission = await prisma.permission.findUnique({
      where: {
        resource_action: {
          resource,
          action,
        },
      },
    });

    if (!permission) return false;

    const rolePermission = await prisma.rolePermission.findUnique({
      where: {
        role_permissionId: {
          role: userRole.role,
          permissionId: permission.id,
        },
      },
    });

    return !!rolePermission;
  } catch (error) {
    console.error('Permission check error:', error);
    return false;
  }
}

function mapMethodToAction(method: string): string {
  switch (method.toUpperCase()) {
    case 'GET':
    case 'HEAD':
      return 'read';
    case 'POST':
      return 'create';
    case 'PUT':
    case 'PATCH':
      return 'update';
    case 'DELETE':
      return 'delete';
    default:
      return 'unknown';
  }
}