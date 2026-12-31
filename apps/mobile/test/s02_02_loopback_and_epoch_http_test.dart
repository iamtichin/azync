import 'dart:async';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

String _resolveRepoPath(String relativeFromRepoRoot) {
  for (final prefix in <String>['../../', '']) {
    final file = File('$prefix$relativeFromRepoRoot');
    if (file.existsSync()) {
      return file.path;
    }
  }
  return '../../$relativeFromRepoRoot';
}

void main() {
  group('S02-02 Android debug loopback network security config', () {
    test('debug network_security_config permits cleartext only for 127.0.0.1 and localhost', () {
      final configPath = _resolveRepoPath(
        'apps/mobile/android/app/src/debug/res/xml/network_security_config.xml',
      );
      final configFile = File(configPath);
      expect(configFile.existsSync(), isTrue, reason: 'Missing $configPath');

      final xml = configFile.readAsStringSync();
      expect(
        xml,
        contains('base-config cleartextTrafficPermitted="false"'),
      );
      expect(
        xml,
        contains('domain-config cleartextTrafficPermitted="true"'),
      );
      expect(xml, contains('>127.0.0.1</domain>'));
      expect(xml, contains('>localhost</domain>'));
      expect(xml, isNot(contains('includeSubdomains="true"')));
    });

    test('debug AndroidManifest wires networkSecurityConfig while main manifest stays strict', () {
      final debugManifest = File(
        _resolveRepoPath('apps/mobile/android/app/src/debug/AndroidManifest.xml'),
      );
      expect(debugManifest.existsSync(), isTrue);
      final debugXml = debugManifest.readAsStringSync();
      expect(
        debugXml,
        contains('android:networkSecurityConfig="@xml/network_security_config"'),
      );

      final mainManifest = File(
        _resolveRepoPath('apps/mobile/android/app/src/main/AndroidManifest.xml'),
      );
      expect(mainManifest.existsSync(), isTrue);
      final mainXml = mainManifest.readAsStringSync();
      expect(mainXml, isNot(contains('usesCleartextTraffic="true"')));
      expect(mainXml, isNot(contains('networkSecurityConfig')));
    });
  });

  group('S02-02 EpochHttpClient defaults, timeout override & PUT/DELETE idempotency', () {
    test('dioProvider uses kDefaultApiBaseUrl and 30s receiveTimeout', () {
      final container = ProviderContainer();
      addTearDown(container.dispose);

      expect(kDefaultApiBaseUrl, 'http://127.0.0.1:3000');
      final dio = container.read(dioProvider);
      expect(dio.options.baseUrl, kDefaultApiBaseUrl);
      expect(dio.options.receiveTimeout, const Duration(seconds: 30));
    });

    test('getFenced and mutations accept optional per-request receiveTimeout override', () async {
      final memoryStore = InMemorySecureTokenStore();
      final recordedTimeouts = <Duration?>[];
      final dio = Dio(
        BaseOptions(
          baseUrl: kDefaultApiBaseUrl,
          receiveTimeout: const Duration(seconds: 30),
        ),
      );
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        recordedTimeouts.add(options.receiveTimeout);
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'ok': true});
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
      final getRes = await client.getFenced<Map<String, dynamic>>(
        '/jobs',
        decode: (json) => json,
        receiveTimeout: const Duration(seconds: 60),
      );
      final putRes = await client.putIdempotent(
        '/saved-jobs/job_1',
        idempotencyKey: 'save_job_1',
        receiveTimeout: const Duration(seconds: 45),
      );

      expect(getRes.isStale, isFalse);
      expect(putRes.isStale, isFalse);
      expect(
        recordedTimeouts,
        <Duration?>[
          const Duration(seconds: 60),
          const Duration(seconds: 45),
        ],
      );
    });

    test('putIdempotent deduplicates concurrent double-taps, sends Bearer & Idempotency-Key, and fences stale epoch', () async {
      final memoryStore = InMemorySecureTokenStore();
      final gate = Completer<void>();
      final capturedHeaders = <Map<String, dynamic>>[];
      final capturedMethods = <String>[];
      var adapterCalls = 0;

      final dio = Dio(BaseOptions(baseUrl: kDefaultApiBaseUrl));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        adapterCalls += 1;
        capturedMethods.add(options.method);
        capturedHeaders.add(Map<String, dynamic>.from(options.headers));
        await gate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'jobId': 'job_1',
          'isSaved': true,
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
            bearerToken: 'tok_alpha_put',
          );

      final client = container.read(epochHttpClientProvider);
      final f1 = client.putIdempotent(
        '/saved-jobs/job_1',
        idempotencyKey: 'idem_put_1',
        body: const <String, dynamic>{'source': 'feed'},
      );
      final f2 = client.putIdempotent(
        '/saved-jobs/job_1',
        idempotencyKey: 'idem_put_1',
        body: const <String, dynamic>{'source': 'feed'},
      );

      expect(client.inFlightCount, 1);
      gate.complete();

      final results = await Future.wait(<Future<EpochGuardedResult<Map<String, dynamic>>>>[f1, f2]);
      expect(adapterCalls, 1);
      expect(capturedMethods, <String>['PUT']);
      expect(capturedHeaders.single['Authorization'], 'Bearer tok_alpha_put');
      expect(capturedHeaders.single['Idempotency-Key'], 'idem_put_1');
      expect(results[0].isStale, isFalse);
      expect(results[0].data?['isSaved'], isTrue);
      expect(results[1].data?['isSaved'], isTrue);
      expect(client.inFlightCount, 0);

      // Now verify stale-epoch discard on PUT
      final staleGate = Completer<void>();
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        await staleGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'isSaved': true});
      });
      final staleFuture = client.putIdempotent(
        '/saved-jobs/job_2',
        idempotencyKey: 'idem_put_2',
      );
      await container.read(accountEpochProvider.notifier).signOut();
      staleGate.complete();
      final staleResult = await staleFuture;
      expect(staleResult.isStale, isTrue);
      expect(staleResult.data, isNull);
    });

    test('deleteIdempotent deduplicates concurrent double-taps, sends Bearer & Idempotency-Key, and fences stale epoch', () async {
      final memoryStore = InMemorySecureTokenStore();
      final gate = Completer<void>();
      final capturedHeaders = <Map<String, dynamic>>[];
      final capturedMethods = <String>[];
      var adapterCalls = 0;

      final dio = Dio(BaseOptions(baseUrl: kDefaultApiBaseUrl));
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        adapterCalls += 1;
        capturedMethods.add(options.method);
        capturedHeaders.add(Map<String, dynamic>.from(options.headers));
        await gate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'jobId': 'job_1',
          'isSaved': false,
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
            bearerToken: 'tok_alpha_del',
          );

      final client = container.read(epochHttpClientProvider);
      final f1 = client.deleteIdempotent(
        '/saved-jobs/job_1',
        idempotencyKey: 'idem_del_1',
      );
      final f2 = client.deleteIdempotent(
        '/saved-jobs/job_1',
        idempotencyKey: 'idem_del_1',
      );

      expect(client.inFlightCount, 1);
      gate.complete();

      final results = await Future.wait(<Future<EpochGuardedResult<Map<String, dynamic>>>>[f1, f2]);
      expect(adapterCalls, 1);
      expect(capturedMethods, <String>['DELETE']);
      expect(capturedHeaders.single['Authorization'], 'Bearer tok_alpha_del');
      expect(capturedHeaders.single['Idempotency-Key'], 'idem_del_1');
      expect(results[0].isStale, isFalse);
      expect(results[0].data?['isSaved'], isFalse);
      expect(client.inFlightCount, 0);

      // Verify stale-epoch discard on DELETE after account switch
      final staleGate = Completer<void>();
      dio.httpClientAdapter = SyntheticDioAdapter((options) async {
        await staleGate.future;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'isSaved': false});
      });
      final staleFuture = client.deleteIdempotent(
        '/saved-jobs/job_2',
        idempotencyKey: 'idem_del_2',
      );
      await container.read(accountEpochProvider.notifier).switchAccount(
            accountId: 'acc_beta',
            bearerToken: 'tok_beta',
          );
      staleGate.complete();
      final staleResult = await staleFuture;
      expect(staleResult.isStale, isTrue);
      expect(staleResult.data, isNull);
    });
  });
}
