import 'package:freezed_annotation/freezed_annotation.dart';

part 'mobile_contracts.freezed.dart';
part 'mobile_contracts.g.dart';

/// Canonical boundary error codes matching `@azync/contracts` (`errors.ts`).
enum CanonicalErrorCode {
  @JsonValue('VALIDATION_FAILED')
  validationFailed,
  @JsonValue('UNAUTHENTICATED')
  unauthenticated,
  @JsonValue('FORBIDDEN')
  forbidden,
  @JsonValue('NOT_FOUND')
  notFound,
  @JsonValue('VERSION_CONFLICT')
  versionConflict,
  @JsonValue('APPROVAL_REQUIRED')
  approvalRequired,
  @JsonValue('QUOTA_EXCEEDED')
  quotaExceeded,
  @JsonValue('RATE_LIMITED')
  rateLimited,
  @JsonValue('PROVIDER_UNAVAILABLE')
  providerUnavailable,
  @JsonValue('TASK_TERMINAL')
  taskTerminal,
  @JsonValue('UNSUPPORTED_FORM')
  unsupportedForm,
  unknown,
}

@freezed
abstract class SafeBoundaryErrorResponse with _$SafeBoundaryErrorResponse {
  const factory SafeBoundaryErrorResponse({
    @JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)
    required CanonicalErrorCode errorCode,
    required String message,
    required int statusCode,
    required bool retryable,
    String? requestId,
    String? traceId,
  }) = _SafeBoundaryErrorResponse;

  factory SafeBoundaryErrorResponse.fromJson(Map<String, dynamic> json) =>
      _$SafeBoundaryErrorResponseFromJson(json);
}

/// Orchestration task lifecycle states matching `@azync/contracts` (`orchestration.ts`).
enum OrchestrationTaskState {
  @JsonValue('queued')
  queued,
  @JsonValue('running')
  running,
  @JsonValue('waiting_input')
  waitingInput,
  @JsonValue('waiting_approval')
  waitingApproval,
  @JsonValue('succeeded')
  succeeded,
  @JsonValue('partial')
  partial,
  @JsonValue('failed')
  failed,
  @JsonValue('cancelled')
  cancelled,
  unknown,
}

/// Supported adaptive form field types matching `@azync/contracts` (`forms.ts`)
/// plus mobile UX aliases (`question`, `single_choice`, `multi_choice`, `confirm`).
/// Unrecognized types decode safely to [AdaptiveFormFieldType.unknown].
enum AdaptiveFormFieldType {
  @JsonValue('text')
  text,
  @JsonValue('textarea')
  textarea,
  @JsonValue('select')
  select,
  @JsonValue('multiselect')
  multiselect,
  @JsonValue('boolean')
  boolean,
  @JsonValue('number')
  number,
  @JsonValue('date')
  date,
  @JsonValue('date_range')
  dateRange,
  @JsonValue('question')
  question,
  @JsonValue('single_choice')
  singleChoice,
  @JsonValue('multi_choice')
  multiChoice,
  @JsonValue('confirm')
  confirm,
  unknown,
}

@freezed
abstract class AdaptiveFormField with _$AdaptiveFormField {
  const factory AdaptiveFormField({
    required String fieldId,
    @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)
    required AdaptiveFormFieldType type,
    required String label,
    required bool required,
    List<String>? options,
    int? minLength,
    int? maxLength,
    num? min,
    num? max,
    bool? skippable,
    String? factKey,
  }) = _AdaptiveFormField;

  factory AdaptiveFormField.fromJson(Map<String, dynamic> json) =>
      _$AdaptiveFormFieldFromJson(json);
}

@freezed
abstract class AdaptiveFormSchema with _$AdaptiveFormSchema {
  const factory AdaptiveFormSchema({
    required String schemaVersion,
    required String formId,
    required int revision,
    required String title,
    required List<AdaptiveFormField> fields,
  }) = _AdaptiveFormSchema;

  factory AdaptiveFormSchema.fromJson(Map<String, dynamic> json) =>
      _$AdaptiveFormSchemaFromJson(json);
}

enum AdaptiveFormAction {
  @JsonValue('answer')
  answer,
  @JsonValue('skip')
  skip,
  @JsonValue('edit')
  edit,
}

@freezed
abstract class AdaptiveFormSubmission with _$AdaptiveFormSubmission {
  const factory AdaptiveFormSubmission({
    required String formId,
    required int expectedRevision,
    required int expectedProfileVersion,
    int? expectedApprovalVersion,
    int? expectedConsentVersion,
    required AdaptiveFormAction action,
    @Default(<String, dynamic>{}) Map<String, dynamic> answers,
    @Default(<String>[]) List<String> skippedFieldIds,
  }) = _AdaptiveFormSubmission;

  factory AdaptiveFormSubmission.fromJson(Map<String, dynamic> json) =>
      _$AdaptiveFormSubmissionFromJson(json);
}

@freezed
abstract class TaskSnapshot with _$TaskSnapshot {
  const factory TaskSnapshot({
    required String taskId,
    required String accountId,
    @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)
    required OrchestrationTaskState state,
    required int revision,
    String? summary,
    AdaptiveFormSchema? activeForm,
  }) = _TaskSnapshot;

  factory TaskSnapshot.fromJson(Map<String, dynamic> json) =>
      _$TaskSnapshotFromJson(json);
}

@freezed
abstract class SseEventEnvelope with _$SseEventEnvelope {
  const factory SseEventEnvelope({
    required String id,
    required String event,
    required String data,
  }) = _SseEventEnvelope;
}
