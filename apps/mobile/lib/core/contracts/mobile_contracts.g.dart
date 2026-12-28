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

_OnboardingCareerGoal _$OnboardingCareerGoalFromJson(
  Map<String, dynamic> json,
) => _OnboardingCareerGoal(
  targetRole: json['targetRole'] as String?,
  level: $enumDecodeNullable(
    _$CareerLevelEnumMap,
    json['level'],
    unknownValue: CareerLevel.unknown,
  ),
  location: json['location'] as String?,
);

Map<String, dynamic> _$OnboardingCareerGoalToJson(
  _OnboardingCareerGoal instance,
) => <String, dynamic>{
  'targetRole': instance.targetRole,
  'level': _$CareerLevelEnumMap[instance.level],
  'location': instance.location,
};

const _$CareerLevelEnumMap = {
  CareerLevel.intern: 'intern',
  CareerLevel.fresher: 'fresher',
  CareerLevel.junior: 'junior',
  CareerLevel.unknown: 'unknown',
};

_OnboardingCareerContext _$OnboardingCareerContextFromJson(
  Map<String, dynamic> json,
) => _OnboardingCareerContext(
  skills:
      (json['skills'] as List<dynamic>?)?.map((e) => e as String).toList() ??
      const <String>[],
  summaryNote: json['summaryNote'] as String?,
);

Map<String, dynamic> _$OnboardingCareerContextToJson(
  _OnboardingCareerContext instance,
) => <String, dynamic>{
  'skills': instance.skills,
  'summaryNote': instance.summaryNote,
};

_OnboardingAgentDraft _$OnboardingAgentDraftFromJson(
  Map<String, dynamic> json,
) => _OnboardingAgentDraft(
  targetRole: json['targetRole'] as String?,
  location: json['location'] as String?,
  level: $enumDecodeNullable(
    _$CareerLevelEnumMap,
    json['level'],
    unknownValue: CareerLevel.unknown,
  ),
  preferredDailyTime: json['preferredDailyTime'] as String?,
  scheduleConsentDraft: json['scheduleConsentDraft'] as bool? ?? false,
);

Map<String, dynamic> _$OnboardingAgentDraftToJson(
  _OnboardingAgentDraft instance,
) => <String, dynamic>{
  'targetRole': instance.targetRole,
  'location': instance.location,
  'level': _$CareerLevelEnumMap[instance.level],
  'preferredDailyTime': instance.preferredDailyTime,
  'scheduleConsentDraft': instance.scheduleConsentDraft,
};

_OnboardingStateView _$OnboardingStateViewFromJson(Map<String, dynamic> json) =>
    _OnboardingStateView(
      currentStep: $enumDecode(
        _$OnboardingStepEnumMap,
        json['currentStep'],
        unknownValue: OnboardingStep.unknown,
      ),
      isCompleted: json['isCompleted'] as bool,
      completedAt: json['completedAt'] as String?,
      skippedSteps:
          (json['skippedSteps'] as List<dynamic>?)
              ?.map(
                (e) => $enumDecode(
                  _$OnboardingStepEnumMap,
                  e,
                  unknownValue: OnboardingStep.unknown,
                ),
              )
              .toList() ??
          const <OnboardingStep>[],
      careerGoal: json['careerGoal'] == null
          ? null
          : OnboardingCareerGoal.fromJson(
              json['careerGoal'] as Map<String, dynamic>,
            ),
      careerContext: json['careerContext'] == null
          ? null
          : OnboardingCareerContext.fromJson(
              json['careerContext'] as Map<String, dynamic>,
            ),
      agentDraft: json['agentDraft'] == null
          ? null
          : OnboardingAgentDraft.fromJson(
              json['agentDraft'] as Map<String, dynamic>,
            ),
      notificationChoice:
          $enumDecodeNullable(
            _$NotificationOnboardingChoiceEnumMap,
            json['notificationChoice'],
            unknownValue: NotificationOnboardingChoice.unknown,
          ) ??
          NotificationOnboardingChoice.unset,
      version: (json['version'] as num?)?.toInt() ?? 0,
      updatedAt: json['updatedAt'] as String?,
    );

