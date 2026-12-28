import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';

/// Strict allowlist for in-app deep-link routes (`P06.5`).
/// Rejects external schemes, traversal, query/fragment injection, and unknown paths.
bool isAllowedDeepLinkRoute(String route) {
  if (route.isEmpty || route.length > 128) return false;
  if (route.contains('..') ||
      route.contains('://') ||
      route.contains('?') ||
      route.contains('#')) {
    return false;
  }
  const exactRoutes = <String>{
    '/home',
    '/jobs',
    '/agent',
    '/workspace',
    '/profile',
    '/profile/settings',
    // Legacy PoC aliases retained for backwards-compatible recovery payloads.
    '/today',
    '/documents',
    '/activity',
  };
  if (exactRoutes.contains(route)) return true;

  final paramRe = RegExp(
    r'^/(?:home/task|agent/run|workspace/preview|today/task|jobs/detail|documents/preview|activity/run)/[a-zA-Z0-9_-]{1,64}$',
  );
  return paramRe.hasMatch(route);
}

/// Holds a validated deep-link destination safely while unauthenticated or
/// during expired-session re-authentication (`P06.5`).
class PendingDeepLinkNotifier extends Notifier<String?> {
  String? _expectedAccountId;

  @override
  String? build() => null;

  /// Validates and resolves an incoming deep link against [authState].
  /// Returns the immediate route to navigate to (`/auth/sign-in` when unauthenticated,
  /// [rawRoute] when authenticated, or `null` if [rawRoute] is rejected).
  String? resolveIncomingDeepLink(
    String rawRoute, {
    required AccountEpochState authState,
    String? expectedAccountId,
  }) {
    if (!isAllowedDeepLinkRoute(rawRoute)) {
      return null;
    }
    if (!authState.isAuthenticated) {
      _expectedAccountId = expectedAccountId;
      state = rawRoute;
      return '/auth/sign-in';
    }
    if (expectedAccountId != null && authState.accountId != expectedAccountId) {
      _expectedAccountId = null;
      state = null;
      return null;
    }
    _expectedAccountId = null;
    state = null;
    return rawRoute;
  }

  /// Consumes the pending deep link once authentication succeeds.
  String? consumeIfAuthenticated(AccountEpochState authState) {
    if (!authState.isAuthenticated || state == null) return null;
    if (_expectedAccountId != null &&
        authState.accountId != _expectedAccountId) {
      _expectedAccountId = null;
      state = null;
      return null;
    }
    final target = state;
    _expectedAccountId = null;
    state = null;
    return target;
  }

  void clear() {
    _expectedAccountId = null;
    state = null;
  }
}

final pendingDeepLinkProvider =
    NotifierProvider<PendingDeepLinkNotifier, String?>(
  PendingDeepLinkNotifier.new,
);

/// Separates OS notification permission from account-level server consent (`P06.2`).
class NotificationPreferenceState {
  const NotificationPreferenceState({
    this.osPermission = NotificationPermissionStatus.unknown,
    this.pushConsentEnabled = true,
  });

  final NotificationPermissionStatus osPermission;
  final bool pushConsentEnabled;

  bool get canReceiveOsPush =>
      osPermission == NotificationPermissionStatus.granted &&
      pushConsentEnabled;

  NotificationPreferenceState copyWith({
    NotificationPermissionStatus? osPermission,
    bool? pushConsentEnabled,
  }) {
    return NotificationPreferenceState(
      osPermission: osPermission ?? this.osPermission,
      pushConsentEnabled: pushConsentEnabled ?? this.pushConsentEnabled,
    );
  }
}

class NotificationPreferenceNotifier
    extends Notifier<NotificationPreferenceState> {
  @override
  NotificationPreferenceState build() => const NotificationPreferenceState();

  Future<void> syncOsPermission() async {
    final bridge = ref.read(androidPermissionBridgeProvider);
    final status = await bridge.checkNotificationPermission();
    state = state.copyWith(osPermission: status);
  }

  Future<void> requestOsPermission() async {
    final bridge = ref.read(androidPermissionBridgeProvider);
    final status = await bridge.requestNotificationPermission();
    state = state.copyWith(osPermission: status);
  }

  void setPushConsentEnabled(bool enabled) {
    state = state.copyWith(pushConsentEnabled: enabled);
  }
}

final notificationPreferenceProvider =
    NotifierProvider<NotificationPreferenceNotifier, NotificationPreferenceState>(
  NotificationPreferenceNotifier.new,
);

class RestRecoveryNotificationItem {
  const RestRecoveryNotificationItem({
    required this.id,
    required this.eventType,
    required this.targetRoute,
    required this.revision,
    this.jobRunId,
  });

