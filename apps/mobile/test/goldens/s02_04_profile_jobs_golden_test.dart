import 'dart:convert';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

Map<String, dynamic> _loadFixtures() {
  for (final p in <String>[
    '../../tests/fixtures/mobile/contracts_fixtures.json',
    'tests/fixtures/mobile/contracts_fixtures.json',
  ]) {
    final file = File(p);
    if (file.existsSync()) {
      return jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    }
  }
  throw StateError('Unable to locate contracts_fixtures.json');
}

Future<void> _loadBeVietnamProFonts() async {
  TestWidgetsFlutterBinding.ensureInitialized();
  final loader = FontLoader('BeVietnamPro');
  for (final asset in const <String>[
    'assets/fonts/BeVietnamPro-Regular.ttf',
    'assets/fonts/BeVietnamPro-Medium.ttf',
    'assets/fonts/BeVietnamPro-SemiBold.ttf',
    'assets/fonts/BeVietnamPro-Bold.ttf',
  ]) {
    loader.addFont(rootBundle.load(asset));
  }
  await loader.load();
}

String _goldenPlatformSuffix() {
  if (Platform.isLinux) return 'linux';
  if (Platform.isWindows) return 'windows';
  return Platform.operatingSystem;
}

class _NoOpPermissionBridge implements AndroidPermissionBridge {
  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async =>
      NotificationPermissionStatus.denied;

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async =>
      NotificationPermissionStatus.denied;
}

Dio _createGoldenDio() {
  final fixtures = _loadFixtures();
  final profile = Map<String, dynamic>.from(
    fixtures['careerProfileSample'] as Map<String, dynamic>,
  );
  final jobsList = Map<String, dynamic>.from(
    fixtures['jobsListSample'] as Map<String, dynamic>,
  );

  final adapter = SyntheticDioAdapter((options) async {
    if (options.method == 'GET' && options.path == '/profile') {
      return SyntheticDioAdapter.jsonBody(profile);
    }
    if (options.method == 'GET' && options.path == '/jobs') {
      return SyntheticDioAdapter.jsonBody(jobsList);
    }
    return SyntheticDioAdapter.jsonBody(<String, dynamic>{});
  });

  return Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
    ..httpClientAdapter = adapter;
}

class _PreAuthenticatedAccountEpochNotifier extends AccountEpochNotifier {
  @override
  AccountEpochState build() => const AccountEpochState(
        epoch: 1,
        accountId: 'acct_alpha',
        bearerToken: 'tok_golden_synthetic',
      );
}

Future<void> _pumpGoldenSurface(
  WidgetTester tester, {
  required String initialLocation,
  required ThemeMode themeMode,
}) async {
  tester.view.physicalSize = const Size(393, 852);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);

  final tokenStore = InMemorySecureTokenStore();

  final router = createAppRouter(
    initialLocation: initialLocation,
    useLiveProfileAndJobs: true,
  );
  await tester.pumpWidget(
    ProviderScope(
      overrides: <Override>[
        dioProvider.overrideWithValue(_createGoldenDio()),
        secureTokenStoreProvider.overrideWithValue(tokenStore),
        taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        androidPermissionBridgeProvider.overrideWithValue(
          _NoOpPermissionBridge(),
        ),
        accountEpochProvider.overrideWith(
          _PreAuthenticatedAccountEpochNotifier.new,
        ),
      ],
      child: AzyncApp(
        routerOverride: router,
        themeMode: themeMode,
      ),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  setUpAll(_loadBeVietnamProFonts);

  testWidgets('LS-P01 Profile Hub light theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/profile',
      themeMode: ThemeMode.light,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile(
        'p01_profile_hub_light_${_goldenPlatformSuffix()}.png',
      ),
    );
  });

  testWidgets('LS-P01 Profile Hub dark theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/profile',
      themeMode: ThemeMode.dark,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile(
        'p01_profile_hub_dark_${_goldenPlatformSuffix()}.png',
      ),
    );
  });

  testWidgets('LS-J01 Jobs Feed light theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/jobs',
      themeMode: ThemeMode.light,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile(
        'j01_jobs_feed_light_${_goldenPlatformSuffix()}.png',
      ),
    );
  });

  testWidgets('LS-J01 Jobs Feed dark theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/jobs',
      themeMode: ThemeMode.dark,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile(
        'j01_jobs_feed_dark_${_goldenPlatformSuffix()}.png',
      ),
    );
  });
}
