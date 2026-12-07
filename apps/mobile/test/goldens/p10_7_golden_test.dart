import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

/// Golden reference tests (`P10.7`).
/// Reference host environment: Windows 11 x64, Flutter 3.47.7, surface 390x844.
/// Generate/verify baselines with:
/// `flutter test --update-goldens test/goldens/p10_7_golden_test.dart`
void main() {
  testWidgets('Today shell light theme matches golden', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final router = createAppRouter(initialLocation: '/today');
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
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('today_shell_light.png'),
    );
  });

  testWidgets('Today shell dark theme matches golden', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final router = createAppRouter(initialLocation: '/today');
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
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('today_shell_dark.png'),
    );
  });
}