  final String id;
  final String eventType;
  final String targetRoute;
  final int revision;
  final String? jobRunId;

  static RestRecoveryNotificationItem? tryParse(Map<String, dynamic> json) {
    final id = json['id'];
    final eventType = json['eventType'];
    final targetRoute = json['targetRoute'];
    final revision = json['revision'];
    final jobRunId = json['jobRunId'];
    if (id is! String ||
        eventType is! String ||
        targetRoute is! String ||
        revision is! int ||
        !isAllowedDeepLinkRoute(targetRoute)) {
      return null;
    }
    return RestRecoveryNotificationItem(
      id: id,
      eventType: eventType,
      targetRoute: targetRoute,
      revision: revision,
      jobRunId: jobRunId is String ? jobRunId : null,
    );
  }
}

OrchestrationTaskState _parseTaskState(String wire) {
  switch (wire) {
    case 'queued':
      return OrchestrationTaskState.queued;
    case 'running':
      return OrchestrationTaskState.running;
    case 'waiting_input':
    case 'waitingInput':
      return OrchestrationTaskState.waitingInput;
    case 'waiting_approval':
    case 'waitingApproval':
      return OrchestrationTaskState.waitingApproval;
    case 'succeeded':
      return OrchestrationTaskState.succeeded;
    case 'partial':
      return OrchestrationTaskState.partial;
    case 'failed':
      return OrchestrationTaskState.failed;
    case 'cancelled':
      return OrchestrationTaskState.cancelled;
    default:
      return OrchestrationTaskState.unknown;
  }
}

class RestRecoveryTaskSnapshot {
  const RestRecoveryTaskSnapshot({
    required this.taskId,
    required this.runType,
    required this.status,
    required this.version,
    required this.updatedAt,
  });

  final String taskId;
  final String runType;
  final OrchestrationTaskState status;
  final int version;
  final String updatedAt;

  static RestRecoveryTaskSnapshot? tryParse(Map<String, dynamic> json) {
    final taskId = json['taskId'];
    final runType = json['runType'];
    final statusStr = json['status'];
    final version = json['version'];
    final updatedAt = json['updatedAt'];
    if (taskId is! String ||
        runType is! String ||
        statusStr is! String ||
        version is! int ||
        updatedAt is! String) {
      return null;
    }
    return RestRecoveryTaskSnapshot(
      taskId: taskId,
      runType: runType,
      status: _parseTaskState(statusStr),
      version: version,
      updatedAt: updatedAt,
    );
  }
}

class RestRecoveryDelta {
  const RestRecoveryDelta({
    required this.accountEpoch,
    required this.latestRevision,
    required this.notifications,
    required this.tasks,
    required this.pollIntervalSec,
    this.hasMore = false,
  });

  final int accountEpoch;
  final int latestRevision;
  final List<RestRecoveryNotificationItem> notifications;
  final List<RestRecoveryTaskSnapshot> tasks;
  final int pollIntervalSec;
  final bool hasMore;

  factory RestRecoveryDelta.fromJson(Map<String, dynamic> json) {
    final rawNotifications = json['notifications'] as List<dynamic>? ?? const [];
    final rawTasks = json['tasks'] as List<dynamic>? ?? const [];
    return RestRecoveryDelta(
      accountEpoch: (json['accountEpoch'] as int?) ?? 1,
      latestRevision: (json['latestRevision'] as int?) ?? 0,
      notifications: rawNotifications
          .whereType<Map<String, dynamic>>()
          .map(RestRecoveryNotificationItem.tryParse)
          .whereType<RestRecoveryNotificationItem>()
          .toList(growable: false),
      tasks: rawTasks
          .whereType<Map<String, dynamic>>()
          .map(RestRecoveryTaskSnapshot.tryParse)
          .whereType<RestRecoveryTaskSnapshot>()
          .toList(growable: false),
      pollIntervalSec: (json['pollIntervalSec'] as int?) ?? 15,
      hasMore: (json['hasMore'] as bool?) ?? false,
    );
  }
}

/// REST durable recovery coordinator (`P06.6`).
/// Deduplicates notifications by `id` and tasks by `taskId` + monotonic `version`,
/// preventing duplicate tasks or stale overwrites across missed pushes or force-stop.
class NotificationRecoveryCoordinator {
  NotificationRecoveryCoordinator({
    required this.httpClient,
    required this.taskStateStore,
    AccountEpochState Function()? readEpochState,
    String? Function()? readAccountId,
  }) : _readEpochState = readEpochState ??
            (() {
              final id = readAccountId?.call();
              return AccountEpochState(
                epoch: id != null && id.isNotEmpty ? 1 : 0,
                accountId: id,
              );
            });

