import 'package:flutter/foundation.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';

enum ProfileProficiency {
  beginner,
  intermediate,
  advanced,
  unknown;

  String get labelVi {
    switch (this) {
      case ProfileProficiency.beginner:
        return AzyncLocalizationsVi.profileProficiencyBeginner;
      case ProfileProficiency.intermediate:
        return AzyncLocalizationsVi.profileProficiencyIntermediate;
      case ProfileProficiency.advanced:
        return AzyncLocalizationsVi.profileProficiencyAdvanced;
      case ProfileProficiency.unknown:
        return AzyncLocalizationsVi.profileProficiencyUnknown;
    }
  }
}

enum ProfileTargetLevel {
  intern,
  fresher,
  junior,
  unknown;

  String get labelVi {
    switch (this) {
      case ProfileTargetLevel.intern:
        return AzyncLocalizationsVi.profileLevelIntern;
      case ProfileTargetLevel.fresher:
        return AzyncLocalizationsVi.profileLevelFresher;
      case ProfileTargetLevel.junior:
        return AzyncLocalizationsVi.profileLevelJunior;
      case ProfileTargetLevel.unknown:
        return AzyncLocalizationsVi.profileLevelUnknown;
    }
  }
}

enum ProfileWorkMode {
  onsite,
  hybrid,
  remote,
  unknown;

  String get labelVi {
    switch (this) {
      case ProfileWorkMode.onsite:
        return AzyncLocalizationsVi.profileWorkModeOnsite;
      case ProfileWorkMode.hybrid:
        return AzyncLocalizationsVi.profileWorkModeHybrid;
      case ProfileWorkMode.remote:
        return AzyncLocalizationsVi.profileWorkModeRemote;
      case ProfileWorkMode.unknown:
        return AzyncLocalizationsVi.profileWorkModeUnknown;
    }
  }
}

enum ProfileMissingItem {
  fullName,
  careerGoal,
  minimumSkills,
  evidence;

  String get labelVi {
    switch (this) {
      case ProfileMissingItem.fullName:
        return AzyncLocalizationsVi.profileMissingFullName;
      case ProfileMissingItem.careerGoal:
        return AzyncLocalizationsVi.profileMissingGoal;
      case ProfileMissingItem.minimumSkills:
        return AzyncLocalizationsVi.profileMissingSkills;
      case ProfileMissingItem.evidence:
        return AzyncLocalizationsVi.profileMissingEvidence;
    }
  }
}

@immutable
class ProfileCompletenessUi {
  const ProfileCompletenessUi({
    required this.scorePercent,
    required this.missingItems,
  });

  final int scorePercent;
  final List<ProfileMissingItem> missingItems;

  bool get isComplete => missingItems.isEmpty && scorePercent >= 100;
}

@immutable
class CareerGoalUi {
  const CareerGoalUi({
    required this.targetRole,
    required this.targetLevel,
    this.preferredWorkMode = ProfileWorkMode.unknown,
    this.preferredLocation,
  });

  final String targetRole;
  final ProfileTargetLevel targetLevel;
  final ProfileWorkMode preferredWorkMode;
  final String? preferredLocation;

  CareerGoalUi copyWith({
    String? targetRole,
    ProfileTargetLevel? targetLevel,
    ProfileWorkMode? preferredWorkMode,
    String? preferredLocation,
  }) {
    return CareerGoalUi(
      targetRole: targetRole ?? this.targetRole,
      targetLevel: targetLevel ?? this.targetLevel,
      preferredWorkMode: preferredWorkMode ?? this.preferredWorkMode,
      preferredLocation: preferredLocation ?? this.preferredLocation,
    );
  }
}

@immutable
class ProfileSkillUi {
  const ProfileSkillUi({
    required this.id,
    required this.name,
    this.proficiency = ProfileProficiency.unknown,
    this.evidenceIds = const <String>[],
  });

  final String id;
  final String name;
  final ProfileProficiency proficiency;
  final List<String> evidenceIds;

  ProfileSkillUi copyWith({
    String? id,
    String? name,
    ProfileProficiency? proficiency,
    List<String>? evidenceIds,
  }) {
    return ProfileSkillUi(
      id: id ?? this.id,
      name: name ?? this.name,
      proficiency: proficiency ?? this.proficiency,
      evidenceIds: evidenceIds ?? this.evidenceIds,
    );
  }
}

