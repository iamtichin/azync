import 'dart:math' as math;

import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/brand/azync_brand_mark.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/theme/theme_mode_controller.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/shell/azync_shell_scaffold.dart';

double _linearChannel(int channel) {
  final c = channel / 255.0;
  return c <= 0.03928 ? c / 12.92 : math.pow((c + 0.055) / 1.055, 2.4).toDouble();
}

double _contrastRatio(Color fg, Color bg) {
  final l1 = 0.2126 * _linearChannel((fg.r * 255).round()) +
      0.7152 * _linearChannel((fg.g * 255).round()) +
      0.0722 * _linearChannel((fg.b * 255).round());
  final l2 = 0.2126 * _linearChannel((bg.r * 255).round()) +
      0.7152 * _linearChannel((bg.g * 255).round()) +
      0.0722 * _linearChannel((bg.b * 255).round());
  final bright = math.max(l1, l2);
  final dark = math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

void main() {
  group('S01-02 Modern Intelligence 3-layer tokens & ThemeData', () {
    test('Light theme uses #FFFFFF base, #292A2E CTA, 0 elevation, 16dp card radius, BeVietnamPro', () {
      final theme = AzyncTheme.light();
      expect(theme.scaffoldBackgroundColor, AzyncPrimitiveTokens.pureWhite);
      expect(theme.cardTheme.elevation, 0);
      expect(theme.cardTheme.color, AzyncPrimitiveTokens.surfaceLightTonal);
      final cardShape = theme.cardTheme.shape! as RoundedRectangleBorder;
      expect(
        cardShape.borderRadius,
        BorderRadius.circular(AzyncComponentTokens.cardRadius),
      );
      expect(theme.textTheme.bodyMedium?.fontFamily, 'BeVietnamPro');

      final semantic = theme.extension<AzyncSemanticColors>()!;
      expect(semantic.backgroundBase, const Color(0xFFFFFFFF));
      expect(semantic.surfaceCard, const Color(0xFFFAFAFA));
      expect(semantic.borderHairline, const Color(0xFFDEDFE2));
      expect(semantic.ctaPrimaryBackground, const Color(0xFF292A2E));
      expect(semantic.brandAccent, const Color(0xFF6F2FE2));
    });

    test('Dark theme uses #000000 AMOLED base, #14151C card, #2D2D3B border, #B065FB accent, 0 elevation', () {
      final theme = AzyncTheme.dark();
      expect(theme.scaffoldBackgroundColor, AzyncPrimitiveTokens.amoledBlack);
      expect(theme.cardTheme.elevation, 0);
      expect(theme.cardTheme.color, AzyncPrimitiveTokens.darkCard);
      expect(theme.textTheme.bodyMedium?.fontFamily, 'BeVietnamPro');

      final semantic = theme.extension<AzyncSemanticColors>()!;
      expect(semantic.backgroundBase, const Color(0xFF000000));
      expect(semantic.surfaceCard, const Color(0xFF14151C));
      expect(semantic.borderHairline, const Color(0xFF2D2D3B));
      expect(semantic.brandAccent, const Color(0xFFB065FB));
    });

    test('ThemeModeController persists ThemeMode under azync.ui.theme_mode', () async {
      FlutterSecureStorage.setMockInitialValues(<String, String>{});
      final container = ProviderContainer();
      addTearDown(container.dispose);

      expect(container.read(themeModeControllerProvider), ThemeMode.system);
      await container
          .read(themeModeControllerProvider.notifier)
          .setThemeMode(ThemeMode.dark);
      expect(container.read(themeModeControllerProvider), ThemeMode.dark);
      final persisted = await container
          .read(themePreferenceStorageProvider)
          .read(key: ThemeModeController.storageKey);
      expect(persisted, 'dark');
    });

    test('minTouchTargetFor and cupertinoOverrideTheme support Android and iOS', () {
      expect(
        AzyncComponentTokens.minTouchTargetFor(TargetPlatform.android),
        48,
      );
      expect(
        AzyncComponentTokens.minTouchTargetFor(TargetPlatform.iOS),
        44,
      );

      final light = AzyncTheme.light();
      expect(light.cupertinoOverrideTheme?.primaryColor, const Color(0xFF6F2FE2));
      expect(
        light.cupertinoOverrideTheme?.scaffoldBackgroundColor,
        const Color(0xFFFFFFFF),
      );

      final dark = AzyncTheme.dark(platform: TargetPlatform.iOS);
      expect(dark.cupertinoOverrideTheme?.primaryColor, const Color(0xFFB065FB));
      expect(
        dark.cupertinoOverrideTheme?.scaffoldBackgroundColor,
        const Color(0xFF000000),
      );
      expect(
        dark.filledButtonTheme.style?.minimumSize?.resolve(<WidgetState>{}),
        const Size(0, 44),
      );
    });

    test('WCAG contrast >= 4.5:1 body/CTA and >= 3.0:1 accent in Light & AMOLED Dark', () {
      for (final semantic in const <AzyncSemanticColors>[
        AzyncSemanticColors.light,
        AzyncSemanticColors.darkAmoled,
      ]) {
        expect(_contrastRatio(semantic.textPrimary, semantic.backgroundBase),
            greaterThanOrEqualTo(4.5));
        expect(_contrastRatio(semantic.textSecondary, semantic.backgroundBase),
            greaterThanOrEqualTo(4.5));
        expect(_contrastRatio(semantic.textPrimary, semantic.surfaceCard),
            greaterThanOrEqualTo(4.5));
        expect(_contrastRatio(semantic.textSecondary, semantic.surfaceCard),
            greaterThanOrEqualTo(4.5));
        expect(
          _contrastRatio(
            semantic.ctaPrimaryForeground,
            semantic.ctaPrimaryBackground,
          ),
          greaterThanOrEqualTo(4.5),
        );
        expect(_contrastRatio(semantic.brandAccent, semantic.backgroundBase),
            greaterThanOrEqualTo(3.0));
        expect(_contrastRatio(semantic.brandAccent, semantic.surfaceCard),
            greaterThanOrEqualTo(3.0));
      }
    });
  });

  group('S01-02 Android/iOS adaptive controls', () {
    testWidgets('renders Android (>=48dp) and iOS (>=44pt + Cupertino) adaptive controls',
        (tester) async {
      // Android branch
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light().copyWith(platform: TargetPlatform.android),
          home: Scaffold(
            body: Column(
              children: <Widget>[
                AzyncAdaptiveSwitch(
                  key: const Key('adaptive_switch_android'),
                  value: true,
                  onChanged: (_) {},
                ),
                const AzyncAdaptiveSpinner(key: Key('adaptive_spinner_android')),
              ],
            ),
          ),
        ),
      );
      await tester.pump();

      final androidSwitchSize =
          tester.getSize(find.byKey(const Key('adaptive_switch_android')));
      expect(androidSwitchSize.height, greaterThanOrEqualTo(48));
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      expect(find.byType(CupertinoActivityIndicator), findsNothing);

      // iOS branch
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.dark().copyWith(platform: TargetPlatform.iOS),
          home: Scaffold(
            body: Builder(
              builder: (context) => Column(
                children: <Widget>[
                  AzyncAdaptiveSwitch(
                    key: const Key('adaptive_switch_ios'),
                    value: false,
                    onChanged: (_) {},
                  ),
                  const AzyncAdaptiveSpinner(key: Key('adaptive_spinner_ios')),
                  TextButton(
                    key: const Key('open_ios_dialog'),
                    onPressed: () {
                      showAzyncAdaptiveConfirmDialog(
                        context: context,
                        title: 'Xác nhận',
                        message: 'Tiếp tục thao tác?',
                        confirmLabel: 'Đồng ý',
                        cancelLabel: 'Hủy',
                      );
                    },
                    child: const Text('Mở hộp thoại'),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 300));

      final iosSwitchSize =
          tester.getSize(find.byKey(const Key('adaptive_switch_ios')));
      expect(iosSwitchSize.height, greaterThanOrEqualTo(44));
      expect(find.byType(CupertinoActivityIndicator), findsOneWidget);
      expect(find.byType(CircularProgressIndicator), findsNothing);

      await tester.tap(find.byKey(const Key('open_ios_dialog')));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byType(CupertinoAlertDialog), findsOneWidget);
      await tester.tap(find.text('Hủy'));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byType(CupertinoAlertDialog), findsNothing);
    });
  });

  group('S01-02 Option C pure-vector brand widgets & mascot avatar', () {
    testWidgets('brand widgets paint without SVG/network errors and expose Vietnamese semantics',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: <Widget>[
                  AzyncBrandMark(width: 48),
                  AzyncSquircleBadge(size: 56, variant: AzyncBadgeVariant.violet),
                  AzyncSquircleBadge(size: 56, variant: AzyncBadgeVariant.amoled),
                  AzyncHorizontalLockup(compact: false, showTagline: true),
                  AzyncStackedHeroLockup(),
                  AzyncAgentMascotAvatar(size: 48),
                ],
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
      expect(find.byType(AzyncBrandMark), findsWidgets);
      expect(find.byType(AzyncSquircleBadge), findsWidgets);
      expect(find.byType(AzyncHorizontalLockup), findsOneWidget);
      expect(find.byType(AzyncStackedHeroLockup), findsOneWidget);
      expect(find.byType(AzyncAgentMascotAvatar), findsOneWidget);
      expect(find.text('Azync'), findsWidgets);
      expect(find.text('Your career, in sync.'), findsWidgets);
      expect(find.bySemanticsLabel('Biểu tượng Azync'), findsWidgets);
    });
  });

  group('S01-02 5-tab root shell, touch targets, and 320dp x 1.6x responsiveness', () {
    testWidgets('renders Home, Jobs, elevated 54x54 Agent, Workspace, Profile with >=48dp targets',
        (tester) async {
      tester.view.physicalSize = const Size(393, 852);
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
          child: AzyncApp(routerOverride: router),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(AzyncShellScaffold), findsOneWidget);
      expect(find.text(AzyncLocalizations.vi.navHomeLabel), findsOneWidget);
      expect(find.text(AzyncLocalizations.vi.navJobsLabel), findsOneWidget);
      expect(find.text(AzyncLocalizations.vi.navAgentLabel), findsOneWidget);
      expect(find.text(AzyncLocalizations.vi.navWorkspaceLabel), findsOneWidget);
      expect(find.text(AzyncLocalizations.vi.navProfileLabel), findsOneWidget);

      final agentOrbSize = tester.getSize(find.byKey(const Key('nav_agent_orb')));
      expect(agentOrbSize.width, 54);
      expect(agentOrbSize.height, 54);

      for (final key in const <Key>[
        Key('nav_item_home'),
        Key('nav_item_jobs'),
        Key('nav_item_agent'),
        Key('nav_item_workspace'),
        Key('nav_item_profile'),
      ]) {
        final size = tester.getSize(find.byKey(key));
        expect(size.height, greaterThanOrEqualTo(48));
      }

      // Tap top edge of protruding center Agent orb -> navigates to /agent.
      final topCenterOrb =
          tester.getTopLeft(find.byKey(const Key('nav_agent_orb'))) +
              const Offset(27, 6);
      await tester.tapAt(topCenterOrb);
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('agent_screen_root')), findsOneWidget);

      // Tap Workspace tab -> navigates to /workspace.
      await tester.tap(find.byKey(const Key('nav_item_workspace')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('workspace_screen_root')), findsOneWidget);
    });

    testWidgets('respects MediaQuery.disableAnimations by setting nav animation duration to zero',
        (tester) async {
      final router = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: MediaQuery(
            data: const MediaQueryData(disableAnimations: true),
            child: AzyncApp(routerOverride: router),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final animatedOrb = tester.widget<AnimatedContainer>(
        find.byKey(const Key('nav_agent_orb')),
      );
      expect(animatedOrb.duration, Duration.zero);
    });

    testWidgets('renders without overflow at 320dp width and 1.6x text scale in Light and Dark',
        (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      for (final mode in <ThemeMode>[ThemeMode.light, ThemeMode.dark]) {
        for (final route in <String>['/jobs', '/agent', '/workspace', '/profile']) {
          final router = createAppRouter(initialLocation: route);
          await tester.pumpWidget(
            ProviderScope(
              overrides: <Override>[
                secureTokenStoreProvider.overrideWithValue(
                  InMemorySecureTokenStore(),
                ),
              ],
              child: MediaQuery(
                data: const MediaQueryData(textScaler: TextScaler.linear(1.6)),
                child: AzyncApp(
                  routerOverride: router,
                  themeMode: mode,
                ),
              ),
            ),
          );
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
        }
      }
    });
  });
}
