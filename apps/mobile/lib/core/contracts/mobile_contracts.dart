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

extension CanonicalErrorCodeWireX on CanonicalErrorCode {
  String get wireCode {
    switch (this) {
      case CanonicalErrorCode.validationFailed:
        return 'VALIDATION_FAILED';
      case CanonicalErrorCode.unauthenticated:
        return 'UNAUTHENTICATED';
      case CanonicalErrorCode.forbidden:
        return 'FORBIDDEN';
      case CanonicalErrorCode.notFound:
        return 'NOT_FOUND';
      case CanonicalErrorCode.versionConflict:
        return 'VERSION_CONFLICT';
      case CanonicalErrorCode.approvalRequired:
        return 'APPROVAL_REQUIRED';
      case CanonicalErrorCode.quotaExceeded:
        return 'QUOTA_EXCEEDED';
      case CanonicalErrorCode.rateLimited:
        return 'RATE_LIMITED';
      case CanonicalErrorCode.providerUnavailable:
        return 'PROVIDER_UNAVAILABLE';
      case CanonicalErrorCode.taskTerminal:
        return 'TASK_TERMINAL';
      case CanonicalErrorCode.unsupportedForm:
        return 'UNSUPPORTED_FORM';
      case CanonicalErrorCode.unknown:
        return 'UNKNOWN';
    }
  }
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

// =============================================================================
// Sprint 02: Career Profile & DB-First Jobs Contracts (`profile.ts`, `jobs.ts`)
// =============================================================================

enum ContractWorkMode {
  @JsonValue('onsite')
  onsite,
  @JsonValue('hybrid')
  hybrid,
  @JsonValue('remote')
  remote,
  @JsonValue('unknown')
  unknown,
}

enum ContractSkillProficiency {
  @JsonValue('beginner')
  beginner,
  @JsonValue('intermediate')
  intermediate,
  @JsonValue('advanced')
  advanced,
  @JsonValue('unknown')
  unknown,
}

enum ContractProfileCompletenessKey {
  @JsonValue('basics')
  basics,
  @JsonValue('careerGoal')
  careerGoal,
  @JsonValue('skills')
  skills,
  @JsonValue('evidence')
  evidence,
  unknown,
}

enum ContractJobStatus {
  @JsonValue('active')
  active,
  @JsonValue('expired')
  expired,
  unknown,
}

enum ContractJobMatchTier {
  @JsonValue('high')
  high,
  @JsonValue('medium')
  medium,
  @JsonValue('low')
  low,
  @JsonValue('unknown')
  unknown,
}

@freezed
abstract class ProfileEducationItem with _$ProfileEducationItem {
  const factory ProfileEducationItem({
    required String id,
    required String school,
    required String degree,
    String? major,
    String? startDate,
    String? endDate,
  }) = _ProfileEducationItem;

  factory ProfileEducationItem.fromJson(Map<String, dynamic> json) =>
      _$ProfileEducationItemFromJson(json);
}

@freezed
abstract class ProfileLinkItem with _$ProfileLinkItem {
  const factory ProfileLinkItem({
    required String id,
    required String label,
    required String url,
  }) = _ProfileLinkItem;

  factory ProfileLinkItem.fromJson(Map<String, dynamic> json) =>
      _$ProfileLinkItemFromJson(json);
}

@freezed
abstract class ProfileBasics with _$ProfileBasics {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory ProfileBasics({
    String? fullName,
    String? contactEmail,
    String? phone,
    String? headline,
    String? location,
    String? summary,
    @Default(<ProfileEducationItem>[]) List<ProfileEducationItem> education,
    @Default(<ProfileLinkItem>[]) List<ProfileLinkItem> links,
  }) = _ProfileBasics;

  factory ProfileBasics.fromJson(Map<String, dynamic> json) =>
      _$ProfileBasicsFromJson(json);
}

@freezed
abstract class CareerGoal with _$CareerGoal {
  const factory CareerGoal({
    String? targetRole,
    @JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level,
    @Default(<String>[]) List<String> preferredLocations,
    @Default(<ContractWorkMode>[])
    @JsonKey(unknownEnumValue: ContractWorkMode.unknown)
    List<ContractWorkMode> workModes,
  }) = _CareerGoal;