@immutable
class ProfileProjectUi {
  const ProfileProjectUi({
    required this.id,
    required this.name,
    this.role,
    required this.contribution,
    this.techTags = const <String>[],
    this.repoUrl,
    this.startDate,
    this.endDate,
  });

  final String id;
  final String name;
  final String? role;
  final String contribution;
  final List<String> techTags;
  final String? repoUrl;
  final String? startDate;
  final String? endDate;
}

@immutable
class ProfileExperienceUi {
  const ProfileExperienceUi({
    required this.id,
    required this.organization,
    required this.title,
    this.summary,
    this.startDate,
    this.endDate,
  });

  final String id;
  final String organization;
  final String title;
  final String? summary;
  final String? startDate;
  final String? endDate;
}

@immutable
class ProfileEvidenceOption {
  const ProfileEvidenceOption({
    required this.id,
    required this.title,
    required this.kindLabel,
  });

  final String id;
  final String title;
  final String kindLabel;
}

@immutable
class ProfileBasicsFormData {
  const ProfileBasicsFormData({
    required this.fullName,
    this.headline,
    this.location,
    this.contactEmail,
    this.phone,
    this.school,
    this.major,
    this.graduationYear,
    this.portfolioUrl,
    required this.targetRole,
    required this.targetLevel,
    required this.preferredWorkMode,
  });

  final String fullName;
  final String? headline;
  final String? location;
  final String? contactEmail;
  final String? phone;
  final String? school;
  final String? major;
  final int? graduationYear;
  final String? portfolioUrl;
  final String targetRole;
  final ProfileTargetLevel targetLevel;
  final ProfileWorkMode preferredWorkMode;
}

@immutable
class CareerProfileUiState {
  const CareerProfileUiState({
    this.fullName,
    this.headline,
    this.location,
    this.contactEmail,
    this.phone,
    this.school,
    this.major,
    this.graduationYear,
    this.portfolioUrl,
    this.goal,
    this.skills = const <ProfileSkillUi>[],
    this.projects = const <ProfileProjectUi>[],
    this.experiences = const <ProfileExperienceUi>[],
    this.version = 0,
    this.isLoading = false,
    this.isSaving = false,
    this.errorMessage,
    this.conflictMessage,
  });

  final String? fullName;
  final String? headline;
  final String? location;
  final String? contactEmail;
  final String? phone;
  final String? school;
  final String? major;
  final int? graduationYear;
  final String? portfolioUrl;
  final CareerGoalUi? goal;
  final List<ProfileSkillUi> skills;
  final List<ProfileProjectUi> projects;
  final List<ProfileExperienceUi> experiences;
  final int version;
  final bool isLoading;
  final bool isSaving;
  final String? errorMessage;
  final String? conflictMessage;

  ProfileCompletenessUi get completeness => computeProfileCompletenessUi(this);

  List<ProfileEvidenceOption> get evidenceOptions => <ProfileEvidenceOption>[
        ...projects.map(
          (p) => ProfileEvidenceOption(
            id: p.id,
            title: p.name,
            kindLabel: AzyncLocalizationsVi.profileProjectsTitle,
          ),
        ),
        ...experiences.map(
          (e) => ProfileEvidenceOption(
            id: e.id,
            title: '${e.title} · ${e.organization}',
            kindLabel: AzyncLocalizationsVi.profileExperiencesTitle,
          ),
        ),
      ];
}

ProfileCompletenessUi computeProfileCompletenessUi(
  CareerProfileUiState state,
) {
  final missing = <ProfileMissingItem>[];
  var score = 0;

  if ((state.fullName ?? '').trim().isNotEmpty) {
    score += 25;
  } else {
    missing.add(ProfileMissingItem.fullName);
  }

  if (state.goal != null &&
      (state.goal!.targetRole.trim().isNotEmpty ||
          state.goal!.targetLevel != ProfileTargetLevel.unknown)) {
    score += 25;
  } else {
    missing.add(ProfileMissingItem.careerGoal);
  }

  if (state.skills.length >= 3) {
    score += 25;
  } else {
    missing.add(ProfileMissingItem.minimumSkills);
  }

  if (state.projects.isNotEmpty || state.experiences.isNotEmpty) {
    score += 25;
  } else {
    missing.add(ProfileMissingItem.evidence);
  }

  return ProfileCompletenessUi(
    scorePercent: score,
    missingItems: missing,
  );
}
