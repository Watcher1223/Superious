import { Request, Response, NextFunction } from 'express';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer sp_')) {
    res.status(401).json({ error: 'Missing or invalid API key. Use: Authorization: Bearer sp_live_xxx' });
    return;
  }
  // TODO: Verify API key against database
  next();
}