  static const int maxPagesPerReconcile = 10;

  final EpochHttpClient httpClient;
  final TaskStateStore taskStateStore;
  final AccountEpochState Function() _readEpochState;

  int _lastRevision = 0;
  Future<bool>? _inFlight;
  final Map<String, RestRecoveryNotificationItem> _notificationsById =
      <String, RestRecoveryNotificationItem>{};
  final Map<String, RestRecoveryTaskSnapshot> _tasksById =
      <String, RestRecoveryTaskSnapshot>{};

  int get lastRevision => _lastRevision;
  List<RestRecoveryNotificationItem> get notifications =>
      _notificationsById.values.toList(growable: false);
  List<RestRecoveryTaskSnapshot> get tasks =>
      _tasksById.values.toList(growable: false);

  void resetForAccountSwitch() {
    _lastRevision = 0;
    _notificationsById.clear();
    _tasksById.clear();
  }

  bool _isSameSession(AccountEpochState start) {
    final current = _readEpochState();
    return current.epoch == start.epoch && current.accountId == start.accountId;
  }

  Future<bool> reconcileOnce() {
    final existing = _inFlight;
    if (existing != null) return existing;
    final future = _reconcileInternal().whenComplete(() {
      _inFlight = null;
    });
    _inFlight = future;
    return future;
  }

  Future<bool> _reconcileInternal() async {
    final startState = _readEpochState();
    final accountId = startState.accountId;
    if (accountId == null || accountId.isEmpty) return false;

    RestRecoveryTaskSnapshot? primaryTask;
    var pages = 0;
    while (pages < maxPagesPerReconcile) {
      pages += 1;
      final prevRevision = _lastRevision;
      final result = await httpClient.getFenced<RestRecoveryDelta>(
        '/notifications/recovery',
        queryParameters: <String, dynamic>{'afterRevision': prevRevision},
        decode: RestRecoveryDelta.fromJson,
      );

      if (result.isStale || result.data == null || !_isSameSession(startState)) {
        return false;
      }

      final delta = result.data!;
      if (delta.latestRevision > _lastRevision) {
        _lastRevision = delta.latestRevision;
      }
      for (final item in delta.notifications) {
        _notificationsById[item.id] = item;
      }
      for (final task in delta.tasks) {
        final prev = _tasksById[task.taskId];
        if (prev == null || task.version >= prev.version) {
          _tasksById[task.taskId] = task;
        }
      }
      if (delta.tasks.isNotEmpty) {
        primaryTask = delta.tasks.first;
      }

      final shouldContinue = delta.hasMore &&
          delta.notifications.isNotEmpty &&
          delta.latestRevision > prevRevision;
      if (!shouldContinue) break;
    }

    if (primaryTask != null) {
      final existingSaved =
          await taskStateStore.restore(expectedAccountId: accountId);
      if (!_isSameSession(startState)) {
        return false;
      }
      if (existingSaved == null ||
          existingSaved.taskId != primaryTask.taskId ||
          primaryTask.version > existingSaved.revision) {
        final isSameTask =
            existingSaved != null && existingSaved.taskId == primaryTask.taskId;
        final isTerminal =
            primaryTask.status == OrchestrationTaskState.succeeded ||
                primaryTask.status == OrchestrationTaskState.failed ||
                primaryTask.status == OrchestrationTaskState.cancelled;
        final preservedDrafts = (isSameTask && !isTerminal)
            ? existingSaved.draftAnswers
            : const <String, dynamic>{};
        final preservedRoute = (isSameTask && !isTerminal)
            ? existingSaved.activeRoute
            : '/home/task/${primaryTask.taskId}';
        if (!_isSameSession(startState)) {
          return false;
        }
        await taskStateStore.save(
          PersistedTaskUiState(
            taskId: primaryTask.taskId,
            accountId: accountId,
            state: primaryTask.status,
            revision: primaryTask.version,
            activeRoute: preservedRoute,
            draftAnswers: preservedDrafts,
          ),
        );
      }
    }

    return true;
  }
}

final notificationRecoveryCoordinatorProvider =
    Provider<NotificationRecoveryCoordinator>((ref) {
  ref.watch(
    accountEpochProvider.select((s) => (s.epoch, s.accountId)),
  );
  return NotificationRecoveryCoordinator(
    httpClient: ref.read(epochHttpClientProvider),
    taskStateStore: ref.read(taskStateStoreProvider),
    readEpochState: () => ref.read(accountEpochProvider),
  );
});
