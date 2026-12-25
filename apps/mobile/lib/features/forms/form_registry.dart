import 'package:flutter/material.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';

/// Result of validating/submitting an [AdaptiveFormSchema].
class FormSubmissionOutcome {
  const FormSubmissionOutcome._({
    required this.accepted,
    this.submission,
    this.errorCode,
    this.message,
  });

  factory FormSubmissionOutcome.accepted(AdaptiveFormSubmission submission) =>
      FormSubmissionOutcome._(accepted: true, submission: submission);

  factory FormSubmissionOutcome.rejected({
    required CanonicalErrorCode errorCode,
    required String message,
  }) =>
      FormSubmissionOutcome._(
        accepted: false,
        errorCode: errorCode,
        message: message,
      );

  final bool accepted;
  final AdaptiveFormSubmission? submission;
  final CanonicalErrorCode? errorCode;
  final String? message;
}

/// Validates and builds an [AdaptiveFormSubmission] with stale-revision and
/// unknown-field fail-safe guards (`F04`).
class AdaptiveFormController {
  static final RegExp _isoCalendarDateRegex = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$');

  static bool _isValidIsoCalendarDate(String value) {
    final match = _isoCalendarDateRegex.firstMatch(value);
    if (match == null) return false;
    final year = int.parse(match.group(1)!);
    final month = int.parse(match.group(2)!);
    final day = int.parse(match.group(3)!);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    final utc = DateTime.utc(year, month, day);
    return utc.year == year && utc.month == month && utc.day == day;
  }

  FormSubmissionOutcome buildSubmission({
    required AdaptiveFormSchema schema,
    required int serverLatestRevision,
    required int profileVersion,
    required Map<String, dynamic> rawAnswers,
    required Set<String> skippedFieldIds,
    required AdaptiveFormAction action,
  }) {
    if (schema.revision != serverLatestRevision) {
      return FormSubmissionOutcome.rejected(
        errorCode: CanonicalErrorCode.versionConflict,
        message: AzyncLocalizationsVi.formStaleRevisionError,
      );
    }

    final validAnswers = <String, dynamic>{};
    final effectiveSkips = <String>{...skippedFieldIds};

    for (final field in schema.fields) {
      if (field.type == AdaptiveFormFieldType.unknown) {
        effectiveSkips.add(field.fieldId);
        continue;
      }

      final value = rawAnswers[field.fieldId];
      final isEmptyMap = value is Map &&
          ((value['start'] == null ||
                  value['start'].toString().trim().isEmpty) &&
              (value['end'] == null ||
                  value['end'].toString().trim().isEmpty));
      final isEmpty = value == null ||
          (value is String && value.trim().isEmpty) ||
          (value is List && value.isEmpty) ||
          isEmptyMap;

      if (effectiveSkips.contains(field.fieldId)) {
        if (field.required && field.skippable != true) {
          return FormSubmissionOutcome.rejected(
            errorCode: CanonicalErrorCode.validationFailed,
            message: AzyncLocalizationsVi.formRequiredSkipMessage(field.label),
          );
        }
        continue;
      }

      if (field.required && isEmpty) {
        return FormSubmissionOutcome.rejected(
          errorCode: CanonicalErrorCode.validationFailed,
          message: AzyncLocalizationsVi.formRequiredInputMessage(field.label),
        );
      }

      if (!isEmpty) {
        if (field.type == AdaptiveFormFieldType.date) {
          if (value is! String || !_isValidIsoCalendarDate(value.trim())) {
            return FormSubmissionOutcome.rejected(
              errorCode: CanonicalErrorCode.validationFailed,
              message: AzyncLocalizationsVi.formInvalidDateMessage(field.label),
            );
          }
          validAnswers[field.fieldId] = value.trim();
        } else if (field.type == AdaptiveFormFieldType.dateRange) {
          if (value is! Map) {
            return FormSubmissionOutcome.rejected(
              errorCode: CanonicalErrorCode.validationFailed,
              message:
                  AzyncLocalizationsVi.formInvalidDateRangeMessage(field.label),
            );
          }
          final startRaw = value['start'];
          final endRaw = value['end'];
          final start =
              startRaw is String ? startRaw.trim() : null;
          final end = endRaw is String && endRaw.trim().isNotEmpty
              ? endRaw.trim()
              : null;
          if (start == null || !_isValidIsoCalendarDate(start)) {
            return FormSubmissionOutcome.rejected(
              errorCode: CanonicalErrorCode.validationFailed,
              message:
                  AzyncLocalizationsVi.formInvalidDateRangeMessage(field.label),
            );
          }
          if (end != null &&
              (!_isValidIsoCalendarDate(end) || end.compareTo(start) < 0)) {
            return FormSubmissionOutcome.rejected(
              errorCode: CanonicalErrorCode.validationFailed,
              message:
                  AzyncLocalizationsVi.formInvalidDateRangeMessage(field.label),
            );
          }
          validAnswers[field.fieldId] = <String, dynamic>{
            'start': start,
            'end': end,
          };
        } else {
          validAnswers[field.fieldId] = value;
        }
      }
    }

    return FormSubmissionOutcome.accepted(
      AdaptiveFormSubmission(
        formId: schema.formId,
        expectedRevision: schema.revision,
        expectedProfileVersion: profileVersion,
        action: action,
        answers: validAnswers,
        skippedFieldIds: effectiveSkips.toList()..sort(),
      ),
    );
  }
}

