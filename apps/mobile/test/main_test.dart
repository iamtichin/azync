import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/main.dart';

void main() {
  testWidgets('unauthenticated MainApp lands on sign-in screen', (tester) async {
    await tester.pumpWidget(
      MainApp(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(
            InMemorySecureTokenStore(),
          ),
        ],
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
    expect(find.text(AzyncLocalizationsVi.authSignInHeadline), findsOneWidget);
    expect(find.byType(MaterialApp), findsOneWidget);
  });

  testWidgets('authenticated shell renders bootstrap home tab', (tester) async {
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
    expect(find.text(AzyncLocalizationsVi.navHome), findsOneWidget);
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
