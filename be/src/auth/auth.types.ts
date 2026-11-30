import type { Request } from 'express';

export interface JwtPayload {
  sub: number;
  username: string;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}
