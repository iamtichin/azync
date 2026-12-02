import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/main.dart';

void main() {
  testWidgets('shows the bootstrap label', (tester) async {
    await tester.pumpWidget(const MainApp());
    expect(find.text('Azync'), findsOneWidget);
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
