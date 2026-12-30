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

_ProfileEducationItem _$ProfileEducationItemFromJson(
  Map<String, dynamic> json,
) => _ProfileEducationItem(
  id: json['id'] as String,
  school: json['school'] as String,
  degree: json['degree'] as String,
  major: json['major'] as String?,
  startDate: json['startDate'] as String?,
  endDate: json['endDate'] as String?,
);

Map<String, dynamic> _$ProfileEducationItemToJson(
  _ProfileEducationItem instance,
) => <String, dynamic>{
  'id': instance.id,
  'school': instance.school,
  'degree': instance.degree,
  'major': instance.major,
  'startDate': instance.startDate,
  'endDate': instance.endDate,
};

_ProfileLinkItem _$ProfileLinkItemFromJson(Map<String, dynamic> json) =>
    _ProfileLinkItem(
      id: json['id'] as String,
      label: json['label'] as String,
      url: json['url'] as String,
    );

Map<String, dynamic> _$ProfileLinkItemToJson(_ProfileLinkItem instance) =>
    <String, dynamic>{
      'id': instance.id,
      'label': instance.label,
      'url': instance.url,
    };

_ProfileBasics _$ProfileBasicsFromJson(Map<String, dynamic> json) =>
    _ProfileBasics(
      fullName: json['fullName'] as String?,
      contactEmail: json['contactEmail'] as String?,
      phone: json['phone'] as String?,
      headline: json['headline'] as String?,
      location: json['location'] as String?,
      summary: json['summary'] as String?,
      education:
          (json['education'] as List<dynamic>?)
              ?.map(
                (e) => ProfileEducationItem.fromJson(e as Map<String, dynamic>),
              )
              .toList() ??
          const <ProfileEducationItem>[],
      links:
          (json['links'] as List<dynamic>?)
              ?.map((e) => ProfileLinkItem.fromJson(e as Map<String, dynamic>))
              .toList() ??
          const <ProfileLinkItem>[],
    );

Map<String, dynamic> _$ProfileBasicsToJson(_ProfileBasics instance) =>
    <String, dynamic>{
      'fullName': instance.fullName,
      'contactEmail': instance.contactEmail,
      'phone': instance.phone,
      'headline': instance.headline,
      'location': instance.location,
      'summary': instance.summary,
      'education': instance.education.map((e) => e.toJson()).toList(),
      'links': instance.links.map((e) => e.toJson()).toList(),
    };

