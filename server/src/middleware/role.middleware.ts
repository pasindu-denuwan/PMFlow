import { Request, Response, NextFunction } from 'express';
import { Role } from '../types';

export const authorize = (...allowedRoles: (Role | string)[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        message: `Forbidden: You do not have permission to perform this action. Required: [${allowedRoles.join(', ')}], Current: ${req.user.role}`,
      });
      return;
    }

    next();
  };
};
