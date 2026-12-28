import 'dart:math' as math;

import 'package:flutter/cupertino.dart';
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

  group('S01-05.2 Native & Adaptive Hardening Pass', () {
    testWidgets(
        'AdaptiveFormView boolean/confirm replaces SwitchListTile with bordered AzyncAdaptiveSwitch row (no iOS InkWell)',
        (tester) async {
      const schema = AdaptiveFormSchema(
        formId: 's01_05_2_switch',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Xác nhận',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'ready',
            type: AdaptiveFormFieldType.confirm,
            label: 'Sẵn sàng phỏng vấn',
            required: true,
          ),
        ],
      );

      // iOS
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.iOS),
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

      expect(find.byType(SwitchListTile), findsNothing);
      expect(find.byType(AzyncAdaptiveSwitch), findsOneWidget);
      final iosRow = find.byKey(const Key('form_switch_ready'));
      expect(iosRow, findsOneWidget);
      expect(tester.getSize(iosRow).height, greaterThanOrEqualTo(44));
      expect(
        find.descendant(of: iosRow, matching: find.byType(InkWell)),
        findsNothing,
      );

      // Android
      FormSubmissionOutcome? switchOutcome;
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.android),
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: 1,
                onSubmit: (o) => switchOutcome = o,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(SwitchListTile), findsNothing);
      final androidRow = find.byKey(const Key('form_switch_ready'));
      expect(tester.getSize(androidRow).height, greaterThanOrEqualTo(48));
      expect(
        find.descendant(of: androidRow, matching: find.byType(InkWell)),
        findsOneWidget,
      );

      await tester.tap(androidRow);
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(switchOutcome?.accepted, isTrue);
      expect(switchOutcome?.submission?.answers['ready'], isTrue);

      await tester.tap(androidRow);
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(switchOutcome?.submission?.answers['ready'], isFalse);
    });

    testWidgets(
        'AdaptiveFormView select uses CupertinoPicker on iOS vs DropdownButtonFormField on Android',
        (tester) async {
      FormSubmissionOutcome? iosOutcome;
      const schema = AdaptiveFormSchema(
        formId: 's01_05_2_select',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Cấp bậc',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'level',
            type: AdaptiveFormFieldType.select,
            label: 'Cấp bậc',
            options: <String>['Intern', 'Fresher', 'Junior'],
            required: true,
          ),
        ],
      );

      // iOS
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.iOS),
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: 1,
                onSubmit: (o) => iosOutcome = o,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(DropdownButtonFormField<String>), findsNothing);
      final iosTrigger = find.byKey(const Key('form_select_level'));
      expect(iosTrigger, findsOneWidget);
      await tester.tap(iosTrigger);
      await tester.pumpAndSettle();

      expect(find.byType(CupertinoPicker), findsOneWidget);
      await tester.drag(find.byType(CupertinoPicker), const Offset(0, -40));
      await tester.pumpAndSettle();
      await tester.tap(find.text(AzyncLocalizationsVi.formPickerConfirm));
      await tester.pumpAndSettle();

      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(iosOutcome?.accepted, isTrue);
      expect(
        iosOutcome?.submission?.answers['level'],
        isIn(<String>['Intern', 'Fresher', 'Junior']),
      );

      // Android
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.android),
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

      expect(find.byType(DropdownButtonFormField<String>), findsOneWidget);
      expect(find.byKey(const Key('form_select_level')), findsOneWidget);
    });

    testWidgets(
        'showAzyncAdaptiveOptionPicker renders Material bottom sheet list on Android',
        (tester) async {
      String? picked;
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.android),
          home: Scaffold(
            body: Builder(
              builder: (context) => TextButton(
                key: const Key('open_android_option_picker'),
                onPressed: () async {
                  picked = await showAzyncAdaptiveOptionPicker<String>(
                    context: context,
                    title: 'Chọn cấp bậc',
                    options: const <String>['Intern', 'Fresher', 'Junior'],
                    labelBuilder: (opt) => opt,
                    initialValue: 'Fresher',
                  );
                },
                child: const Text('Mở'),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      await tester.tap(find.byKey(const Key('open_android_option_picker')));
      await tester.pumpAndSettle();

      expect(find.text('Chọn cấp bậc'), findsOneWidget);
      expect(find.byIcon(Icons.check), findsOneWidget);
      await tester.tap(find.text('Junior'));
      await tester.pumpAndSettle();
      expect(picked, 'Junior');
    });

    testWidgets(
        'AdaptiveFormView date & date_range provide >=44pt/48dp calendar picker buttons synced into empty fields on iOS & Android',
        (tester) async {
      final now = DateUtils.dateOnly(DateTime.now());
      final todayIso = '${now.year.toString().padLeft(4, '0')}-'
          '${now.month.toString().padLeft(2, '0')}-'
          '${now.day.toString().padLeft(2, '0')}';
      FormSubmissionOutcome? iosSubmitted;
      FormSubmissionOutcome? androidSubmitted;
      const schema = AdaptiveFormSchema(
        formId: 's01_05_2_dates',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Mốc thời gian',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'grad_date',
            type: AdaptiveFormFieldType.date,
            label: 'Ngày tốt nghiệp',
            required: true,
          ),
          AdaptiveFormField(
            fieldId: 'intern_period',
            type: AdaptiveFormFieldType.dateRange,
            label: 'Thời gian thực tập',
            required: true,
          ),
        ],
      );

      // iOS CupertinoDatePicker into empty date + date_range (start & end)
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.iOS),
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: 1,
                onSubmit: (o) => iosSubmitted = o,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final gradBtn = find.byKey(const Key('form_date_picker_btn_grad_date'));
      final startBtn =
          find.byKey(const Key('form_date_range_start_picker_btn_intern_period'));
      final endBtn =
          find.byKey(const Key('form_date_range_end_picker_btn_intern_period'));
      expect(gradBtn, findsOneWidget);
      expect(startBtn, findsOneWidget);
      expect(endBtn, findsOneWidget);
      expect(tester.getSize(gradBtn).height, greaterThanOrEqualTo(44));
      expect(tester.getSize(gradBtn).width, greaterThanOrEqualTo(44));

      // Invalid calendar date in controller must not crash picker initialization
      await tester.enterText(
        find.byKey(const Key('form_date_grad_date')),
        '2026-02-30',
      );
      await tester.tap(gradBtn);
      await tester.pumpAndSettle();
      expect(find.byType(CupertinoDatePicker), findsOneWidget);
      await tester.tap(find.text(AzyncLocalizationsVi.formPickerConfirm));
      await tester.pumpAndSettle();

      await tester.tap(startBtn);
      await tester.pumpAndSettle();
      await tester.tap(find.text(AzyncLocalizationsVi.formPickerConfirm));
      await tester.pumpAndSettle();

      await tester.tap(endBtn);
      await tester.pumpAndSettle();
      await tester.tap(find.text(AzyncLocalizationsVi.formPickerConfirm));
      await tester.pumpAndSettle();

      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(iosSubmitted?.accepted, isTrue);
      expect(iosSubmitted?.submission?.answers['grad_date'], todayIso);
      expect(
        iosSubmitted?.submission?.answers['intern_period'],
        <String, dynamic>{'start': todayIso, 'end': todayIso},
      );

      // Android Material showDatePicker into empty date + date_range
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.android),
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: 1,
                onSubmit: (o) => androidSubmitted = o,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final androidGradBtn =
          find.byKey(const Key('form_date_picker_btn_grad_date'));
      final androidStartBtn =
          find.byKey(const Key('form_date_range_start_picker_btn_intern_period'));
      final androidEndBtn =
          find.byKey(const Key('form_date_range_end_picker_btn_intern_period'));
      expect(tester.getSize(androidGradBtn).height, greaterThanOrEqualTo(48));
      expect(tester.getSize(androidGradBtn).width, greaterThanOrEqualTo(48));

      await tester.tap(androidGradBtn);
      await tester.pumpAndSettle();
      expect(find.byType(DatePickerDialog), findsOneWidget);
      await tester.tap(find.text('OK'));
      await tester.pumpAndSettle();

      await tester.tap(androidStartBtn);
      await tester.pumpAndSettle();
      await tester.tap(find.text('OK'));
      await tester.pumpAndSettle();

      await tester.tap(androidEndBtn);
      await tester.pumpAndSettle();
      await tester.tap(find.text('OK'));
      await tester.pumpAndSettle();

      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(androidSubmitted?.accepted, isTrue);
      expect(androidSubmitted?.submission?.answers['grad_date'], todayIso);
      expect(
        androidSubmitted?.submission?.answers['intern_period'],
        <String, dynamic>{'start': todayIso, 'end': todayIso},
      );
    });

    testWidgets(
        'AdaptiveFormView resets controllers, answers, and status when schema revision changes',
        (tester) async {
      const schemaV1 = AdaptiveFormSchema(
        formId: 's01_05_2_rev',
        schemaVersion: '1.0',
        revision: 1,
        title: 'Phiên bản 1',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'grad_date',
            type: AdaptiveFormFieldType.date,
            label: 'Ngày tốt nghiệp',
            required: true,
          ),
        ],
      );
      const schemaV2 = AdaptiveFormSchema(
        formId: 's01_05_2_rev',
        schemaVersion: '1.0',
        revision: 2,
        title: 'Phiên bản 2',
        fields: <AdaptiveFormField>[
          AdaptiveFormField(
            fieldId: 'grad_date',
            type: AdaptiveFormFieldType.date,
            label: 'Ngày tốt nghiệp',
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
                schema: schemaV1,
                serverLatestRevision: 1,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const Key('form_date_grad_date')),
        '2026-09-15',
      );
      await tester.tap(find.byKey(const Key('adaptive_form_submit')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('adaptive_form_status')), findsOneWidget);

      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const Scaffold(
            body: SingleChildScrollView(
              padding: EdgeInsets.all(16),
              child: AdaptiveFormView(
                schema: schemaV2,
                serverLatestRevision: 2,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('adaptive_form_status')), findsNothing);
      final field = tester.widget<TextFormField>(
        find.byKey(const Key('form_date_grad_date')),
      );
      expect(field.controller?.text, isEmpty);
    });

    testWidgets(
        'AzyncAdaptiveRefresh uses CupertinoSliverRefreshControl on iOS vs RefreshIndicator on Android',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.iOS),
          home: Scaffold(
            body: AzyncAdaptiveRefresh(
              onRefresh: () async {},
              slivers: const <Widget>[
                SliverToBoxAdapter(child: Text('iOS item')),
              ],
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(
        find.byType(CupertinoSliverRefreshControl, skipOffstage: false),
        findsOneWidget,
      );
      expect(find.byType(RefreshIndicator), findsNothing);

      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(platform: TargetPlatform.android),
          home: Scaffold(
            body: AzyncAdaptiveRefresh(
              onRefresh: () async {},
              slivers: const <Widget>[
                SliverToBoxAdapter(child: Text('Android item')),
              ],
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.byType(RefreshIndicator), findsOneWidget);
      expect(find.byType(CupertinoSliverRefreshControl), findsNothing);
    });

    testWidgets(
        'AzyncSkeletonPulse animates 0.65<->1.0 over 1200ms and stops statically when disableAnimations is true',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const MediaQuery(
            data: MediaQueryData(disableAnimations: false),
            child: Scaffold(
              body: AzyncSkeletonPulse(
                key: Key('skeleton_animated'),
                width: 120,
                height: 20,
              ),
            ),
          ),
        ),
      );
      await tester.pump();
      final opacityStart = tester
          .widget<FadeTransition>(
            find.descendant(
              of: find.byKey(const Key('skeleton_animated')),
              matching: find.byType(FadeTransition),
            ),
          )
          .opacity
          .value;
      await tester.pump(const Duration(milliseconds: 600));
      final opacityMid = tester
          .widget<FadeTransition>(
            find.descendant(
              of: find.byKey(const Key('skeleton_animated')),
              matching: find.byType(FadeTransition),
            ),
          )
          .opacity
          .value;
      expect(opacityStart, inInclusiveRange(0.65, 1.0));
      expect(opacityMid, greaterThan(opacityStart));

      // Reduce Motion static fallback
      await tester.pumpWidget(
        MaterialApp(
          theme: AzyncTheme.light(),
          home: const MediaQuery(
            data: MediaQueryData(disableAnimations: true),
            child: Scaffold(
              body: AzyncSkeletonPulse(
                key: Key('skeleton_static'),
                width: 120,
                height: 20,
              ),
            ),
          ),
        ),
      );
      await tester.pump();
      expect(
        find.descendant(
          of: find.byKey(const Key('skeleton_static')),
          matching: find.byType(FadeTransition),
        ),
        findsNothing,
      );
      expect(
        find.descendant(
          of: find.byKey(const Key('skeleton_static')),
          matching: find.byType(Opacity),
        ),
        findsOneWidget,
      );
    });

    testWidgets(
        '320dp x 2.0x text scale switches bottom nav to nav_pill_scroll_fallback without ellipsis truncation',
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
            data: const MediaQueryData(textScaler: TextScaler.linear(2.0)),
            child: AzyncApp(routerOverride: router),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
      expect(find.byKey(const Key('nav_pill_scroll_fallback')), findsOneWidget);
      for (final key in const <Key>[
        Key('nav_item_home'),
        Key('nav_item_jobs'),
        Key('nav_item_agent'),
        Key('nav_item_workspace'),
        Key('nav_item_profile'),
      ]) {
        final item = find.byKey(key);
        expect(item, findsOneWidget);
        expect(tester.getSize(item).height, greaterThanOrEqualTo(48));
      }
      for (final label in const <String>[
        AzyncLocalizationsVi.navHome,
        AzyncLocalizationsVi.navJobs,
        AzyncLocalizationsVi.navAgent,
        AzyncLocalizationsVi.navWorkspace,
        AzyncLocalizationsVi.navProfile,
      ]) {
        final textWidget = tester.widget<Text>(
          find.descendant(
            of: find.byKey(const Key('nav_pill_scroll_fallback')),
            matching: find.text(label),
          ),
        );
        expect(textWidget.overflow, isNot(TextOverflow.ellipsis));
      }
    });
  });
}
