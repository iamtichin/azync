import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

/// Golden reference tests (`P10.7`).
/// Reviewed OS reference baselines (owner-approved 2026-12-07T08:34+07:00):
/// - Windows 11 x64 (`today_shell_{light,dark}_windows.png`)
/// - Linux AMD64 CI `ubuntu-latest` (`today_shell_{light,dark}_linux.png`)
/// Surface: 390x844 @ 1.0x, Flutter 3.47.7.
String _goldenPlatformSuffix() {
  if (Platform.isLinux) return 'linux';
  if (Platform.isWindows) return 'windows';
  return Platform.operatingSystem;
}
void main() {
  testWidgets('Today shell light theme matches golden', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final router = createAppRouter(initialLocation: '/home');
    await tester.pumpWidget(
      ProviderScope(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(
            InMemorySecureTokenStore(),
          ),
        ],
        child: AzyncApp(
          routerOverride: router,
          themeMode: ThemeMode.light,
        ),
      ),
    );
    await tester.runAsync(() async {
      final element = tester.element(find.byType(AzyncApp));
      await precacheImage(
        const AssetImage('assets/brand/agent_robot_mascot.png'),
        element,
      );
    });
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('today_shell_light_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('Today shell dark theme matches golden', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final router = createAppRouter(initialLocation: '/home');
    await tester.pumpWidget(
      ProviderScope(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(
            InMemorySecureTokenStore(),
          ),
        ],
        child: AzyncApp(
          routerOverride: router,
          themeMode: ThemeMode.dark,
        ),
      ),
    );
    await tester.runAsync(() async {
      final element = tester.element(find.byType(AzyncApp));
      await precacheImage(
        const AssetImage('assets/brand/agent_robot_mascot.png'),
        element,
      );
    });
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('today_shell_dark_${_goldenPlatformSuffix()}.png'),
    );
  });
}