Map<String, dynamic> _$OnboardingStateViewToJson(
  _OnboardingStateView instance,
) => <String, dynamic>{
  'currentStep': _$OnboardingStepEnumMap[instance.currentStep]!,
  'isCompleted': instance.isCompleted,
  'completedAt': instance.completedAt,
  'skippedSteps': instance.skippedSteps
      .map((e) => _$OnboardingStepEnumMap[e]!)
      .toList(),
  'careerGoal': instance.careerGoal?.toJson(),
  'careerContext': instance.careerContext?.toJson(),
  'agentDraft': instance.agentDraft?.toJson(),
  'notificationChoice':
      _$NotificationOnboardingChoiceEnumMap[instance.notificationChoice]!,
  'version': instance.version,
  'updatedAt': instance.updatedAt,
};

const _$OnboardingStepEnumMap = {
  OnboardingStep.welcome: 'E03',
  OnboardingStep.careerGoal: 'E03B',
  OnboardingStep.careerContext: 'E03C',
  OnboardingStep.agentSetupPrompt: 'E03D',
  OnboardingStep.agentSetup: 'A04',
  OnboardingStep.notificationPermission: 'E03E',
  OnboardingStep.ready: 'E03F',
  OnboardingStep.completed: 'COMPLETED',
  OnboardingStep.unknown: 'unknown',
};

const _$NotificationOnboardingChoiceEnumMap = {
  NotificationOnboardingChoice.unset: 'unset',
  NotificationOnboardingChoice.granted: 'granted',
  NotificationOnboardingChoice.skipped: 'skipped',
  NotificationOnboardingChoice.unknown: 'unknown',
};

_PatchOnboardingInput _$PatchOnboardingInputFromJson(
  Map<String, dynamic> json,
) => _PatchOnboardingInput(
  nextStep: $enumDecode(_$OnboardingStepEnumMap, json['nextStep']),
  markSkippedStep: $enumDecodeNullable(
    _$OnboardingStepEnumMap,
    json['markSkippedStep'],
  ),
  careerGoal: json['careerGoal'] == null
      ? null
      : OnboardingCareerGoal.fromJson(
          json['careerGoal'] as Map<String, dynamic>,
        ),
  careerContext: json['careerContext'] == null
      ? null
      : OnboardingCareerContext.fromJson(
          json['careerContext'] as Map<String, dynamic>,
        ),
  agentDraft: json['agentDraft'] == null
      ? null
      : OnboardingAgentDraft.fromJson(
          json['agentDraft'] as Map<String, dynamic>,
        ),
  notificationChoice: $enumDecodeNullable(
    _$NotificationOnboardingChoiceEnumMap,
    json['notificationChoice'],
  ),
  expectedVersion: (json['expectedVersion'] as num?)?.toInt(),
);

Map<String, dynamic> _$PatchOnboardingInputToJson(
  _PatchOnboardingInput instance,
) => <String, dynamic>{
  'nextStep': _$OnboardingStepEnumMap[instance.nextStep]!,
  'markSkippedStep': ?_$OnboardingStepEnumMap[instance.markSkippedStep],
  'careerGoal': ?instance.careerGoal?.toJson(),
  'careerContext': ?instance.careerContext?.toJson(),
  'agentDraft': ?instance.agentDraft?.toJson(),
  'notificationChoice':
      ?_$NotificationOnboardingChoiceEnumMap[instance.notificationChoice],
  'expectedVersion': ?instance.expectedVersion,
};

_MeProfileResponse _$MeProfileResponseFromJson(Map<String, dynamic> json) =>
    _MeProfileResponse(
      userId: json['userId'] as String,
      accountId: json['accountId'] as String,
      accountEpoch: (json['accountEpoch'] as num).toInt(),
      email: json['email'] as String,
      emailVerified: json['emailVerified'] as bool,
      displayName: json['displayName'] as String,
      role: json['role'] as String,
      onboarding: OnboardingStateView.fromJson(
        json['onboarding'] as Map<String, dynamic>,
      ),
    );

Map<String, dynamic> _$MeProfileResponseToJson(_MeProfileResponse instance) =>
    <String, dynamic>{
      'userId': instance.userId,
      'accountId': instance.accountId,
      'accountEpoch': instance.accountEpoch,
      'email': instance.email,
      'emailVerified': instance.emailVerified,
      'displayName': instance.displayName,
      'role': instance.role,
      'onboarding': instance.onboarding.toJson(),
    };
