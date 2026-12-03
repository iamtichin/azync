import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { ArgumentsHost } from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import { SafeAppError } from '@azync/security';
import { AppModule } from './app.module.js';
import {
  AUTH_INSTANCE,
  configureApiApp,
  FakeAuthMailer,
  maskEmailAddress,
  SafeErrorExceptionFilter,
  validateAuthSecret,
  type AzyncAuthInstance,
} from './auth/index.js';

describe('API auth unit & wiring', () => {
  it('fails closed on missing, short, or placeholder AUTH_SECRET', () => {
    expect(() => validateAuthSecret(undefined)).toThrow(/at least 32 characters/);
    expect(() => validateAuthSecret('short-key')).toThrow(/at least 32 characters/);
    expect(() => validateAuthSecret('REPLACE_WITH_LONG_VALUE_000000000000')).toThrow(/placeholder/);
    expect(validateAuthSecret('azync-synthetic-unit-test-key-0001-local-only')).toBe(
      'azync-synthetic-unit-test-key-0001-local-only',
    );
  });

  it('captures verification and reset links in FakeAuthMailer without exposing raw email in list()', () => {
    const mailer = new FakeAuthMailer();
    mailer.record({
      kind: 'verification',
      email: 'Alice.Synthetic@example.invalid',
      token: 'tok_synth_1',
      url: 'http://127.0.0.1:3000/api/auth/verify-email?token=tok_synth_1',
    });

    const list = mailer.list();
    expect(list).toHaveLength(1);
    expect(list[0]?.kind).toBe('verification');
    expect(list[0]?.toMasked).toBe('al***@example.invalid');
    expect(JSON.stringify(list)).not.toContain('tok_synth_1');
    expect(JSON.stringify(list)).not.toContain('alice.synthetic@example.invalid');
    expect(mailer.getLatest('verification', 'alice.synthetic@example.invalid')?.token).toBe('tok_synth_1');
    expect(maskEmailAddress('b@example.invalid')).toBe('b***@example.invalid');
  });

  it('rejects unauthenticated GET /me with generic 401 UNAUTHENTICATED', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication<NestExpressApplication>({
      logger: false,
      bodyParser: false,
    });
    configureApiApp(app);
    await app.init();

    try {
      const res = await request(app.getHttpServer()).get('/me').expect(401);
      expect(res.body).toMatchObject({
        errorCode: 'UNAUTHENTICATED',
        statusCode: 401,
        retryable: false,
      });
    } finally {
      await app.close();
    }
  });

  it('rejects PATCH /me mass-assignment fields with 400 VALIDATION_FAILED', async () => {
    const mockAuth = {
      api: {
        getSession: async () => ({
          session: { id: 'sess_1' },
          user: {
            id: 'usr_1',
            accountId: 'acct_alpha',
            role: 'user',
            email: 'alice@example.invalid',
            emailVerified: true,
            name: 'Alice',
          },
        }),
      },
    } as unknown as AzyncAuthInstance;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.forRoot({ auth: mockAuth })],
    }).compile();
    const app = moduleRef.createNestApplication<NestExpressApplication>({
      logger: false,
      bodyParser: false,
    });
    configureApiApp(app);
    await app.init();

    try {
      const res = await request(app.getHttpServer())
        .patch('/me')
        .set('Authorization', 'Bearer synth-bearer-1')
        .send({ displayName: 'Alice', accountId: 'acct_beta', role: 'admin', emailVerified: true })
        .expect(400);
      expect(res.body).toMatchObject({
        errorCode: 'VALIDATION_FAILED',
        statusCode: 400,
      });
    } finally {
      await app.close();
    }
  });

  it('provides AUTH_INSTANCE when AppModule.forRoot is given an auth instance', async () => {
    const mockAuth = { api: { getSession: async () => null } } as unknown as AzyncAuthInstance;
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.forRoot({ auth: mockAuth })],
    }).compile();
    try {
      expect(moduleRef.get(AUTH_INSTANCE)).toBe(mockAuth);
    } finally {
      await moduleRef.close();
    }
  });

  it('strips query string tokens from error logs in SafeErrorExceptionFilter', () => {
    const logChunks: string[] = [];
    const logger = createSafeLogger({
      service: 'api-filter-test',
      sink: { write: (chunk: string) => logChunks.push(chunk) },
    });
    const filter = new SafeErrorExceptionFilter(logger);
    let capturedStatus = 0;
    let capturedBody: unknown;
    const mockHost = {
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          url: '/api/auth/verify-email?token=SECRET_QUERY_TOKEN_999',
          headers: {},
        }),
        getResponse: () => ({
          status(code: number) {
            capturedStatus = code;
            return this;
          },
          json(body: unknown) {
            capturedBody = body;
          },
        }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(new SafeAppError('UNAUTHENTICATED', 'Authentication required'), mockHost);

    expect(capturedStatus).toBe(401);
    expect(capturedBody).toMatchObject({ errorCode: 'UNAUTHENTICATED', statusCode: 401 });
    const logs = logChunks.join('');
    expect(logs).toContain('/api/auth/verify-email');
    expect(logs).not.toContain('SECRET_QUERY_TOKEN_999');
    expect(logs).not.toContain('?token=');
  });

  it('fails closed with 500 AUDIT_FAILED on PATCH /me when auditRepo is missing', async () => {
    const mockAuth = {
      api: {
        getSession: async () => ({
          session: { id: 'sess_1' },
          user: {
            id: 'usr_1',
            accountId: 'acct_alpha',
            role: 'user',
            email: 'alice@example.invalid',
            emailVerified: true,
            name: 'Alice',
          },
        }),
      },
    } as unknown as AzyncAuthInstance;
    const mockDb = {} as unknown as AzyncDatabase;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.forRoot({ auth: mockAuth, db: mockDb })],
    }).compile();
    const app = moduleRef.createNestApplication<NestExpressApplication>({
      logger: false,
      bodyParser: false,
    });
    configureApiApp(app);
    await app.init();

    try {
      const res = await request(app.getHttpServer())
        .patch('/me')
        .set('Authorization', 'Bearer synth-bearer-1')
        .send({ displayName: 'Alice Updated' })
        .expect(500);
      expect(res.body).toMatchObject({
        errorCode: 'AUDIT_FAILED',
        statusCode: 500,
      });
    } finally {
      await app.close();
    }
  });
});
