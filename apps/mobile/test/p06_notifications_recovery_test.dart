import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

class _FakePermissionBridge implements AndroidPermissionBridge {
  NotificationPermissionStatus current = NotificationPermissionStatus.denied;
  NotificationPermissionStatus nextRequestResult =
      NotificationPermissionStatus.denied;

  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async =>
      current;

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async {
    current = nextRequestResult;
    return current;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('S00-13 F05 Encrypted TaskStateStore & Epoch Isolation', () {
    setUp(() {
      FlutterSecureStorage.setMockInitialValues(<String, String>{});
    });

    test('persists PersistedTaskUiState across store recreation and fences cross-account read',
        () async {
      final store1 = FlutterSecureTaskStateStore();
      await store1.save(
        const PersistedTaskUiState(
          taskId: 'task_f05_1',
          accountId: 'acc_alpha',
          state: OrchestrationTaskState.waitingInput,
          revision: 3,
          activeRoute: '/today/task/task_f05_1',
          draftAnswers: <String, dynamic>{'role_target': 'Flutter Engineer'},
        ),
      );

      // Simulate OS force-stop + relaunch with a fresh store instance
      final store2 = FlutterSecureTaskStateStore();
      final restored = await store2.restore(expectedAccountId: 'acc_alpha');
      expect(restored, isNotNull);
      expect(restored!.taskId, 'task_f05_1');
      expect(restored.revision, 3);
      expect(restored.draftAnswers['role_target'], 'Flutter Engineer');

      // Different account must never read acc_alpha's task state
      final crossAccount = await store2.restore(expectedAccountId: 'acc_beta');
      expect(crossAccount, isNull);
    });

    test('AccountEpochNotifier clears TaskStateStore on signOut and switchAccount',
        () async {
      final tokenStore = InMemorySecureTokenStore();
      final taskStore = InMemoryTaskStateStore();
      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(tokenStore),
          taskStateStoreProvider.overrideWithValue(taskStore),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );
      await taskStore.save(
        const PersistedTaskUiState(
          taskId: 'task_1',
          accountId: 'acc_alpha',
          state: OrchestrationTaskState.running,
          revision: 1,
          activeRoute: '/today/task/task_1',
        ),
      );

      await container.read(accountEpochProvider.notifier).switchAccount(
            accountId: 'acc_beta',
            bearerToken: 'tok_beta',
          );
      expect(await taskStore.restore(expectedAccountId: 'acc_alpha'), isNull);

      await taskStore.save(
        const PersistedTaskUiState(
          taskId: 'task_2',
          accountId: 'acc_beta',
          state: OrchestrationTaskState.running,
          revision: 1,
          activeRoute: '/today/task/task_2',
        ),
      );
      await container.read(accountEpochProvider.notifier).signOut();
      expect(await taskStore.restore(expectedAccountId: 'acc_beta'), isNull);
    });

    test(
        'cold-start different-account signIn wipes encrypted residue while same-account signIn preserves draft',
        () async {
      // Simulate acc_alpha saving a draft before OS force-stop
      final preKillStore = FlutterSecureTaskStateStore();
      await preKillStore.save(
        const PersistedTaskUiState(
          taskId: 'task_cold_1',
          accountId: 'acc_alpha',
          state: OrchestrationTaskState.waitingInput,
          revision: 2,
          activeRoute: '/today/task/task_cold_1',
          draftAnswers: <String, dynamic>{'role_target': 'Dart Engineer'},
        ),
      );

      // Cold start 1: same account signs in -> draft preserved
      final sameAcctContainer = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
        ],
      );
      addTearDown(sameAcctContainer.dispose);
      await sameAcctContainer.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha_2',
          );
      final preserved = await sameAcctContainer
          .read(taskStateStoreProvider)
          .restore(expectedAccountId: 'acc_alpha');
      expect(preserved, isNotNull);
      expect(preserved!.draftAnswers['role_target'], 'Dart Engineer');

      // Cold start 2: different account signs in -> acc_alpha encrypted residue purged
      final diffAcctContainer = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
        ],
      );
      addTearDown(diffAcctContainer.dispose);
      await diffAcctContainer.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_beta',
            bearerToken: 'tok_beta',
          );
      expect(
        await diffAcctContainer
            .read(taskStateStoreProvider)
            .restore(expectedAccountId: 'acc_alpha'),
        isNull,
      );
    });
  });

  group('S00-13 P06.2 OS Permission vs Consent Separation', () {
    test('separates OS permission status from server pushConsentEnabled',
        () async {
      final bridge = _FakePermissionBridge();
      final container = ProviderContainer(
        overrides: <Override>[
          androidPermissionBridgeProvider.overrideWithValue(bridge),
        ],
      );
      addTearDown(container.dispose);

      await container
          .read(notificationPreferenceProvider.notifier)
          .syncOsPermission();
      var state = container.read(notificationPreferenceProvider);
      expect(state.osPermission, NotificationPermissionStatus.denied);
      expect(state.pushConsentEnabled, isTrue);
      expect(state.canReceiveOsPush, isFalse);

      bridge.nextRequestResult = NotificationPermissionStatus.granted;
      await container
          .read(notificationPreferenceProvider.notifier)
          .requestOsPermission();
      state = container.read(notificationPreferenceProvider);
      expect(state.osPermission, NotificationPermissionStatus.granted);
      expect(state.canReceiveOsPush, isTrue);

      container
          .read(notificationPreferenceProvider.notifier)
          .setPushConsentEnabled(false);
      state = container.read(notificationPreferenceProvider);
      expect(state.osPermission, NotificationPermissionStatus.granted);
      expect(state.pushConsentEnabled, isFalse);
      expect(state.canReceiveOsPush, isFalse);
    });
  });

  group('S00-13 P06.5 & P06.6 Deep-Link Guard & REST Durable Recovery', () {
    test('holds valid deep link across unauthenticated state and rejects unsafe routes',
        () {
      final container = ProviderContainer();
      addTearDown(container.dispose);
      final notifier = container.read(pendingDeepLinkProvider.notifier);

      expect(
        notifier.resolveIncomingDeepLink(
          'https://evil.invalid/phish',
          authState: const AccountEpochState(epoch: 0),
        ),
        isNull,
      );
      expect(
        notifier.resolveIncomingDeepLink(
          '/today/task/task_42?leak=1',
          authState: const AccountEpochState(epoch: 0),
        ),
        isNull,
      );

      final unauthRedirect = notifier.resolveIncomingDeepLink(
        '/documents/preview/cv_9',
        authState: const AccountEpochState(epoch: 0),
      );
      expect(unauthRedirect, '/auth/sign-in');
      expect(container.read(pendingDeepLinkProvider), '/documents/preview/cv_9');

      final consumed = notifier.consumeIfAuthenticated(
        const AccountEpochState(
          epoch: 1,
          accountId: 'acc_alpha',
          bearerToken: 'tok_alpha',
        ),
      );
      expect(consumed, '/documents/preview/cv_9');
      expect(container.read(pendingDeepLinkProvider), isNull);
    });

    test('blocks cross-account pending deep-link consumption and clears on signOut',
        () async {
      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        ],
      );
      addTearDown(container.dispose);

      final deepLink = container.read(pendingDeepLinkProvider.notifier);
      deepLink.resolveIncomingDeepLink(
        '/today/task/task_alpha_99',
        authState: const AccountEpochState(epoch: 0),
        expectedAccountId: 'acc_alpha',
      );
      expect(
        container.read(pendingDeepLinkProvider),
        '/today/task/task_alpha_99',
      );

      // Different account must not consume acc_alpha's deep link
      final blocked = deepLink.consumeIfAuthenticated(
        const AccountEpochState(
          epoch: 1,
          accountId: 'acc_beta',
          bearerToken: 'tok_beta',
        ),
      );
      expect(blocked, isNull);
      expect(container.read(pendingDeepLinkProvider), isNull);

      // Also cleared on signOut
      deepLink.resolveIncomingDeepLink(
        '/jobs/detail/job_1',
        authState: const AccountEpochState(epoch: 0),
        expectedAccountId: 'acc_alpha',
      );
      await container.read(accountEpochProvider.notifier).signOut();
      expect(container.read(pendingDeepLinkProvider), isNull);
    });

    test('reconciles REST delta without duplicating tasks across polls', () async {
      final tokenStore = InMemorySecureTokenStore();
      final taskStore = InMemoryTaskStateStore();
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accountEpoch': 1,
          'latestRevision': 2,
          'pollIntervalSec': 15,
          'notifications': <Map<String, dynamic>>[
            <String, dynamic>{
              'id': 'ntf_1',
              'eventType': 'task_waiting_input',
              'targetRoute': '/today/task/run_1',
              'revision': 1,
              'jobRunId': 'run_1',
            },
            <String, dynamic>{
              'id': 'ntf_2',
              'eventType': 'task_completed',
              'targetRoute': '/today/task/run_1',
              'revision': 2,
              'jobRunId': 'run_1',
            },
          ],
          'tasks': <Map<String, dynamic>>[
            <String, dynamic>{
              'taskId': 'run_1',
              'runType': 'agent_orchestration',
              'status': 'succeeded',
              'version': 3,
              'updatedAt': '2026-12-09T00:00:00.000Z',
            },
          ],
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(tokenStore),
          taskStateStoreProvider.overrideWithValue(taskStore),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      final coordinator = NotificationRecoveryCoordinator(
        httpClient: container.read(epochHttpClientProvider),
        taskStateStore: taskStore,
        readAccountId: () => container.read(accountEpochProvider).accountId,
      );

      expect(await coordinator.reconcileOnce(), isTrue);
      expect(await coordinator.reconcileOnce(), isTrue);
      expect(coordinator.lastRevision, 2);
      expect(coordinator.notifications, hasLength(2));
      expect(coordinator.tasks, hasLength(1));
      expect(coordinator.tasks.single.status, OrchestrationTaskState.succeeded);

      final saved = await taskStore.restore(expectedAccountId: 'acc_alpha');
      expect(saved?.taskId, 'run_1');
      expect(saved?.revision, 3);
    });

    test('paginates hasMore >50 recovery items without skipping revisions',
        () async {
      final tokenStore = InMemorySecureTokenStore();
      final taskStore = InMemoryTaskStateStore();
      final requestedAfter = <int>[];
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        final after =
            int.tryParse('${options.queryParameters['afterRevision'] ?? 0}') ??
                0;
        requestedAfter.add(after);
        if (after == 0) {
          return SyntheticDioAdapter.jsonBody(<String, dynamic>{
            'accountEpoch': 1,
            'latestRevision': 50,
            'hasMore': true,
            'pollIntervalSec': 15,
            'notifications': List<Map<String, dynamic>>.generate(
              50,
              (i) => <String, dynamic>{
                'id': 'ntf_${i + 1}',
                'eventType': 'task_running',
                'targetRoute': '/today/task/run_page',
                'revision': i + 1,
                'jobRunId': 'run_page',
              },
            ),
            'tasks': const <Map<String, dynamic>>[],
          });
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accountEpoch': 1,
          'latestRevision': 60,
          'hasMore': false,
          'pollIntervalSec': 15,
          'notifications': List<Map<String, dynamic>>.generate(
            10,
            (i) => <String, dynamic>{
              'id': 'ntf_${51 + i}',
              'eventType': 'task_completed',
              'targetRoute': '/today/task/run_page',
              'revision': 51 + i,
              'jobRunId': 'run_page',
            },
          ),
          'tasks': <Map<String, dynamic>>[
            <String, dynamic>{
              'taskId': 'run_page',
              'runType': 'agent_orchestration',
              'status': 'succeeded',
              'version': 4,
              'updatedAt': '2026-12-09T00:00:00.000Z',
            },
          ],
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(tokenStore),
          taskStateStoreProvider.overrideWithValue(taskStore),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      final coordinator = container.read(notificationRecoveryCoordinatorProvider);
      expect(await coordinator.reconcileOnce(), isTrue);
      expect(requestedAfter, <int>[0, 50]);
      expect(coordinator.lastRevision, 60);
      expect(coordinator.notifications, hasLength(60));
    });

    test(
        'preserves draftAnswers on non-terminal update and fences stale write-back on account switch',
        () async {
      final tokenStore = InMemorySecureTokenStore();
      final restoreGate = Completer<void>();
      final gatedTaskStore = _GatedTaskStateStore(restoreGate);
      await gatedTaskStore.save(
        const PersistedTaskUiState(
          taskId: 'run_draft',
          accountId: 'acc_alpha',
          state: OrchestrationTaskState.waitingInput,
          revision: 2,
          activeRoute: '/today/task/run_draft',
          draftAnswers: <String, dynamic>{'role_target': 'Flutter Engineer'},
        ),
      );

      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accountEpoch': 1,
          'latestRevision': 3,
          'hasMore': false,
          'pollIntervalSec': 15,
          'notifications': const <Map<String, dynamic>>[],
          'tasks': <Map<String, dynamic>>[
            <String, dynamic>{
              'taskId': 'run_draft',
              'runType': 'agent_orchestration',
              'status': 'waiting_input',
              'version': 3,
              'updatedAt': '2026-12-09T00:00:00.000Z',
            },
          ],
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(tokenStore),
          taskStateStoreProvider.overrideWithValue(gatedTaskStore),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      // 1. Non-terminal update preserves draftAnswers
      restoreGate.complete();
      final coordinator = container.read(notificationRecoveryCoordinatorProvider);
      expect(await coordinator.reconcileOnce(), isTrue);
      final savedDraft =
          await gatedTaskStore.restore(expectedAccountId: 'acc_alpha');
      expect(savedDraft?.revision, 3);
      expect(savedDraft?.draftAnswers['role_target'], 'Flutter Engineer');

      // 2. Stale write-back fence if account switches while restore() awaits I/O
      final slowGate = Completer<void>();
      gatedTaskStore.restoreGate = slowGate;
      final dio2 = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio2.httpClientAdapter = SyntheticDioAdapter((options) async {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accountEpoch': 1,
          'latestRevision': 4,
          'hasMore': false,
          'pollIntervalSec': 15,
          'notifications': const <Map<String, dynamic>>[],
          'tasks': <Map<String, dynamic>>[
            <String, dynamic>{
              'taskId': 'run_draft',
              'runType': 'agent_orchestration',
              'status': 'waiting_input',
              'version': 4,
              'updatedAt': '2026-12-09T00:00:00.000Z',
            },
          ],
        });
      });
      final raceCoordinator = NotificationRecoveryCoordinator(
        httpClient: EpochHttpClient(
          dio: dio2,
          readEpochState: () => container.read(accountEpochProvider),
        ),
        taskStateStore: gatedTaskStore,
        readEpochState: () => container.read(accountEpochProvider),
      );
      final raceFuture = raceCoordinator.reconcileOnce();
      await Future<void>.delayed(Duration.zero);
      await container.read(accountEpochProvider.notifier).signOut();
      slowGate.complete();
      expect(await raceFuture, isFalse);
      expect(
        await gatedTaskStore.restore(expectedAccountId: 'acc_alpha'),
        isNull,
      );
    });
  });
}

class _GatedTaskStateStore extends InMemoryTaskStateStore {
  _GatedTaskStateStore(this.restoreGate);
  Completer<void> restoreGate;

  @override
  Future<PersistedTaskUiState?> restore({
    required String expectedAccountId,
  }) async {
    await restoreGate.future;
    return super.restore(expectedAccountId: expectedAccountId);
  }
}