/// Declarative native Flutter widget registry for [AdaptiveFormSchema] (`F04`, `F09`).
class AdaptiveFormView extends StatefulWidget {
  const AdaptiveFormView({
    super.key,
    required this.schema,
    required this.serverLatestRevision,
    this.profileVersion = 1,
    this.onSubmit,
  });

  final AdaptiveFormSchema schema;
  final int serverLatestRevision;
  final int profileVersion;
  final void Function(FormSubmissionOutcome outcome)? onSubmit;

  @override
  State<AdaptiveFormView> createState() => _AdaptiveFormViewState();
}

class _AdaptiveFormViewState extends State<AdaptiveFormView> {
  final _controller = AdaptiveFormController();
  final Map<String, dynamic> _answers = <String, dynamic>{};
  final Set<String> _skipped = <String>{};
  String? _statusMessage;

  void _handleSubmit(AdaptiveFormAction action) {
    final outcome = _controller.buildSubmission(
      schema: widget.schema,
      serverLatestRevision: widget.serverLatestRevision,
      profileVersion: widget.profileVersion,
      rawAnswers: _answers,
      skippedFieldIds: _skipped,
      action: action,
    );
    setState(() {
      _statusMessage = outcome.accepted
          ? AzyncLocalizationsVi.formPreparedStatusMessage(
              widget.schema.revision,
            )
          : outcome.message;
    });
    widget.onSubmit?.call(outcome);
  }

