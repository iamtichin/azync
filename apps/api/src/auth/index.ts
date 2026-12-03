export {
  createAzyncAuth,
  validateAuthSecret,
  type AzyncAuthInstance,
  type AzyncAuthOptions,
  type AzyncAuthRateLimitConfig,
} from './better-auth.js';
export { AUDIT_REPO, AuthProtectedController, DB_CLIENT } from './controller.js';
export {
  FakeAuthMailer,
  maskEmailAddress,
  type AuthMailKind,
  type CapturedAuthMail,
} from './fake-mailer.js';
export {
  AUTH_INSTANCE,
  AuthSessionGuard,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from './guard.js';
export {
  configureApiApp,
  startAzyncApiServer,
  type ConfigureApiAppOptions,
  type StartAzyncApiServerOptions,
} from './mount.js';
export { SAFE_LOGGER, SafeErrorExceptionFilter } from './safe-error.filter.js';
