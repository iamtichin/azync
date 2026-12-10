import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

void main() {
  group('F01 Riverpod provider overrides', () {
    test('overrides secureTokenStoreProvider and dioProvider cleanly', () async {
      final memoryStore = InMemorySecureTokenStore();
      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(memoryStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_override_1',
            bearerToken: 'tok_override_1',
          );

      final saved = await memoryStore.readSession();
      expect(saved?.accountId, 'acc_override_1');
      expect(container.read(accountEpochProvider).epoch, 1);
    });
  });

  group('F03 Account epoch late response fence', () {
    test('discards late Dio response after signOut increments epoch', () async {
      final memoryStore = InMemorySecureTokenStore();
      final responseGate = Completer<void>();
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        await responseGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'taskId': 'task_stale_01',
          'accountId': 'acc_alpha',
          'state': 'running',
          'revision': 1,
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(memoryStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      final client = container.read(epochHttpClientProvider);
      final future = client.getFenced<TaskSnapshot>(
        '/tasks/task_stale_01',
        decode: TaskSnapshot.fromJson,
      );

      // User signs out before the slow HTTP response returns.
      await container.read(accountEpochProvider.notifier).signOut();
      responseGate.complete();

      final result = await future;
      expect(result.isStale, isTrue);
      expect(result.data, isNull);
      expect(result.requestEpoch, 1);
      expect(result.currentEpoch, 2);
    });

    test('discards late response after switching to a different account',
        () async {
      final memoryStore = InMemorySecureTokenStore();
      final responseGate = Completer<void>();
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        await responseGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'taskId': 'task_alpha_02',
          'accountId': 'acc_alpha',
          'state': 'succeeded',
          'revision': 3,
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(memoryStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      final client = container.read(epochHttpClientProvider);
      final future = client.getFenced<TaskSnapshot>(
        '/tasks/task_alpha_02',
        decode: TaskSnapshot.fromJson,
      );

      await container.read(accountEpochProvider.notifier).switchAccount(
            accountId: 'acc_beta',
            bearerToken: 'tok_beta',
          );
      responseGate.complete();

      final result = await future;
      expect(result.isStale, isTrue);
      expect(result.data, isNull);
      expect(container.read(accountEpochProvider).accountId, 'acc_beta');
    });

    test('signOut advances epoch synchronously before store.clearAll completes',
        () async {
      final delayedStore = _DelayedSecureTokenStore();
      final responseGate = Completer<void>();
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        await responseGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'taskId': 'task_sync_bump',
          'accountId': 'acc_alpha',
          'state': 'running',
          'revision': 1,
        });
      });

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(delayedStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );
      expect(container.read(accountEpochProvider).epoch, 1);

      final client = container.read(epochHttpClientProvider);
      final future = client.getFenced<TaskSnapshot>(
        '/tasks/task_sync_bump',
        decode: TaskSnapshot.fromJson,
      );

      final clearGate = Completer<void>();
      delayedStore.clearGate = clearGate;
      final signOutFuture =
          container.read(accountEpochProvider.notifier).signOut();

      // Epoch must bump synchronously before store.clearAll() resolves.
      expect(container.read(accountEpochProvider).epoch, 2);
      expect(container.read(accountEpochProvider).isAuthenticated, isFalse);

      responseGate.complete();
      final result = await future;
      expect(result.isStale, isTrue);
      expect(result.requestEpoch, 1);
      expect(result.currentEpoch, 2);

      clearGate.complete();
      await signOutFuture;
    });

    test('discards stale signIn commit when signOut advances epoch concurrently',
        () async {
      final delayedStore = _DelayedSecureTokenStore();
      final writeGate = Completer<void>();
      delayedStore.writeGate = writeGate;

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(delayedStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        ],
      );
      addTearDown(container.dispose);

      final signInFuture = container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_stale',
            bearerToken: 'tok_stale',
          );

      // Let signIn finish clearAll() and suspend inside writeSession().
      await Future<void>.delayed(Duration.zero);
      expect(container.read(accountEpochProvider).epoch, 1);

      // Concurrent signOut advances epoch to 2.
      await container.read(accountEpochProvider.notifier).signOut();
      expect(container.read(accountEpochProvider).epoch, 2);

      writeGate.complete();
      await signInFuture;

      expect(container.read(accountEpochProvider).epoch, 2);
      expect(container.read(accountEpochProvider).accountId, isNull);
      expect(container.read(accountEpochProvider).isAuthenticated, isFalse);
    });
  });

  group('F08 Idempotent write / in-flight mutation mutex', () {
    test('deduplicates concurrent double-tap submits with same idempotencyKey',
        () async {
      final memoryStore = InMemorySecureTokenStore();
      final responseGate = Completer<void>();
      final adapter = SyntheticDioAdapter((options) async {
        await responseGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accepted': true,
          'idempotencyKey': options.headers['Idempotency-Key'],
        });
      });
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'))
        ..httpClientAdapter = adapter;

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(memoryStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_alpha',
            bearerToken: 'tok_alpha',
          );

      final client = container.read(epochHttpClientProvider);
      final first = client.postIdempotent(
        '/forms/submit',
        idempotencyKey: 'idem_form_01',
        body: <String, dynamic>{'answer': 'Flutter'},
      );
      final second = client.postIdempotent(
        '/forms/submit',
        idempotencyKey: 'idem_form_01',
        body: <String, dynamic>{'answer': 'Flutter'},
      );

      expect(client.inFlightCount, 1);
      responseGate.complete();

      final results = await Future.wait(<Future<EpochGuardedResult<Map<String, dynamic>>>>[
        first,
        second,
      ]);

      expect(adapter.requestCount, 1);
      expect(results[0].isStale, isFalse);
      expect(results[1].isStale, isFalse);
      expect(results[0].data?['idempotencyKey'], 'idem_form_01');
      expect(client.inFlightCount, 0);
    });
  });
}

class _DelayedSecureTokenStore implements SecureTokenStore {
  AuthSessionData? _session;
  Completer<void>? clearGate;
  Completer<void>? writeGate;

  @override
  Future<AuthSessionData?> readSession() async => _session;

  @override
  Future<void> writeSession(AuthSessionData session) async {
    if (writeGate != null) {
      await writeGate!.future;
    }
    _session = session;
  }

  @override
  Future<void> clearAll() async {
    if (clearGate != null) {
      await clearGate!.future;
    }
    _session = null;
  }
}
