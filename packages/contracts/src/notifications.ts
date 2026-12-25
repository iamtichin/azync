import { z } from 'zod';

/**
 * shortcut: synthetic defaults per S00-13.md pending O-10 production policy.
 */
export const S00_13_SYNTHETIC_LIMITS = {
  bindingStaleTtlDays: 30,
  deliveryDedupWindowHours: 24,
  restRecoveryPollIntervalSec: 15,
  outboxMaxAttempts: 5,
} as const;

export const NOTIFICATION_EVENT_TYPES = [
  'task_waiting_input',
  'task_waiting_approval',
  'task_completed',
  'task_failed',
  'document_ready',
  'discovery_complete',
] as const;

export type NotificationEventType = (typeof NOTIFICATION_EVENT_TYPES)[number];

export const NotificationEventTypeSchema = z.enum(NOTIFICATION_EVENT_TYPES);

export const DEVICE_BINDING_STATUSES = ['active', 'revoked', 'stale'] as const;
export type DeviceBindingStatus = (typeof DEVICE_BINDING_STATUSES)[number];
export const DeviceBindingStatusSchema = z.enum(DEVICE_BINDING_STATUSES);

export const DEVICE_PLATFORMS = ['android_fcm', 'android_synthetic'] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];
export const DevicePlatformSchema = z.enum(DEVICE_PLATFORMS);

export const NOTIFICATION_OUTBOX_STATUSES = [
  'pending',
  'dispatched',
  'delivered_to_provider',
  'failed',
  'dead_letter',
  'skipped_revoked',
] as const;

export type NotificationOutboxStatus = (typeof NOTIFICATION_OUTBOX_STATUSES)[number];
export const NotificationOutboxStatusSchema = z.enum(NOTIFICATION_OUTBOX_STATUSES);

const ALLOWED_EXACT_DEEP_LINKS = new Set([
  '/today',
  '/jobs',
  '/documents',
  '/activity',
  '/profile',
  '/profile/settings',
]);

const ALLOWED_PARAM_DEEP_LINK_RE =
  /^\/(?:today\/task|jobs\/detail|documents\/preview|activity\/run)\/[a-zA-Z0-9_-]{1,64}$/;

/**
 * Strict allowlist for deep-link routes (`P06.5`).
 * Rejects external URLs, path traversal, query/fragment injection, and unknown routes.
 */
export function isAllowedDeepLinkRoute(route: string): boolean {
  if (typeof route !== 'string') return false;
  if (route.length === 0 || route.length > 128) return false;
  if (route.includes('..') || route.includes('://') || route.includes('?') || route.includes('#')) {
    return false;
  }
  return ALLOWED_EXACT_DEEP_LINKS.has(route) || ALLOWED_PARAM_DEEP_LINK_RE.test(route);
}

export const SafeDeepLinkRouteSchema = z
  .string()
  .min(1)
  .max(128)
  .refine(isAllowedDeepLinkRoute, {
    message: 'Deep-link route must match an allowlisted in-app destination',
  });

/**
 * Generic push payload (`P06.5`): zero private PII, CV text, job titles, or prompts.
 */
export const GenericPushPayloadSchema = z
  .object({
    notificationId: z.string().min(1).max(64),
    eventType: NotificationEventTypeSchema,
    targetRoute: SafeDeepLinkRouteSchema,
    revision: z.number().int().min(1),
    issuedAt: z.string().min(1),
    taskId: z
      .string()
      .regex(/^[a-zA-Z0-9_-]{1,64}$/)
      .optional(),
  })
  .strict();

export type GenericPushPayload = z.infer<typeof GenericPushPayloadSchema>;

export const RegisterDeviceBindingInputSchema = z
  .object({
    deviceId: z.string().regex(/^[a-zA-Z0-9._-]{3,128}$/),
    installationId: z.string().regex(/^[a-zA-Z0-9._-]{3,128}$/),
    pushToken: z.string().min(8).max(512),
    platform: DevicePlatformSchema.default('android_synthetic'),
    osPermissionGranted: z.boolean(),
    pushConsentEnabled: z.boolean(),
  })
  .strict();

