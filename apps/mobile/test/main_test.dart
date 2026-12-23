import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/main.dart';

void main() {
  testWidgets('shows the bootstrap shell tab', (tester) async {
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
    expect(find.text(AzyncLocalizationsVi.navHome), findsOneWidget);
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