_CareerGoal _$CareerGoalFromJson(Map<String, dynamic> json) => _CareerGoal(
  targetRole: json['targetRole'] as String?,
  level: $enumDecodeNullable(
    _$CareerLevelEnumMap,
    json['level'],
    unknownValue: CareerLevel.unknown,
  ),
  preferredLocations:
      (json['preferredLocations'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList() ??
      const <String>[],
  workModes:
      (json['workModes'] as List<dynamic>?)
          ?.map(
            (e) => $enumDecode(
              _$ContractWorkModeEnumMap,
              e,
              unknownValue: ContractWorkMode.unknown,
            ),
          )
          .toList() ??
      const <ContractWorkMode>[],
);

Map<String, dynamic> _$CareerGoalToJson(_CareerGoal instance) =>
    <String, dynamic>{
      'targetRole': instance.targetRole,
      'level': _$CareerLevelEnumMap[instance.level],
      'preferredLocations': instance.preferredLocations,
      'workModes': instance.workModes
          .map((e) => _$ContractWorkModeEnumMap[e]!)
          .toList(),
    };

const _$ContractWorkModeEnumMap = {
  ContractWorkMode.onsite: 'onsite',
  ContractWorkMode.hybrid: 'hybrid',
  ContractWorkMode.remote: 'remote',
  ContractWorkMode.unknown: 'unknown',
};

_ProfileSkillItem _$ProfileSkillItemFromJson(Map<String, dynamic> json) =>
    _ProfileSkillItem(
      id: json['id'] as String,
      name: json['name'] as String,
      proficiency:
          $enumDecodeNullable(
            _$ContractSkillProficiencyEnumMap,
            json['proficiency'],
            unknownValue: ContractSkillProficiency.unknown,
          ) ??
          ContractSkillProficiency.unknown,
      evidenceIds:
          (json['evidenceIds'] as List<dynamic>?)
              ?.map((e) => e as String)
              .toList() ??
          const <String>[],
    );

Map<String, dynamic> _$ProfileSkillItemToJson(_ProfileSkillItem instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'proficiency': _$ContractSkillProficiencyEnumMap[instance.proficiency]!,
      'evidenceIds': instance.evidenceIds,
    };

const _$ContractSkillProficiencyEnumMap = {
  ContractSkillProficiency.beginner: 'beginner',
  ContractSkillProficiency.intermediate: 'intermediate',
  ContractSkillProficiency.advanced: 'advanced',
  ContractSkillProficiency.unknown: 'unknown',
};

_ProfileProjectItem _$ProfileProjectItemFromJson(Map<String, dynamic> json) =>
    _ProfileProjectItem(
      id: json['id'] as String,
      title: json['title'] as String,
      role: json['role'] as String,
      contribution: json['contribution'] as String,
      technologies:
          (json['technologies'] as List<dynamic>?)
              ?.map((e) => e as String)
              .toList() ??
          const <String>[],
      repoUrl: json['repoUrl'] as String?,
      demoUrl: json['demoUrl'] as String?,
      startDate: json['startDate'] as String?,
      endDate: json['endDate'] as String?,
    );

Map<String, dynamic> _$ProfileProjectItemToJson(_ProfileProjectItem instance) =>
    <String, dynamic>{
      'id': instance.id,
      'title': instance.title,
      'role': instance.role,
      'contribution': instance.contribution,
      'technologies': instance.technologies,
      'repoUrl': instance.repoUrl,
      'demoUrl': instance.demoUrl,
      'startDate': instance.startDate,
      'endDate': instance.endDate,
    };

_ProfileExperienceItem _$ProfileExperienceItemFromJson(
  Map<String, dynamic> json,
) => _ProfileExperienceItem(
  id: json['id'] as String,
  company: json['company'] as String,
  title: json['title'] as String,
  achievements: json['achievements'] as String,
  technologies:
      (json['technologies'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList() ??
      const <String>[],
  startDate: json['startDate'] as String?,
  endDate: json['endDate'] as String?,
);

Map<String, dynamic> _$ProfileExperienceItemToJson(
  _ProfileExperienceItem instance,
) => <String, dynamic>{
  'id': instance.id,
  'company': instance.company,
  'title': instance.title,
  'achievements': instance.achievements,
  'technologies': instance.technologies,
  'startDate': instance.startDate,
  'endDate': instance.endDate,
};

_ProfileCompleteness _$ProfileCompletenessFromJson(Map<String, dynamic> json) =>
    _ProfileCompleteness(
      percent: (json['percent'] as num).toInt(),
      completedKeys:
          (json['completedKeys'] as List<dynamic>?)
              ?.map(
                (e) => $enumDecode(
                  _$ContractProfileCompletenessKeyEnumMap,
                  e,
                  unknownValue: ContractProfileCompletenessKey.unknown,
                ),
              )
              .toList() ??
          const <ContractProfileCompletenessKey>[],
      missingKeys:
          (json['missingKeys'] as List<dynamic>?)
              ?.map(
                (e) => $enumDecode(
                  _$ContractProfileCompletenessKeyEnumMap,
                  e,
                  unknownValue: ContractProfileCompletenessKey.unknown,
                ),
              )
              .toList() ??
          const <ContractProfileCompletenessKey>[],
    );

Map<String, dynamic> _$ProfileCompletenessToJson(
  _ProfileCompleteness instance,
) => <String, dynamic>{
  'percent': instance.percent,
  'completedKeys': instance.completedKeys
      .map((e) => _$ContractProfileCompletenessKeyEnumMap[e]!)
      .toList(),
  'missingKeys': instance.missingKeys
      .map((e) => _$ContractProfileCompletenessKeyEnumMap[e]!)
      .toList(),
};

const _$ContractProfileCompletenessKeyEnumMap = {
  ContractProfileCompletenessKey.basics: 'basics',
  ContractProfileCompletenessKey.careerGoal: 'careerGoal',
  ContractProfileCompletenessKey.skills: 'skills',
  ContractProfileCompletenessKey.evidence: 'evidence',
  ContractProfileCompletenessKey.unknown: 'unknown',
};

_CareerProfileView _$CareerProfileViewFromJson(Map<String, dynamic> json) =>
    _CareerProfileView(
      accountId: json['accountId'] as String,
      profileVersion: (json['profileVersion'] as num).toInt(),
      basics: ProfileBasics.fromJson(json['basics'] as Map<String, dynamic>),
      careerGoal: json['careerGoal'] == null
          ? null
          : CareerGoal.fromJson(json['careerGoal'] as Map<String, dynamic>),
      skills:
          (json['skills'] as List<dynamic>?)
              ?.map((e) => ProfileSkillItem.fromJson(e as Map<String, dynamic>))
              .toList() ??
          const <ProfileSkillItem>[],
      projects:
          (json['projects'] as List<dynamic>?)
              ?.map(
                (e) => ProfileProjectItem.fromJson(e as Map<String, dynamic>),
              )
              .toList() ??
          const <ProfileProjectItem>[],
      experiences:
          (json['experiences'] as List<dynamic>?)
              ?.map(
                (e) =>
                    ProfileExperienceItem.fromJson(e as Map<String, dynamic>),
              )
              .toList() ??
          const <ProfileExperienceItem>[],
      completeness: ProfileCompleteness.fromJson(
        json['completeness'] as Map<String, dynamic>,
      ),
      updatedAt: json['updatedAt'] as String,
    );

Map<String, dynamic> _$CareerProfileViewToJson(_CareerProfileView instance) =>
    <String, dynamic>{
      'accountId': instance.accountId,
      'profileVersion': instance.profileVersion,
      'basics': instance.basics.toJson(),
      'careerGoal': instance.careerGoal?.toJson(),
      'skills': instance.skills.map((e) => e.toJson()).toList(),
      'projects': instance.projects.map((e) => e.toJson()).toList(),
      'experiences': instance.experiences.map((e) => e.toJson()).toList(),
      'completeness': instance.completeness.toJson(),
      'updatedAt': instance.updatedAt,
    };

_PatchProfileBasicsInput _$PatchProfileBasicsInputFromJson(
  Map<String, dynamic> json,
) => _PatchProfileBasicsInput(
  fullName: json['fullName'] as String?,
  contactEmail: json['contactEmail'] as String?,
  phone: json['phone'] as String?,
  headline: json['headline'] as String?,
  location: json['location'] as String?,
  summary: json['summary'] as String?,
  education: (json['education'] as List<dynamic>?)
      ?.map((e) => ProfileEducationItem.fromJson(e as Map<String, dynamic>))
      .toList(),
  links: (json['links'] as List<dynamic>?)
      ?.map((e) => ProfileLinkItem.fromJson(e as Map<String, dynamic>))
      .toList(),
);

Map<String, dynamic> _$PatchProfileBasicsInputToJson(
  _PatchProfileBasicsInput instance,
) => <String, dynamic>{
  'fullName': ?instance.fullName,
  'contactEmail': ?instance.contactEmail,
  'phone': ?instance.phone,
  'headline': ?instance.headline,
  'location': ?instance.location,
  'summary': ?instance.summary,
  'education': ?instance.education?.map((e) => e.toJson()).toList(),
  'links': ?instance.links?.map((e) => e.toJson()).toList(),
};

_PatchProfileInput _$PatchProfileInputFromJson(Map<String, dynamic> json) =>
    _PatchProfileInput(
      expectedVersion: (json['expectedVersion'] as num?)?.toInt(),
      basics: PatchProfileBasicsInput.fromJson(
        json['basics'] as Map<String, dynamic>,
      ),
    );

Map<String, dynamic> _$PatchProfileInputToJson(_PatchProfileInput instance) =>
    <String, dynamic>{
      'expectedVersion': ?instance.expectedVersion,
      'basics': instance.basics.toJson(),
    };

_PatchCareerGoalInput _$PatchCareerGoalInputFromJson(
  Map<String, dynamic> json,
) => _PatchCareerGoalInput(
  expectedVersion: (json['expectedVersion'] as num?)?.toInt(),
  targetRole: json['targetRole'] as String?,
  level: $enumDecodeNullable(
    _$CareerLevelEnumMap,
    json['level'],
    unknownValue: CareerLevel.unknown,
  ),
  preferredLocations: (json['preferredLocations'] as List<dynamic>?)
      ?.map((e) => e as String)
      .toList(),
  workModes: (json['workModes'] as List<dynamic>?)
      ?.map(
        (e) => $enumDecode(
          _$ContractWorkModeEnumMap,
          e,
          unknownValue: ContractWorkMode.unknown,
        ),
      )
      .toList(),
);

Map<String, dynamic> _$PatchCareerGoalInputToJson(
  _PatchCareerGoalInput instance,
) => <String, dynamic>{
  'expectedVersion': ?instance.expectedVersion,
  'targetRole': ?instance.targetRole,
  'level': ?_$CareerLevelEnumMap[instance.level],
  'preferredLocations': ?instance.preferredLocations,
  'workModes': ?instance.workModes
      ?.map((e) => _$ContractWorkModeEnumMap[e]!)
      .toList(),
};

_JobMatchBadgeSummary _$JobMatchBadgeSummaryFromJson(
  Map<String, dynamic> json,
) => _JobMatchBadgeSummary(
  matchTier: $enumDecode(
    _$ContractJobMatchTierEnumMap,
    json['matchTier'],
    unknownValue: ContractJobMatchTier.unknown,
  ),
  summaryVi: json['summaryVi'] as String,
  isStale: json['isStale'] as bool,
);

Map<String, dynamic> _$JobMatchBadgeSummaryToJson(
  _JobMatchBadgeSummary instance,
) => <String, dynamic>{
  'matchTier': _$ContractJobMatchTierEnumMap[instance.matchTier]!,
  'summaryVi': instance.summaryVi,
  'isStale': instance.isStale,
};

const _$ContractJobMatchTierEnumMap = {
  ContractJobMatchTier.high: 'high',
  ContractJobMatchTier.medium: 'medium',
  ContractJobMatchTier.low: 'low',
  ContractJobMatchTier.unknown: 'unknown',
};

_JobProvenance _$JobProvenanceFromJson(Map<String, dynamic> json) =>
    _JobProvenance(
      sourceKey: json['sourceKey'] as String,
      sourceDisplayName: json['sourceDisplayName'] as String,
      canonicalUrl: json['canonicalUrl'] as String,
      firstSeenAt: json['firstSeenAt'] as String,
      lastSeenAt: json['lastSeenAt'] as String,
    );

Map<String, dynamic> _$JobProvenanceToJson(_JobProvenance instance) =>
    <String, dynamic>{
      'sourceKey': instance.sourceKey,
      'sourceDisplayName': instance.sourceDisplayName,
      'canonicalUrl': instance.canonicalUrl,
      'firstSeenAt': instance.firstSeenAt,
      'lastSeenAt': instance.lastSeenAt,
    };

_JobCardSummary _$JobCardSummaryFromJson(Map<String, dynamic> json) =>
    _JobCardSummary(
      id: json['id'] as String,
      title: json['title'] as String,
      company: json['company'] as String,
      location: json['location'] as String,
      workMode: $enumDecode(
        _$ContractWorkModeEnumMap,
        json['workMode'],
        unknownValue: ContractWorkMode.unknown,
      ),
      salaryText: json['salaryText'] as String?,
      employmentType: json['employmentType'] as String?,
      validThrough: json['validThrough'] as String?,
      status: $enumDecode(
        _$ContractJobStatusEnumMap,
        json['status'],
        unknownValue: ContractJobStatus.unknown,
      ),
      isSaved: json['isSaved'] as bool,
      savedAt: json['savedAt'] as String?,
      matchSummary: json['matchSummary'] == null
          ? null
          : JobMatchBadgeSummary.fromJson(
              json['matchSummary'] as Map<String, dynamic>,
            ),
      provenance: JobProvenance.fromJson(
        json['provenance'] as Map<String, dynamic>,
      ),
    );

Map<String, dynamic> _$JobCardSummaryToJson(_JobCardSummary instance) =>
    <String, dynamic>{
      'id': instance.id,
      'title': instance.title,
      'company': instance.company,
      'location': instance.location,
      'workMode': _$ContractWorkModeEnumMap[instance.workMode]!,
      'salaryText': instance.salaryText,
      'employmentType': instance.employmentType,
      'validThrough': instance.validThrough,
      'status': _$ContractJobStatusEnumMap[instance.status]!,
      'isSaved': instance.isSaved,
      'savedAt': instance.savedAt,
      'matchSummary': instance.matchSummary?.toJson(),
      'provenance': instance.provenance.toJson(),
    };

const _$ContractJobStatusEnumMap = {
  ContractJobStatus.active: 'active',
  ContractJobStatus.expired: 'expired',
  ContractJobStatus.unknown: 'unknown',
};

_JobDetailView _$JobDetailViewFromJson(Map<String, dynamic> json) =>
    _JobDetailView(
      id: json['id'] as String,
      title: json['title'] as String,
      company: json['company'] as String,
      location: json['location'] as String,
      workMode: $enumDecode(
        _$ContractWorkModeEnumMap,
        json['workMode'],
        unknownValue: ContractWorkMode.unknown,
      ),
      salaryText: json['salaryText'] as String?,
      employmentType: json['employmentType'] as String?,
      validThrough: json['validThrough'] as String?,
      status: $enumDecode(
        _$ContractJobStatusEnumMap,
        json['status'],
        unknownValue: ContractJobStatus.unknown,
      ),
      isSaved: json['isSaved'] as bool,
      savedAt: json['savedAt'] as String?,
      matchSummary: json['matchSummary'] == null
          ? null
          : JobMatchBadgeSummary.fromJson(
              json['matchSummary'] as Map<String, dynamic>,
            ),
      provenance: JobProvenance.fromJson(
        json['provenance'] as Map<String, dynamic>,
      ),
      postedAt: json['postedAt'] as String?,
      description: json['description'] as String,
    );

Map<String, dynamic> _$JobDetailViewToJson(_JobDetailView instance) =>
    <String, dynamic>{
      'id': instance.id,
      'title': instance.title,
      'company': instance.company,
      'location': instance.location,
      'workMode': _$ContractWorkModeEnumMap[instance.workMode]!,
      'salaryText': instance.salaryText,
      'employmentType': instance.employmentType,
      'validThrough': instance.validThrough,
      'status': _$ContractJobStatusEnumMap[instance.status]!,
      'isSaved': instance.isSaved,
      'savedAt': instance.savedAt,
      'matchSummary': instance.matchSummary?.toJson(),
      'provenance': instance.provenance.toJson(),
      'postedAt': instance.postedAt,
      'description': instance.description,
    };

_JobsListResponse _$JobsListResponseFromJson(Map<String, dynamic> json) =>
    _JobsListResponse(
      items: (json['items'] as List<dynamic>)
          .map((e) => JobCardSummary.fromJson(e as Map<String, dynamic>))
          .toList(),
      nextCursor: json['nextCursor'] as String?,
      totalCount: (json['totalCount'] as num).toInt(),
    );

Map<String, dynamic> _$JobsListResponseToJson(_JobsListResponse instance) =>
    <String, dynamic>{
      'items': instance.items.map((e) => e.toJson()).toList(),
      'nextCursor': instance.nextCursor,
      'totalCount': instance.totalCount,
    };

_SavedJobMutationResponse _$SavedJobMutationResponseFromJson(
  Map<String, dynamic> json,
) => _SavedJobMutationResponse(
  jobId: json['jobId'] as String,
  isSaved: json['isSaved'] as bool,
  savedAt: json['savedAt'] as String?,
);

Map<String, dynamic> _$SavedJobMutationResponseToJson(
  _SavedJobMutationResponse instance,
) => <String, dynamic>{
  'jobId': instance.jobId,
  'isSaved': instance.isSaved,
  'savedAt': instance.savedAt,
};