export type RegisterDeviceBindingInput = z.infer<typeof RegisterDeviceBindingInputSchema>;

export const DeviceBindingViewSchema = z
  .object({
    id: z.string().min(1),
    deviceId: z.string().min(1),
    installationId: z.string().min(1),
    platform: DevicePlatformSchema,
    status: DeviceBindingStatusSchema,
    accountEpoch: z.number().int().min(1),
    osPermissionGranted: z.boolean(),
    pushConsentEnabled: z.boolean(),
    lastSeenAt: z.string().min(1),
    revokedReason: z.string().nullable().optional(),
  })
  .strict();

export type DeviceBindingView = z.infer<typeof DeviceBindingViewSchema>;

export const RestRecoveryDeltaQuerySchema = z
  .object({
    afterRevision: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict();

export type RestRecoveryDeltaQuery = z.infer<typeof RestRecoveryDeltaQuerySchema>;

export const RecoveryNotificationItemSchema = z
  .object({
    id: z.string().min(1),
    eventType: NotificationEventTypeSchema,
    targetRoute: SafeDeepLinkRouteSchema,
    revision: z.number().int().min(1),
    jobRunId: z.string().nullable(),
    readAt: z.string().nullable(),
    createdAt: z.string().min(1),
  })
  .strict();

export const RecoveryTaskSnapshotSchema = z
  .object({
    taskId: z.string().min(1),
    runType: z.string().min(1),
    status: z.string().min(1),
    version: z.number().int().min(1),
    updatedAt: z.string().min(1),
  })
  .strict();

export const RestRecoveryDeltaResponseSchema = z
  .object({
    accountEpoch: z.number().int().min(1),
    latestRevision: z.number().int().min(0),
    hasMore: z.boolean().default(false),
    notifications: z.array(RecoveryNotificationItemSchema),
    tasks: z.array(RecoveryTaskSnapshotSchema),
    pollIntervalSec: z.number().int().min(1),
  })
  .strict();

export type RestRecoveryDeltaResponse = z.infer<typeof RestRecoveryDeltaResponseSchema>;

export const UpsertInstallationDeviceInputSchema = z
  .object({
    deviceId: z.string().regex(/^[a-zA-Z0-9._-]{3,128}$/).optional(),
    pushToken: z.string().min(8).max(512),
    platform: DevicePlatformSchema.default('android_synthetic'),
    osPermissionGranted: z.boolean(),
    pushConsentEnabled: z.boolean(),
  })
  .strict();

export type UpsertInstallationDeviceInput = z.infer<typeof UpsertInstallationDeviceInputSchema>;

export const NotificationInboxItemSchema = RecoveryNotificationItemSchema;
export type NotificationInboxItem = z.infer<typeof NotificationInboxItemSchema>;

export const NotificationInboxListQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(100).default(20),
    cursor: z.coerce.number().int().min(1).optional(),
  })
  .strict();

export type NotificationInboxListQuery = z.infer<typeof NotificationInboxListQuerySchema>;

export const NotificationInboxListResponseSchema = z
  .object({
    items: z.array(NotificationInboxItemSchema),
    nextCursor: z.number().int().min(1).nullable(),
  })
  .strict();

export type NotificationInboxListResponse = z.infer<typeof NotificationInboxListResponseSchema>;

export const NotificationUnreadCountResponseSchema = z
  .object({
    unreadCount: z.number().int().min(0),
  })
  .strict();

export type NotificationUnreadCountResponse = z.infer<typeof NotificationUnreadCountResponseSchema>;

export const UpdateNotificationPreferencesInputSchema = z
  .object({
    pushConsentEnabled: z.boolean(),
  })
  .strict();

export type UpdateNotificationPreferencesInput = z.infer<
  typeof UpdateNotificationPreferencesInputSchema
>;

export const NotificationPreferencesViewSchema = z
  .object({
    pushConsentEnabled: z.boolean(),
    updatedBindings: z.number().int().min(0),
  })
  .strict();

export type NotificationPreferencesView = z.infer<typeof NotificationPreferencesViewSchema>;
