import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/forms/form_registry.dart';
import 'package:mobile/features/shell/azync_shell_scaffold.dart';

double _linearChannel(int channel) {
  final c = channel / 255.0;
  return c <= 0.03928
      ? c / 12.92
      : math.pow((c + 0.055) / 1.055, 2.4).toDouble();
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
  group('S01-05 Page 14 Typography, Semantic & Component Tokens', () {
    test('locks Page 14 typography scale on AzyncTheme', () {
      for (final theme in <ThemeData>[AzyncTheme.light(), AzyncTheme.dark()]) {
        final tt = theme.textTheme;
        expect(tt.displayLarge?.fontSize, 32);
        expect(tt.displayLarge?.height, closeTo(40 / 32, 0.001));
        expect(tt.displayLarge?.fontWeight, FontWeight.w600);

        expect(tt.headlineLarge?.fontSize, 28);
        expect(tt.headlineLarge?.height, closeTo(36 / 28, 0.001));
        expect(tt.headlineLarge?.fontWeight, FontWeight.w600);

        expect(tt.headlineMedium?.fontSize, 24);
        expect(tt.headlineMedium?.height, closeTo(32 / 24, 0.001));
        expect(tt.headlineMedium?.fontWeight, FontWeight.w600);

        expect(tt.headlineSmall?.fontSize, 20);
        expect(tt.headlineSmall?.height, closeTo(28 / 20, 0.001));
        expect(tt.headlineSmall?.fontWeight, FontWeight.w600);

        expect(tt.titleMedium?.fontSize, 18);
        expect(tt.titleMedium?.height, closeTo(26 / 18, 0.001));
        expect(tt.titleMedium?.fontWeight, FontWeight.w600);

        expect(tt.bodyMedium?.fontSize, 15);
        expect(tt.bodyMedium?.height, closeTo(22 / 15, 0.001));
        expect(tt.bodyMedium?.fontWeight, FontWeight.w400);

        expect(tt.bodySmall?.fontSize, 14);
        expect(tt.bodySmall?.height, closeTo(20 / 14, 0.001));
        expect(tt.bodySmall?.fontWeight, FontWeight.w400);

        expect(tt.labelLarge?.fontSize, 14);
        expect(tt.labelLarge?.height, closeTo(20 / 14, 0.001));
        expect(tt.labelLarge?.fontWeight, FontWeight.w500);

        expect(tt.labelSmall?.fontSize, 12);
        expect(tt.labelSmall?.height, closeTo(18 / 12, 0.001));
        expect(tt.labelSmall?.fontWeight, FontWeight.w400);
      }
    });

    test('provides complete semantic tokens and >=3:1 borderControl contrast', () {
      for (final semantic in const <AzyncSemanticColors>[
        AzyncSemanticColors.light,
        AzyncSemanticColors.darkAmoled,
      ]) {
        expect(
          _contrastRatio(semantic.borderControl, semantic.surfaceElevated),
          greaterThanOrEqualTo(3.0),
        );
        expect(
          _contrastRatio(semantic.textMuted, semantic.surfaceSubtle),
          greaterThanOrEqualTo(4.5),
        );
        expect(
          _contrastRatio(semantic.brandOnContainer, semantic.brandContainer),
          greaterThanOrEqualTo(4.5),
        );
        expect(
          _contrastRatio(semantic.statusWarning, semantic.statusWarningContainer),
          greaterThanOrEqualTo(4.5),
        );
        expect(
          _contrastRatio(semantic.statusInfo, semantic.statusInfoContainer),
          greaterThanOrEqualTo(4.5),
        );
        expect(
          _contrastRatio(semantic.statusSuccess, semantic.statusSuccessContainer),
          greaterThanOrEqualTo(4.5),
        );
        expect(
          _contrastRatio(semantic.statusError, semantic.statusErrorContainer),
          greaterThanOrEqualTo(4.5),
        );
        expect(semantic.navGlassFill.a, closeTo(0.88, 0.02));
      }

      expect(AzyncPrimitiveTokens.space0, 0);
      expect(AzyncPrimitiveTokens.space40, 40);
      expect(AzyncPrimitiveTokens.space48, 48);
      expect(AzyncPrimitiveTokens.space64, 64);

      expect(AzyncComponentTokens.inputRadius, 16);
      expect(AzyncComponentTokens.inputMinHeight, 56);
      expect(AzyncComponentTokens.agentCenterFabSize, 64);
      expect(AzyncComponentTokens.navGlassBlur, 16);
      expect(AzyncComponentTokens.motionFast, const Duration(milliseconds: 150));
      expect(AzyncComponentTokens.motionNormal, const Duration(milliseconds: 200));
      expect(AzyncComponentTokens.motionStandard, const Duration(milliseconds: 200));
      expect(AzyncComponentTokens.motionSlow, const Duration(milliseconds: 350));
      expect(AzyncComponentTokens.horizontalMarginForWidth(320), 16);
      expect(AzyncComponentTokens.horizontalMarginForWidth(360), 20);
      expect(AzyncComponentTokens.horizontalMarginForWidth(400), 24);
      expect(AzyncComponentTokens.horizontalMarginForWidth(600), 32);
    });
  });

  group('S01-05 Adaptive Shell: 64dp Orb, Frosted Glass & A11Y-08 Fallback', () {
    testWidgets('renders 64x64 brandAccent center orb in Light and Dark',
        (tester) async {
      for (final entry in <ThemeMode, Color>{
        ThemeMode.light: AzyncSemanticColors.light.brandAccent,
        ThemeMode.dark: AzyncSemanticColors.darkAmoled.brandAccent,
      }.entries) {
        final router = createAppRouter(initialLocation: '/home');
        await tester.pumpWidget(
          ProviderScope(
            overrides: <Override>[
              secureTokenStoreProvider.overrideWithValue(
                InMemorySecureTokenStore(),
              ),
            ],
            child: AzyncApp(routerOverride: router, themeMode: entry.key),
          ),
        );
        await tester.pumpAndSettle();

        final orbFinder = find.byKey(const Key('nav_agent_orb'));
        expect(orbFinder, findsOneWidget);
        final orbSize = tester.getSize(orbFinder);
        expect(orbSize.width, 64);
        expect(orbSize.height, 64);

        final container = tester.widget<AnimatedContainer>(orbFinder);
        final decoration = container.decoration! as BoxDecoration;
        expect(decoration.color, entry.value);
      }
    });

    testWidgets(
        'renders BackdropFilter by default and falls back to opaque surfaceElevated on highContrast, accessibleNavigation, or disableAnimations',
        (tester) async {
      final routerDefault = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: AzyncApp(routerOverride: routerDefault),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.byType(BackdropFilter), findsOneWidget);

      for (final mqData in const <MediaQueryData>[
        MediaQueryData(highContrast: true),
        MediaQueryData(accessibleNavigation: true),
        MediaQueryData(disableAnimations: true),
      ]) {
        final routerFallback = createAppRouter(initialLocation: '/home');
        await tester.pumpWidget(
          ProviderScope(
            overrides: <Override>[
              secureTokenStoreProvider.overrideWithValue(
                InMemorySecureTokenStore(),
              ),
            ],
            child: MediaQuery(
              data: mqData,
              child: AzyncApp(routerOverride: routerFallback),
            ),
          ),
        );
        await tester.pumpAndSettle();

        expect(find.byType(BackdropFilter), findsNothing);
        final pill = tester.widget<Container>(
          find.byKey(const Key('nav_pill_surface')),
        );
        final deco = pill.decoration! as BoxDecoration;
        expect(deco.color, AzyncSemanticColors.light.surfaceElevated);
      }
    });

    testWidgets('hides bottom navigation bar when soft keyboard is open',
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
            data: const MediaQueryData(
              viewInsets: EdgeInsets.only(bottom: 300),
            ),
            child: AzyncApp(routerOverride: router),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(AzyncShellScaffold), findsOneWidget);
      expect(find.byKey(const Key('nav_agent_orb')), findsNothing);
      expect(find.byKey(const Key('nav_item_home')), findsNothing);
    });

    testWidgets(
        'uses brandContainer capsule without InkWell on iOS vs Material indicator + InkWell on Android',
        (tester) async {
      // iOS
      final iosRouter = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: MaterialApp.router(
            theme: AzyncTheme.light(platform: TargetPlatform.iOS),
            routerConfig: iosRouter,
            localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
              AzyncLocalizations.delegate,
              GlobalMaterialLocalizations.delegate,
              GlobalWidgetsLocalizations.delegate,
              GlobalCupertinoLocalizations.delegate,
            ],
            supportedLocales: const <Locale>[Locale('vi'), Locale('en')],
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(
        find.descendant(
          of: find.byKey(const Key('nav_item_home')),
          matching: find.byType(InkWell),
        ),
        findsNothing,
      );
      final iosIndicator = tester.widget<AnimatedContainer>(
        find.byKey(const Key('nav_item_home_indicator')),
      );
      final iosDeco = iosIndicator.decoration! as BoxDecoration;
      expect(iosDeco.color, AzyncSemanticColors.light.brandContainer);

      // Android
      final androidRouter = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: MaterialApp.router(
            theme: AzyncTheme.light(platform: TargetPlatform.android),
            routerConfig: androidRouter,
            localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
              AzyncLocalizations.delegate,
              GlobalMaterialLocalizations.delegate,
              GlobalWidgetsLocalizations.delegate,
              GlobalCupertinoLocalizations.delegate,
            ],
            supportedLocales: const <Locale>[Locale('vi'), Locale('en')],
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(
        find.descendant(
          of: find.byKey(const Key('nav_item_home')),
          matching: find.byType(InkWell),
        ),
        findsOneWidget,
      );
      final androidIndicator = tester.widget<AnimatedContainer>(
        find.byKey(const Key('nav_item_home_indicator')),
      );
      final androidDeco = androidIndicator.decoration! as BoxDecoration;
      expect(androidDeco.color, AzyncSemanticColors.light.navActiveBackground);
    });
  });

  group('S01-05 External Labels (AzyncLabeledField), Adaptive Controls & 320dp x 1.6x', () {
    testWidgets('AdaptiveFormView renders external persistent labels (labelText == null)',
        (tester) async {
      const schema = AdaptiveFormSchema(
        formId: 's01_05_form',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Thông tin mục tiêu',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'role',
            type: AdaptiveFormFieldType.text,
            label: 'Vị trí mong muốn',
            required: true,
          ),
          AdaptiveFormField(
            fieldId: 'level',
            type: AdaptiveFormFieldType.select,
            label: 'Cấp bậc',
            options: <String>['Intern', 'Fresher'],
            required: true,
          ),
        ],
      );

      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const Scaffold(
            body: SingleChildScrollView(
              padding: EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: 1,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(AzyncLabeledField), findsNWidgets(2));
      expect(find.text('Vị trí mong muốn'), findsOneWidget);
      expect(find.text('Cấp bậc'), findsOneWidget);

      final inputField = tester.widget<TextField>(
        find.descendant(
          of: find.byKey(const Key('form_input_role')),
          matching: find.byType(TextField),
        ),
      );
      expect(inputField.decoration?.labelText, isNull);
    });

    testWidgets('320dp width x 1.6x text scale produces zero overflow on shell + form',
        (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      final router = createAppRouter(initialLocation: '/jobs');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: MediaQuery(
            data: const MediaQueryData(textScaler: TextScaler.linear(1.6)),
            child: AzyncApp(routerOverride: router),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);

      const schema = AdaptiveFormSchema(
        formId: 's01_05_320_form',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Thông tin mục tiêu',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'role',
            type: AdaptiveFormFieldType.text,
            label: 'Vị trí mong muốn',
            required: true,
          ),
          AdaptiveFormField(
            fieldId: 'level',
            type: AdaptiveFormFieldType.select,
            label: 'Cấp bậc',
            options: <String>['Intern', 'Fresher'],
            required: true,
          ),
        ],
      );

      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const MediaQuery(
            data: MediaQueryData(textScaler: TextScaler.linear(1.6)),
            child: Scaffold(
              body: SingleChildScrollView(
                padding: EdgeInsets.all(16),
                child: AdaptiveFormView(
                  schema: schema,
                  serverLatestRevision: 1,
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
    });

    testWidgets(
        'AzyncAdaptiveAppBar and showAzyncAdaptiveBottomSheet adapt for iOS and Android',
        (tester) async {
      // iOS branch
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.iOS),
          home: Scaffold(
            appBar: const AzyncAdaptiveAppBar(title: Text('Tài khoản')),
            body: Builder(
              builder: (context) => TextButton(
                key: const Key('open_ios_sheet'),
                onPressed: () {
                  showAzyncAdaptiveBottomSheet<void>(
                    context: context,
                    builder: (_) => const Padding(
                      padding: EdgeInsets.all(16),
                      child: Text('Nội dung sheet iOS'),
                    ),
                  );
                },
                child: const Text('Mở sheet'),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final iosAppBar = tester.widget<AppBar>(find.byType(AppBar));
      expect(iosAppBar.centerTitle, isTrue);
      expect(iosAppBar.elevation, 0);

      await tester.tap(find.byKey(const Key('open_ios_sheet')));
      await tester.pumpAndSettle();
      expect(find.text('Nội dung sheet iOS'), findsOneWidget);
      final iosSheetMaterial = tester.widget<Material>(
        find.ancestor(
          of: find.text('Nội dung sheet iOS'),
          matching: find.byType(Material),
        ).first,
      );
      expect(iosSheetMaterial.color, AzyncSemanticColors.light.surfaceElevated);
      expect(iosSheetMaterial.elevation, 0);

      Navigator.of(tester.element(find.text('Nội dung sheet iOS'))).pop();
      await tester.pumpAndSettle();

      // Android branch
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.dark(platform: TargetPlatform.android),
          home: Scaffold(
            appBar: const AzyncAdaptiveAppBar(title: Text('Tài khoản')),
            body: Builder(
              builder: (context) => TextButton(
                key: const Key('open_android_sheet'),
                onPressed: () {
                  showAzyncAdaptiveBottomSheet<void>(
                    context: context,
                    builder: (_) => const Padding(
                      padding: EdgeInsets.all(16),
                      child: Text('Nội dung sheet Android'),
                    ),
                  );
                },
                child: const Text('Mở sheet'),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final androidAppBar = tester.widget<AppBar>(find.byType(AppBar));
      expect(androidAppBar.centerTitle, isFalse);
      expect(androidAppBar.elevation, 0);

      await tester.tap(find.byKey(const Key('open_android_sheet')));
      await tester.pumpAndSettle();
      expect(find.text('Nội dung sheet Android'), findsOneWidget);
      final bottomSheet = tester.widget<BottomSheet>(find.byType(BottomSheet));
      expect(
        bottomSheet.backgroundColor,
        AzyncSemanticColors.darkAmoled.surfaceElevated,
      );
      expect(bottomSheet.elevation, 0);
    });
  });
}
