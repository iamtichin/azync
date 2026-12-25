// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'mobile_contracts.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_SafeBoundaryErrorResponse _$SafeBoundaryErrorResponseFromJson(
  Map<String, dynamic> json,
) => _SafeBoundaryErrorResponse(
  errorCode: $enumDecode(
    _$CanonicalErrorCodeEnumMap,
    json['errorCode'],
    unknownValue: CanonicalErrorCode.unknown,
  ),
  message: json['message'] as String,
  statusCode: (json['statusCode'] as num).toInt(),
  retryable: json['retryable'] as bool,
  requestId: json['requestId'] as String?,
  traceId: json['traceId'] as String?,
);

Map<String, dynamic> _$SafeBoundaryErrorResponseToJson(
  _SafeBoundaryErrorResponse instance,
) => <String, dynamic>{
  'errorCode': _$CanonicalErrorCodeEnumMap[instance.errorCode]!,
  'message': instance.message,
  'statusCode': instance.statusCode,
  'retryable': instance.retryable,
  'requestId': instance.requestId,
  'traceId': instance.traceId,
};

const _$CanonicalErrorCodeEnumMap = {
  CanonicalErrorCode.validationFailed: 'VALIDATION_FAILED',
  CanonicalErrorCode.unauthenticated: 'UNAUTHENTICATED',
  CanonicalErrorCode.forbidden: 'FORBIDDEN',
  CanonicalErrorCode.notFound: 'NOT_FOUND',
  CanonicalErrorCode.versionConflict: 'VERSION_CONFLICT',
  CanonicalErrorCode.approvalRequired: 'APPROVAL_REQUIRED',
  CanonicalErrorCode.quotaExceeded: 'QUOTA_EXCEEDED',
  CanonicalErrorCode.rateLimited: 'RATE_LIMITED',
  CanonicalErrorCode.providerUnavailable: 'PROVIDER_UNAVAILABLE',
  CanonicalErrorCode.taskTerminal: 'TASK_TERMINAL',
  CanonicalErrorCode.unsupportedForm: 'UNSUPPORTED_FORM',
  CanonicalErrorCode.unknown: 'unknown',
};