  factory CareerGoal.fromJson(Map<String, dynamic> json) =>
      _$CareerGoalFromJson(json);
}

@freezed
abstract class ProfileSkillItem with _$ProfileSkillItem {
  const factory ProfileSkillItem({
    required String id,
    required String name,
    @JsonKey(unknownEnumValue: ContractSkillProficiency.unknown)
    @Default(ContractSkillProficiency.unknown)
    ContractSkillProficiency proficiency,
    @Default(<String>[]) List<String> evidenceIds,
  }) = _ProfileSkillItem;

  factory ProfileSkillItem.fromJson(Map<String, dynamic> json) =>
      _$ProfileSkillItemFromJson(json);
}

@freezed
abstract class ProfileProjectItem with _$ProfileProjectItem {
  const factory ProfileProjectItem({
    required String id,
    required String title,
    required String role,
    required String contribution,
    @Default(<String>[]) List<String> technologies,
    String? repoUrl,
    String? demoUrl,
    String? startDate,
    String? endDate,
  }) = _ProfileProjectItem;

  factory ProfileProjectItem.fromJson(Map<String, dynamic> json) =>
      _$ProfileProjectItemFromJson(json);
}

@freezed
abstract class ProfileExperienceItem with _$ProfileExperienceItem {
  const factory ProfileExperienceItem({
    required String id,
    required String company,
    required String title,
    required String achievements,
    @Default(<String>[]) List<String> technologies,
    String? startDate,
    String? endDate,
  }) = _ProfileExperienceItem;

  factory ProfileExperienceItem.fromJson(Map<String, dynamic> json) =>
      _$ProfileExperienceItemFromJson(json);
}

@freezed
abstract class ProfileCompleteness with _$ProfileCompleteness {
  const factory ProfileCompleteness({
    required int percent,
    @Default(<ContractProfileCompletenessKey>[])
    @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)
    List<ContractProfileCompletenessKey> completedKeys,
    @Default(<ContractProfileCompletenessKey>[])
    @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)
    List<ContractProfileCompletenessKey> missingKeys,
  }) = _ProfileCompleteness;

  factory ProfileCompleteness.fromJson(Map<String, dynamic> json) =>
      _$ProfileCompletenessFromJson(json);
}

@freezed
abstract class CareerProfileView with _$CareerProfileView {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory CareerProfileView({
    required String accountId,
    required int profileVersion,
    required ProfileBasics basics,
    CareerGoal? careerGoal,
    @Default(<ProfileSkillItem>[]) List<ProfileSkillItem> skills,
    @Default(<ProfileProjectItem>[]) List<ProfileProjectItem> projects,
    @Default(<ProfileExperienceItem>[]) List<ProfileExperienceItem> experiences,
    required ProfileCompleteness completeness,
    required String updatedAt,
  }) = _CareerProfileView;

  factory CareerProfileView.fromJson(Map<String, dynamic> json) =>
      _$CareerProfileViewFromJson(json);
}

@freezed
abstract class PatchProfileBasicsInput with _$PatchProfileBasicsInput {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory PatchProfileBasicsInput({
    @JsonKey(includeIfNull: false) String? fullName,
    @JsonKey(includeIfNull: false) String? contactEmail,
    @JsonKey(includeIfNull: false) String? phone,
    @JsonKey(includeIfNull: false) String? headline,
    @JsonKey(includeIfNull: false) String? location,
    @JsonKey(includeIfNull: false) String? summary,
    @JsonKey(includeIfNull: false) List<ProfileEducationItem>? education,
    @JsonKey(includeIfNull: false) List<ProfileLinkItem>? links,
  }) = _PatchProfileBasicsInput;

  factory PatchProfileBasicsInput.fromJson(Map<String, dynamic> json) =>
      _$PatchProfileBasicsInputFromJson(json);
}

@freezed
abstract class PatchProfileInput with _$PatchProfileInput {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory PatchProfileInput({
    @JsonKey(includeIfNull: false) int? expectedVersion,
    required PatchProfileBasicsInput basics,
  }) = _PatchProfileInput;

