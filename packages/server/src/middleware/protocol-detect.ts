import { Request, Response, NextFunction } from 'express';

export function protocolDetect(protocol: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    (req as any).protocol_type = protocol;
    (req as any).agent_id = req.headers['user-agent'] || req.headers['ucp-agent'] || 'unknown';
    next();
  };
}