_AdaptiveFormField _$AdaptiveFormFieldFromJson(Map<String, dynamic> json) =>
    _AdaptiveFormField(
      fieldId: json['fieldId'] as String,
      type: $enumDecode(
        _$AdaptiveFormFieldTypeEnumMap,
        json['type'],
        unknownValue: AdaptiveFormFieldType.unknown,
      ),
      label: json['label'] as String,
      required: json['required'] as bool,
      options: (json['options'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      minLength: (json['minLength'] as num?)?.toInt(),
      maxLength: (json['maxLength'] as num?)?.toInt(),
      min: json['min'] as num?,
      max: json['max'] as num?,
      skippable: json['skippable'] as bool?,
      factKey: json['factKey'] as String?,
    );

Map<String, dynamic> _$AdaptiveFormFieldToJson(_AdaptiveFormField instance) =>
    <String, dynamic>{
      'fieldId': instance.fieldId,
      'type': _$AdaptiveFormFieldTypeEnumMap[instance.type]!,
      'label': instance.label,
      'required': instance.required,
      'options': instance.options,
      'minLength': instance.minLength,
      'maxLength': instance.maxLength,
      'min': instance.min,
      'max': instance.max,
      'skippable': instance.skippable,
      'factKey': instance.factKey,
    };

const _$AdaptiveFormFieldTypeEnumMap = {
  AdaptiveFormFieldType.text: 'text',
  AdaptiveFormFieldType.textarea: 'textarea',
  AdaptiveFormFieldType.select: 'select',
  AdaptiveFormFieldType.multiselect: 'multiselect',
  AdaptiveFormFieldType.boolean: 'boolean',
  AdaptiveFormFieldType.number: 'number',
  AdaptiveFormFieldType.date: 'date',
  AdaptiveFormFieldType.dateRange: 'date_range',
  AdaptiveFormFieldType.question: 'question',
  AdaptiveFormFieldType.singleChoice: 'single_choice',
  AdaptiveFormFieldType.multiChoice: 'multi_choice',
  AdaptiveFormFieldType.confirm: 'confirm',
  AdaptiveFormFieldType.unknown: 'unknown',
};

_AdaptiveFormSchema _$AdaptiveFormSchemaFromJson(Map<String, dynamic> json) =>
    _AdaptiveFormSchema(
      schemaVersion: json['schemaVersion'] as String,
      formId: json['formId'] as String,
      revision: (json['revision'] as num).toInt(),
      title: json['title'] as String,
      fields: (json['fields'] as List<dynamic>)
          .map((e) => AdaptiveFormField.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$AdaptiveFormSchemaToJson(_AdaptiveFormSchema instance) =>
    <String, dynamic>{
      'schemaVersion': instance.schemaVersion,
      'formId': instance.formId,
      'revision': instance.revision,
      'title': instance.title,
      'fields': instance.fields,
    };

_AdaptiveFormSubmission _$AdaptiveFormSubmissionFromJson(
  Map<String, dynamic> json,
) => _AdaptiveFormSubmission(
  formId: json['formId'] as String,
  expectedRevision: (json['expectedRevision'] as num).toInt(),
  expectedProfileVersion: (json['expectedProfileVersion'] as num).toInt(),
  expectedApprovalVersion: (json['expectedApprovalVersion'] as num?)?.toInt(),
  expectedConsentVersion: (json['expectedConsentVersion'] as num?)?.toInt(),
  action: $enumDecode(_$AdaptiveFormActionEnumMap, json['action']),
  answers:
      json['answers'] as Map<String, dynamic>? ?? const <String, dynamic>{},
  skippedFieldIds:
      (json['skippedFieldIds'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList() ??
      const <String>[],
);

Map<String, dynamic> _$AdaptiveFormSubmissionToJson(
  _AdaptiveFormSubmission instance,
) => <String, dynamic>{
  'formId': instance.formId,
  'expectedRevision': instance.expectedRevision,
  'expectedProfileVersion': instance.expectedProfileVersion,
  'expectedApprovalVersion': instance.expectedApprovalVersion,
  'expectedConsentVersion': instance.expectedConsentVersion,
  'action': _$AdaptiveFormActionEnumMap[instance.action]!,
  'answers': instance.answers,
  'skippedFieldIds': instance.skippedFieldIds,
};

const _$AdaptiveFormActionEnumMap = {
  AdaptiveFormAction.answer: 'answer',
  AdaptiveFormAction.skip: 'skip',
  AdaptiveFormAction.edit: 'edit',
};

_TaskSnapshot _$TaskSnapshotFromJson(Map<String, dynamic> json) =>
    _TaskSnapshot(
      taskId: json['taskId'] as String,
      accountId: json['accountId'] as String,
      state: $enumDecode(
        _$OrchestrationTaskStateEnumMap,
        json['state'],
        unknownValue: OrchestrationTaskState.unknown,
      ),
      revision: (json['revision'] as num).toInt(),
      summary: json['summary'] as String?,
      activeForm: json['activeForm'] == null
          ? null
          : AdaptiveFormSchema.fromJson(
              json['activeForm'] as Map<String, dynamic>,
            ),
    );

Map<String, dynamic> _$TaskSnapshotToJson(_TaskSnapshot instance) =>
    <String, dynamic>{
      'taskId': instance.taskId,
      'accountId': instance.accountId,
      'state': _$OrchestrationTaskStateEnumMap[instance.state]!,
      'revision': instance.revision,
      'summary': instance.summary,
      'activeForm': instance.activeForm,
    };

const _$OrchestrationTaskStateEnumMap = {
  OrchestrationTaskState.queued: 'queued',
  OrchestrationTaskState.running: 'running',
  OrchestrationTaskState.waitingInput: 'waiting_input',
  OrchestrationTaskState.waitingApproval: 'waiting_approval',
  OrchestrationTaskState.succeeded: 'succeeded',
  OrchestrationTaskState.partial: 'partial',
  OrchestrationTaskState.failed: 'failed',
  OrchestrationTaskState.cancelled: 'cancelled',
  OrchestrationTaskState.unknown: 'unknown',
};
