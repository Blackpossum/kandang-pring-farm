import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { SecretsService } from '../config/secrets.service.js';
import { ApiKeyGuard } from './api-key.guard.js';

function contextWithKey(key: string | undefined): ExecutionContext {
  const request = {
    header: (name: string) => (name === 'x-api-key' ? key : undefined),
  };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('ApiKeyGuard', () => {
  const guard = new ApiKeyGuard({
    adminApiKey: 'test-admin-key',
  } as SecretsService);

  it('lets the right key through', () => {
    expect(guard.canActivate(contextWithKey('test-admin-key'))).toBe(true);
  });

  it.each([undefined, '', 'wrong', 'test-admin-key-longer'])(
    'rejects %j',
    (key) => {
      expect(() => guard.canActivate(contextWithKey(key))).toThrow(
        UnauthorizedException,
      );
    },
  );
});
