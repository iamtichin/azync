import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/features/forms/form_registry.dart';

Map<String, dynamic> _loadFixtureJson() {
  final candidates = <String>[
    '../../tests/fixtures/mobile/contracts_fixtures.json',
    'tests/fixtures/mobile/contracts_fixtures.json',
  ];
  for (final p in candidates) {
    final file = File(p);
    if (file.existsSync()) {
      return jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    }
  }
  throw StateError('Unable to locate tests/fixtures/mobile/contracts_fixtures.json');
}

void main() {
  group('P10.4 Dart contract decoding & negative contract drift', () {
    test('decodes validFormSchema and boundaryErrorSample from fixture', () {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['validFormSchema'] as Map<String, dynamic>,
      );

      expect(schema.formId, 'form_mobile_s00_12');
      expect(schema.fields.length, 4);
      expect(schema.fields[0].type, AdaptiveFormFieldType.question);
      expect(schema.fields[1].type, AdaptiveFormFieldType.singleChoice);
      expect(schema.fields[2].type, AdaptiveFormFieldType.multiChoice);
      expect(schema.fields[3].type, AdaptiveFormFieldType.confirm);

      final err = SafeBoundaryErrorResponse.fromJson(
        fixtures['boundaryErrorSample'] as Map<String, dynamic>,
      );
      expect(err.errorCode, CanonicalErrorCode.versionConflict);
      expect(err.statusCode, 409);
    });

    test('decodes unknown field type safely to AdaptiveFormFieldType.unknown',
        () {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['unknownFieldFormSchema'] as Map<String, dynamic>,
      );
      expect(schema.fields.first.type, AdaptiveFormFieldType.unknown);
    });

    test('throws TypeError on malformedTaskSnapshotMissingRequired', () {
      final fixtures = _loadFixtureJson();
      final bad =
          fixtures['malformedTaskSnapshotMissingRequired'] as Map<String, dynamic>;
      expect(() => TaskSnapshot.fromJson(bad), throwsA(isA<TypeError>()));
    });
  });

  group('F04 AdaptiveFormController valid / unknown / skip / stale', () {
    test('rejects stale revision with CanonicalErrorCode.versionConflict', () {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['validFormSchema'] as Map<String, dynamic>,
      );
      final controller = AdaptiveFormController();

      final outcome = controller.buildSubmission(
        schema: schema,
        serverLatestRevision: schema.revision + 1,
        profileVersion: 1,
        rawAnswers: <String, dynamic>{'target_role': 'Flutter Engineer'},
        skippedFieldIds: const <String>{},
        action: AdaptiveFormAction.answer,
      );

      expect(outcome.accepted, isFalse);
      expect(outcome.errorCode, CanonicalErrorCode.versionConflict);
      expect(outcome.message, AzyncStringsVi.formStaleRevisionError);
    });

    test('rejects skipping non-skippable required field', () {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['validFormSchema'] as Map<String, dynamic>,
      );
      final controller = AdaptiveFormController();

      final outcome = controller.buildSubmission(
        schema: schema,
        serverLatestRevision: schema.revision,
        profileVersion: 1,
        rawAnswers: const <String, dynamic>{},
        skippedFieldIds: const <String>{'target_role'},
        action: AdaptiveFormAction.skip,
      );

      expect(outcome.accepted, isFalse);
      expect(outcome.errorCode, CanonicalErrorCode.validationFailed);
    });

    test('auto-skips unknown field safely and accepts valid answers', () {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['unknownFieldFormSchema'] as Map<String, dynamic>,
      );
      final controller = AdaptiveFormController();

      final outcome = controller.buildSubmission(
        schema: schema,
        serverLatestRevision: schema.revision,
        profileVersion: 1,
        rawAnswers: <String, dynamic>{'notes': 'Hợp lệ'},
        skippedFieldIds: const <String>{},
        action: AdaptiveFormAction.answer,
      );

      expect(outcome.accepted, isTrue);
      expect(outcome.submission?.skippedFieldIds, contains('future_widget'));
      expect(outcome.submission?.answers['notes'], 'Hợp lệ');
    });

    testWidgets('renders unknown field fallback card in AdaptiveFormView',
        (tester) async {
      final fixtures = _loadFixtureJson();
      final schema = AdaptiveFormSchema.fromJson(
        fixtures['unknownFieldFormSchema'] as Map<String, dynamic>,
      );

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: AdaptiveFormView(
                schema: schema,
                serverLatestRevision: schema.revision,
              ),
            ),
          ),
        ),
      );

      expect(find.byKey(const Key('form_unknown_future_widget')), findsOneWidget);
      expect(find.text(AzyncStringsVi.formUnsupportedFallback), findsOneWidget);
    });
  });
}