  @override
  Widget build(BuildContext context) {
    return FocusTraversalGroup(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          Text(
            widget.schema.title,
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space12),
          for (final field in widget.schema.fields) ...<Widget>[
            _buildFieldWidget(context, field),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
          ],
          if (_statusMessage != null)
            Padding(
              padding: const EdgeInsets.only(
                bottom: AzyncPrimitiveTokens.space8,
              ),
              child: Text(
                _statusMessage!,
                key: const Key('adaptive_form_status'),
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ),
          Wrap(
            spacing: AzyncPrimitiveTokens.space8,
            runSpacing: AzyncPrimitiveTokens.space8,
            children: <Widget>[
              FilledButton(
                key: const Key('adaptive_form_submit'),
                onPressed: () => _handleSubmit(AdaptiveFormAction.answer),
                child: const Text(AzyncLocalizationsVi.formSubmit),
              ),
              OutlinedButton(
                key: const Key('adaptive_form_skip'),
                onPressed: () => _handleSubmit(AdaptiveFormAction.skip),
                child: const Text(AzyncLocalizationsVi.formSkip),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildFieldWidget(BuildContext context, AdaptiveFormField field) {
    switch (field.type) {
      case AdaptiveFormFieldType.unknown:
        return Card(
          key: Key('form_unknown_${field.fieldId}'),
          child: const Padding(
            padding: EdgeInsets.all(AzyncPrimitiveTokens.space12),
            child: Text(AzyncLocalizationsVi.formUnsupportedFallback),
          ),
        );
      case AdaptiveFormFieldType.text:
      case AdaptiveFormFieldType.textarea:
      case AdaptiveFormFieldType.question:
      case AdaptiveFormFieldType.number:
        return AzyncLabeledField(
          label: field.label,
          requiredField: field.required,
          child: TextFormField(
            key: Key('form_input_${field.fieldId}'),
            maxLines: field.type == AdaptiveFormFieldType.textarea ? 3 : 1,
            keyboardType: field.type == AdaptiveFormFieldType.number
                ? TextInputType.number
                : TextInputType.text,
            decoration: const InputDecoration(),
            onChanged: (value) => _answers[field.fieldId] = value,
          ),
        );
      case AdaptiveFormFieldType.boolean:
      case AdaptiveFormFieldType.confirm:
        final current = _answers[field.fieldId] == true;
        return SwitchListTile(
          key: Key('form_switch_${field.fieldId}'),
          title: Text(field.label),
          value: current,
          onChanged: (value) {
            setState(() => _answers[field.fieldId] = value);
          },
        );
      case AdaptiveFormFieldType.select:
      case AdaptiveFormFieldType.singleChoice:
        final options = field.options ?? const <String>[];
        final selected = _answers[field.fieldId] as String?;
        return AzyncLabeledField(
          label: field.label,
          requiredField: field.required,
          child: DropdownButtonFormField<String>(
            key: Key('form_select_${field.fieldId}'),
            initialValue: options.contains(selected) ? selected : null,
            decoration: const InputDecoration(),
            items: options
                .map(
                  (opt) => DropdownMenuItem<String>(
                    value: opt,
                    child: Text(opt, overflow: TextOverflow.ellipsis),
                  ),
                )
                .toList(),
            onChanged: (value) {
              setState(() => _answers[field.fieldId] = value);
            },
          ),
        );
      case AdaptiveFormFieldType.date:
        return AzyncLabeledField(
          label: field.label,
          requiredField: field.required,
          child: TextFormField(
            key: Key('form_date_${field.fieldId}'),
            keyboardType: TextInputType.datetime,
            decoration: const InputDecoration(
              hintText: AzyncLocalizationsVi.formDatePlaceholder,
            ),
            onChanged: (value) => _answers[field.fieldId] = value,
          ),
        );
      case AdaptiveFormFieldType.dateRange:
        return AzyncLabeledField(
          label: field.label,
          requiredField: field.required,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              TextFormField(
                key: Key('form_date_range_start_${field.fieldId}'),
                keyboardType: TextInputType.datetime,
                decoration: const InputDecoration(
                  hintText:
                      '${AzyncLocalizationsVi.formDateRangeStartLabel} (${AzyncLocalizationsVi.formDatePlaceholder})',
                ),
                onChanged: (value) {
                  final prev = Map<String, dynamic>.from(
                    (_answers[field.fieldId] as Map?) ??
                        const <String, dynamic>{},
                  );
                  prev['start'] = value;
                  _answers[field.fieldId] = prev;
                },
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space8),
              TextFormField(
                key: Key('form_date_range_end_${field.fieldId}'),
                keyboardType: TextInputType.datetime,
                decoration: const InputDecoration(
                  hintText:
                      '${AzyncLocalizationsVi.formDateRangeEndLabel} (${AzyncLocalizationsVi.formDatePlaceholder})',
                ),
                onChanged: (value) {
                  final prev = Map<String, dynamic>.from(
                    (_answers[field.fieldId] as Map?) ??
                        const <String, dynamic>{},
                  );
                  prev['end'] = value.trim().isEmpty ? null : value;
                  _answers[field.fieldId] = prev;
                },
              ),
            ],
          ),
        );
      case AdaptiveFormFieldType.multiselect:
      case AdaptiveFormFieldType.multiChoice:
        final options = field.options ?? const <String>[];
        final current =
            (_answers[field.fieldId] as List<String>?) ?? <String>[];
        return AzyncLabeledField(
          label: field.label,
          requiredField: field.required,
          child: Wrap(
            spacing: AzyncPrimitiveTokens.space8,
            runSpacing: AzyncPrimitiveTokens.space8,
            children: options.map((opt) {
              final isSelected = current.contains(opt);
              return FilterChip(
                label: Text(opt),
                selected: isSelected,
                onSelected: (selected) {
                  setState(() {
                    final next = List<String>.from(current);
                    if (selected) {
                      next.add(opt);
                    } else {
                      next.remove(opt);
                    }
                    _answers[field.fieldId] = next;
                  });
                },
              );
            }).toList(),
          ),
        );
    }
  }
}
