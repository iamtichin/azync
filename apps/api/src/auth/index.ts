export {
  createAzyncAuth,
  validateAuthSecret,
  type AzyncAuthInstance,
  type AzyncAuthOptions,
  type AzyncAuthRateLimitConfig,
} from './better-auth.js';
export {
  AUDIT_REPO,
  AuthProtectedController,
  DELETION_SERVICE,
} from './controller.js';
export {
  FakeAuthMailer,
  maskEmailAddress,
  type AuthMailKind,
  type CapturedAuthMail,
} from './fake-mailer.js';
export {
  AUTH_INSTANCE,
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from './guard.js';
export {
  DevSyntheticMailboxController,
  FAKE_AUTH_MAILER,
} from './dev-mailbox.controller.js';
export {
  defaultOnboardingStateView,
  ONBOARDING_SERVICE,
  OnboardingService,
} from './onboarding.service.js';
export { SAFE_LOGGER, SafeErrorExceptionFilter } from './safe-error.filter.js';
export {
  configureApiApp,
  startAzyncApiServer,
  type ConfigureApiAppOptions,
  type StartAzyncApiServerOptions,
} from './mount.js';