  factory PatchProfileInput.fromJson(Map<String, dynamic> json) =>
      _$PatchProfileInputFromJson(json);
}

@freezed
abstract class PatchCareerGoalInput with _$PatchCareerGoalInput {
  const factory PatchCareerGoalInput({
    @JsonKey(includeIfNull: false) int? expectedVersion,
    @JsonKey(includeIfNull: false) String? targetRole,
    @JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown)
    CareerLevel? level,
    @JsonKey(includeIfNull: false) List<String>? preferredLocations,
    @JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown)
    List<ContractWorkMode>? workModes,
  }) = _PatchCareerGoalInput;

  factory PatchCareerGoalInput.fromJson(Map<String, dynamic> json) =>
      _$PatchCareerGoalInputFromJson(json);
}

@freezed
abstract class JobMatchBadgeSummary with _$JobMatchBadgeSummary {
  const factory JobMatchBadgeSummary({
    @JsonKey(unknownEnumValue: ContractJobMatchTier.unknown)
    required ContractJobMatchTier matchTier,
    required String summaryVi,
    required bool isStale,
  }) = _JobMatchBadgeSummary;

  factory JobMatchBadgeSummary.fromJson(Map<String, dynamic> json) =>
      _$JobMatchBadgeSummaryFromJson(json);
}

@freezed
abstract class JobProvenance with _$JobProvenance {
  const factory JobProvenance({
    required String sourceKey,
    required String sourceDisplayName,
    required String canonicalUrl,
    required String firstSeenAt,
    required String lastSeenAt,
  }) = _JobProvenance;

  factory JobProvenance.fromJson(Map<String, dynamic> json) =>
      _$JobProvenanceFromJson(json);
}

@freezed
abstract class JobCardSummary with _$JobCardSummary {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory JobCardSummary({
    required String id,
    required String title,
    required String company,
    required String location,
    @JsonKey(unknownEnumValue: ContractWorkMode.unknown)
    required ContractWorkMode workMode,
    String? salaryText,
    String? employmentType,
    String? validThrough,
    @JsonKey(unknownEnumValue: ContractJobStatus.unknown)
    required ContractJobStatus status,
    required bool isSaved,
    String? savedAt,
    JobMatchBadgeSummary? matchSummary,
    required JobProvenance provenance,
  }) = _JobCardSummary;

  factory JobCardSummary.fromJson(Map<String, dynamic> json) =>
      _$JobCardSummaryFromJson(json);
}

@freezed
abstract class JobDetailView with _$JobDetailView {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory JobDetailView({
    required String id,
    required String title,
    required String company,
    required String location,
    @JsonKey(unknownEnumValue: ContractWorkMode.unknown)
    required ContractWorkMode workMode,
    String? salaryText,
    String? employmentType,
    String? validThrough,
    @JsonKey(unknownEnumValue: ContractJobStatus.unknown)
    required ContractJobStatus status,
    required bool isSaved,
    String? savedAt,
    JobMatchBadgeSummary? matchSummary,
    required JobProvenance provenance,
    String? postedAt,
    required String description,
  }) = _JobDetailView;

  factory JobDetailView.fromJson(Map<String, dynamic> json) =>
      _$JobDetailViewFromJson(json);
}

@freezed
abstract class JobsListResponse with _$JobsListResponse {
  // ignore: invalid_annotation_target
  @JsonSerializable(explicitToJson: true)
  const factory JobsListResponse({
    required List<JobCardSummary> items,
    String? nextCursor,
    required int totalCount,
  }) = _JobsListResponse;

  factory JobsListResponse.fromJson(Map<String, dynamic> json) =>
      _$JobsListResponseFromJson(json);
}

@freezed
abstract class SavedJobMutationResponse with _$SavedJobMutationResponse {
  const factory SavedJobMutationResponse({
    required String jobId,
    required bool isSaved,
    String? savedAt,
  }) = _SavedJobMutationResponse;

  factory SavedJobMutationResponse.fromJson(Map<String, dynamic> json) =>
      _$SavedJobMutationResponseFromJson(json);
}
