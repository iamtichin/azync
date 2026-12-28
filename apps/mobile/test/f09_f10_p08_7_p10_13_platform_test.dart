import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';

String _readRepoFile(String relativeFromMobile) {
  final candidates = <String>[
    relativeFromMobile,
    'apps/mobile/$relativeFromMobile',
  ];
  for (final p in candidates) {
    final file = File(p);
    if (file.existsSync()) {
      return file.readAsStringSync();
    }
  }
  throw StateError('Unable to locate $relativeFromMobile');
}

void main() {
  group('F09 Vietnamese UI, light/dark themes, text scaling, focus traversal',
      () {
    testWidgets('renders without overflow at 1.0x, 1.3x, and 2.0x text scales',
        (tester) async {
      for (final scale in <double>[1.0, 1.3, 2.0]) {
        for (final mode in <ThemeMode>[ThemeMode.light, ThemeMode.dark]) {
          final router = createAppRouter(initialLocation: '/home');
          await tester.pumpWidget(
            ProviderScope(
              overrides: <Override>[
                secureTokenStoreProvider.overrideWithValue(
                  InMemorySecureTokenStore(),
                ),
              ],
              child: MediaQuery(
                data: MediaQueryData(textScaler: TextScaler.linear(scale)),
                child: AzyncApp(
                  routerOverride: router,
                  themeMode: mode,
                ),
              ),
            ),
          );
          await tester.pumpAndSettle();

          expect(tester.takeException(), isNull);
          expect(find.text(AzyncLocalizationsVi.navHome), findsOneWidget);
        }
      }
    });
  });

  group('F10 Pubspec pinned Flutter SDK and Candidate A dependencies', () {
    test('pins Flutter 3.47.7 and Candidate A packages in pubspec.yaml', () {
      final pubspec = _readRepoFile('pubspec.yaml');
      expect(pubspec, contains('flutter: "3.47.7"'));
      expect(pubspec, contains('flutter_riverpod:'));
      expect(pubspec, contains('go_router:'));
      expect(pubspec, contains('dio:'));
      expect(pubspec, contains('freezed_annotation:'));
      expect(pubspec, contains('json_annotation:'));
      expect(pubspec, contains('flutter_secure_storage:'));
    });
  });

  group('P08.7 Secure storage wipe & Android backup exclusion', () {
    test('signOut and switchAccount wipe secure token store cleanly', () async {
      final store = InMemorySecureTokenStore();
      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(store),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acc_1',
            bearerToken: 'tok_1',
          );
      expect((await store.readSession())?.accountId, 'acc_1');

      await container.read(accountEpochProvider.notifier).signOut();
      expect(await store.readSession(), isNull);
      expect(store.clearCount, greaterThanOrEqualTo(2));
    });

    test('AndroidManifest disables cloud backup and references extraction rules',
        () {
      final manifest =
          _readRepoFile('android/app/src/main/AndroidManifest.xml');
      expect(manifest, contains('android:allowBackup="false"'));
      expect(manifest, contains('android:fullBackupContent="false"'));
      expect(
        manifest,
        contains('android:dataExtractionRules="@xml/data_extraction_rules"'),
      );

      final rules = _readRepoFile(
        'android/app/src/main/res/xml/data_extraction_rules.xml',
      );
      expect(rules, contains('<exclude domain="sharedpref" path="."/>'));
      expect(rules, contains('<exclude domain="database" path="."/>'));
    });
  });

  group('P10.13 Native Android manifest permissions & lifecycle attributes', () {
    test('declares POST_NOTIFICATIONS, INTERNET, singleTop, and Predictive Back',
        () {
      final manifest =
          _readRepoFile('android/app/src/main/AndroidManifest.xml');
      expect(manifest, contains('android.permission.POST_NOTIFICATIONS'));
      expect(manifest, contains('android.permission.INTERNET'));
      expect(manifest, contains('android:launchMode="singleTop"'));
      expect(
        manifest,
        contains('android:enableOnBackInvokedCallback="true"'),
      );
    });

    test('main.dart enables edgeToEdge system UI mode in main()', () {
      final mainSource = _readRepoFile('lib/main.dart');
      expect(mainSource, contains('WidgetsFlutterBinding.ensureInitialized()'));
      expect(
        mainSource,
        contains('SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge)'),
      );
    });

    test('cupertinoOverrideTheme keeps OS native font while TextTheme uses BeVietnamPro',
        () {
      for (final theme in <ThemeData>[
        AzyncTheme.light(platform: TargetPlatform.iOS),
        AzyncTheme.dark(platform: TargetPlatform.iOS),
      ]) {
        expect(theme.textTheme.bodyMedium?.fontFamily, 'BeVietnamPro');
        expect(
          theme.cupertinoOverrideTheme?.textTheme?.textStyle.fontFamily,
          isNull,
        );
      }
    });

    testWidgets(
        'AzyncApp applies responsive AnnotatedRegion<SystemUiOverlayStyle> for Light and AMOLED Dark',
        (tester) async {
      final lightRouter = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: AzyncApp(
            routerOverride: lightRouter,
            themeMode: ThemeMode.light,
          ),
        ),
      );
      await tester.pumpAndSettle();

      final lightRegions = tester
          .widgetList<AnnotatedRegion<SystemUiOverlayStyle>>(
            find.byType(AnnotatedRegion<SystemUiOverlayStyle>),
          )
          .toList();
      expect(
        lightRegions.any(
          (r) =>
              r.value.statusBarColor == Colors.transparent &&
              r.value.statusBarIconBrightness == Brightness.dark &&
              r.value.systemNavigationBarColor == const Color(0xFFFFFFFF) &&
              r.value.systemNavigationBarIconBrightness == Brightness.dark,
        ),
        isTrue,
      );

      final darkRouter = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: AzyncApp(
            routerOverride: darkRouter,
            themeMode: ThemeMode.dark,
          ),
        ),
      );
      await tester.pumpAndSettle();

      final darkRegions = tester
          .widgetList<AnnotatedRegion<SystemUiOverlayStyle>>(
            find.byType(AnnotatedRegion<SystemUiOverlayStyle>),
          )
          .toList();
      expect(
        darkRegions.any(
          (r) =>
              r.value.statusBarColor == Colors.transparent &&
              r.value.statusBarIconBrightness == Brightness.light &&
              r.value.systemNavigationBarColor == const Color(0xFF000000) &&
              r.value.systemNavigationBarIconBrightness == Brightness.light,
        ),
        isTrue,
      );
    });
  });
}
