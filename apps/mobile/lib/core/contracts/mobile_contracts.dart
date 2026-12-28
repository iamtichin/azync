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

/// Career level matching `@azync/contracts` (`onboarding.ts`).
enum CareerLevel {
  @JsonValue('intern')
  intern,
  @JsonValue('fresher')
  fresher,
  @JsonValue('junior')
  junior,
  unknown,
}

extension CareerLevelWireX on CareerLevel {
  String? get wireValue {
    switch (this) {
      case CareerLevel.intern:
        return 'intern';
      case CareerLevel.fresher:
        return 'fresher';
      case CareerLevel.junior:
        return 'junior';
      case CareerLevel.unknown:
        return null;
    }
  }
}

/// Progressive 6-step onboarding checkpoints matching `@azync/contracts` (`onboarding.ts`).
enum OnboardingStep {
  @JsonValue('E03')
  welcome,
  @JsonValue('E03B')
  careerGoal,
  @JsonValue('E03C')
  careerContext,
  @JsonValue('E03D')
  agentSetupPrompt,
  @JsonValue('A04')
  agentSetup,
  @JsonValue('E03E')
  notificationPermission,
  @JsonValue('E03F')
  ready,
  @JsonValue('COMPLETED')
  completed,
  unknown,
}

extension OnboardingStepWireX on OnboardingStep {
  bool get isSkippable {
    switch (this) {
      case OnboardingStep.careerGoal:
      case OnboardingStep.careerContext:
      case OnboardingStep.agentSetupPrompt:
      case OnboardingStep.agentSetup:
      case OnboardingStep.notificationPermission:
        return true;
      case OnboardingStep.welcome:
      case OnboardingStep.ready:
      case OnboardingStep.completed:
      case OnboardingStep.unknown:
        return false;
    }
  }

  String get wireValue {
    switch (this) {
      case OnboardingStep.welcome:
        return 'E03';
      case OnboardingStep.careerGoal:
        return 'E03B';
      case OnboardingStep.careerContext:
        return 'E03C';
      case OnboardingStep.agentSetupPrompt:
        return 'E03D';
      case OnboardingStep.agentSetup:
        return 'A04';
      case OnboardingStep.notificationPermission:
        return 'E03E';
      case OnboardingStep.ready:
        return 'E03F';
      case OnboardingStep.completed:
        return 'COMPLETED';
      case OnboardingStep.unknown:
        return 'E03';
    }
  }
}

enum NotificationOnboardingChoice {
  @JsonValue('unset')
  unset,
  @JsonValue('granted')
  granted,
  @JsonValue('skipped')
  skipped,
  unknown,
}

extension NotificationOnboardingChoiceWireX on NotificationOnboardingChoice {
  String get wireValue {
    switch (this) {
      case NotificationOnboardingChoice.unset:
        return 'unset';
      case NotificationOnboardingChoice.granted:
        return 'granted';
      case NotificationOnboardingChoice.skipped:
        return 'skipped';
      case NotificationOnboardingChoice.unknown:
        return 'unset';
    }
  }
}

@freezed
abstract class OnboardingCareerGoal with _$OnboardingCareerGoal {
  const factory OnboardingCareerGoal({
    String? targetRole,
    @JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level,
    String? location,
  }) = _OnboardingCareerGoal;

  factory OnboardingCareerGoal.fromJson(Map<String, dynamic> json) =>
      _$OnboardingCareerGoalFromJson(json);
}

@freezed
abstract class OnboardingCareerContext with _$OnboardingCareerContext {
  const factory OnboardingCareerContext({
    @Default(<String>[]) List<String> skills,
    String? summaryNote,
  }) = _OnboardingCareerContext;

  factory OnboardingCareerContext.fromJson(Map<String, dynamic> json) =>
      _$OnboardingCareerContextFromJson(json);
}

@freezed
abstract class OnboardingAgentDraft with _$OnboardingAgentDraft {
  const factory OnboardingAgentDraft({
    String? targetRole,
    String? location,
    @JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level,
    String? preferredDailyTime,
    @Default(false) bool scheduleConsentDraft,
  }) = _OnboardingAgentDraft;

  factory OnboardingAgentDraft.fromJson(Map<String, dynamic> json) =>
      _$OnboardingAgentDraftFromJson(json);
}

@freezed
abstract class OnboardingStateView with _$OnboardingStateView {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory OnboardingStateView({
    @JsonKey(unknownEnumValue: OnboardingStep.unknown)
    required OnboardingStep currentStep,
    required bool isCompleted,
    String? completedAt,
    @Default(<OnboardingStep>[])
    @JsonKey(unknownEnumValue: OnboardingStep.unknown)
    List<OnboardingStep> skippedSteps,
    OnboardingCareerGoal? careerGoal,
    OnboardingCareerContext? careerContext,
    OnboardingAgentDraft? agentDraft,
    @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)
    @Default(NotificationOnboardingChoice.unset)
    NotificationOnboardingChoice notificationChoice,
    @Default(0) int version,
    String? updatedAt,
  }) = _OnboardingStateView;

  factory OnboardingStateView.fromJson(Map<String, dynamic> json) =>
      _$OnboardingStateViewFromJson(json);
}

@freezed
abstract class PatchOnboardingInput with _$PatchOnboardingInput {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory PatchOnboardingInput({
    required OnboardingStep nextStep,
    @JsonKey(includeIfNull: false) OnboardingStep? markSkippedStep,
    @JsonKey(includeIfNull: false) OnboardingCareerGoal? careerGoal,
    @JsonKey(includeIfNull: false) OnboardingCareerContext? careerContext,
    @JsonKey(includeIfNull: false) OnboardingAgentDraft? agentDraft,
    @JsonKey(includeIfNull: false)
    NotificationOnboardingChoice? notificationChoice,
    @JsonKey(includeIfNull: false) int? expectedVersion,
  }) = _PatchOnboardingInput;

  factory PatchOnboardingInput.fromJson(Map<String, dynamic> json) =>
      _$PatchOnboardingInputFromJson(json);
}

@freezed
abstract class MeProfileResponse with _$MeProfileResponse {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory MeProfileResponse({
    required String userId,
    required String accountId,
    required int accountEpoch,
    required String email,
    required bool emailVerified,
    required String displayName,
    required String role,
    required OnboardingStateView onboarding,
  }) = _MeProfileResponse;

  factory MeProfileResponse.fromJson(Map<String, dynamic> json) =>
      _$MeProfileResponseFromJson(json);
}
