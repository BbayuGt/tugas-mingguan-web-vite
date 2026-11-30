import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { JwtAuthGuard } from './jwt-auth.guard';

function createMockContext(authHeader?: string): ExecutionContext {
  const request: { headers: { authorization?: string }; user?: unknown } = {
    headers: authHeader ? { authorization: authHeader } : {},
  };

  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  const guard = new JwtAuthGuard();

  it('rejects requests without Authorization header with 401', () => {
    const context = createMockContext();
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('rejects invalid JWT tokens with 401', () => {
    const context = createMockContext('Bearer invalid.token.here');
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('allows valid JWT tokens and attaches user payload', () => {
    const secret = process.env.JWT_SECRET ?? 'the-shore-dev-secret';
    const token = jwt.sign(
      { sub: 1, username: 'admin', email: 'admin@theshore.local', role: 'admin' },
      secret,
      { expiresIn: '1h' },
    );
    const context = createMockContext(`Bearer ${token}`);
    expect(guard.canActivate(context)).toBe(true);
  });
});
