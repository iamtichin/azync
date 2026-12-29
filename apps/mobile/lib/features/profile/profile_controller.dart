import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/profile_repository.dart';

class ProfileController extends StateNotifier<CareerProfileUiState> {
  ProfileController({
    required this.repository,
    required this.readEpoch,
  }) : super(const CareerProfileUiState());

  final ProfileRepository repository;
  final AccountEpochState Function() readEpoch;
  CareerProfileView? _lastView;
  int _mutationSeq = 0;

  void resetForEpochChange() {
    _lastView = null;
    state = const CareerProfileUiState();
  }

  Future<void> loadProfile() async {
    state = CareerProfileUiState(
      fullName: state.fullName,
      headline: state.headline,
      location: state.location,
      contactEmail: state.contactEmail,
      phone: state.phone,
      school: state.school,
      major: state.major,
      graduationYear: state.graduationYear,
      portfolioUrl: state.portfolioUrl,
      goal: state.goal,
      skills: state.skills,
      projects: state.projects,
      experiences: state.experiences,
      version: state.version,
      isLoading: true,
    );

    try {
      final result = await repository.fetchProfile();
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      state = CareerProfileUiState(
        fullName: state.fullName,
        headline: state.headline,
        location: state.location,
        contactEmail: state.contactEmail,
        phone: state.phone,
        school: state.school,
        major: state.major,
        graduationYear: state.graduationYear,
        portfolioUrl: state.portfolioUrl,
        goal: state.goal,
        skills: state.skills,
        projects: state.projects,
        experiences: state.experiences,
        version: state.version,
        errorMessage: _localizeError(err),
      );
    }
  }

  Future<bool> saveBasicsAndGoal(ProfileBasicsFormData form) async {
    if (!readEpoch().isAuthenticated) return false;
    final expectedVersion = state.version > 0 ? state.version : null;
    state = _copySaving(true);

    try {
      final existingEdu = _lastView?.basics.education ?? const <ProfileEducationItem>[];
      final existingLinks = _lastView?.basics.links ?? const <ProfileLinkItem>[];

      final nextEducation = (form.school ?? '').trim().isNotEmpty
          ? <ProfileEducationItem>[
              ProfileEducationItem(
                id: existingEdu.isNotEmpty ? existingEdu.first.id : 'edu_primary',
                school: form.school!.trim(),
                degree: existingEdu.isNotEmpty ? existingEdu.first.degree : 'Cử nhân',
                major: form.major,
                startDate: existingEdu.isNotEmpty ? existingEdu.first.startDate : null,
                endDate: form.graduationYear != null
                    ? '${form.graduationYear}-06-30'
                    : (existingEdu.isNotEmpty ? existingEdu.first.endDate : null),
              ),
              ...existingEdu.skip(1),
            ]
          : existingEdu;

      final nextLinks = (form.portfolioUrl ?? '').trim().isNotEmpty
          ? <ProfileLinkItem>[
              ProfileLinkItem(
                id: existingLinks.isNotEmpty ? existingLinks.first.id : 'lnk_primary',
                label: existingLinks.isNotEmpty ? existingLinks.first.label : 'Portfolio',
                url: form.portfolioUrl!.trim(),
              ),
              ...existingLinks.skip(1),
            ]
          : existingLinks;

      final basicsResult = await repository.patchBasics(
        input: PatchProfileInput(
          expectedVersion: expectedVersion,
          basics: PatchProfileBasicsInput(
            fullName: form.fullName,
            contactEmail: form.contactEmail,
            phone: form.phone,
            headline: form.headline,
            location: form.location,
            education: nextEducation,
            links: nextLinks,
          ),
        ),
        idempotencyKey: 'profile_basics_${++_mutationSeq}',
      );
      if (basicsResult.isStale || basicsResult.data == null) return false;
      _applyView(basicsResult.data!);

      final goalVersion = basicsResult.data!.profileVersion;
      final goalResult = await repository.patchGoal(
        input: PatchCareerGoalInput(
          expectedVersion: goalVersion,
          targetRole: form.targetRole.trim().isEmpty ? null : form.targetRole.trim(),
          level: _toCareerLevel(form.targetLevel),
          workModes: <ContractWorkMode>[_toContractWorkMode(form.preferredWorkMode)],
        ),
        idempotencyKey: 'profile_goal_${++_mutationSeq}',
      );
      if (goalResult.isStale || goalResult.data == null) return false;
      _applyView(goalResult.data!);
      return true;
    } catch (err) {
      _handleMutationError(err);
      return false;
    }
  }

  Future<void> saveSkill(ProfileSkillUi skill) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    final exists = state.skills.any((s) => s.id == skill.id);
    state = _copySaving(true);

    try {
      final body = <String, dynamic>{
        'expectedVersion': ?expectedVersion,
        'name': skill.name,
        'proficiency': skill.proficiency.name,
        'evidenceIds': skill.evidenceIds,
      };
      final result = exists
          ? await repository.updateSkill(
              skillId: skill.id,
              body: body,
              idempotencyKey: 'skill_upd_${skill.id}',
            )
          : await repository.createSkill(
              body: body,
              idempotencyKey: 'skill_add_${skill.id}',
            );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  Future<void> deleteSkill(String skillId) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    state = _copySaving(true);
    try {
      final result = await repository.deleteSkill(
        skillId: skillId,
        expectedVersion: expectedVersion,
        idempotencyKey: 'skill_del_$skillId',
      );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  Future<void> saveProject(ProfileProjectUi project) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    final exists = state.projects.any((p) => p.id == project.id);
    state = _copySaving(true);

    try {
      final body = <String, dynamic>{
        'expectedVersion': ?expectedVersion,
        'title': project.name,
        'role': (project.role ?? '').trim().isNotEmpty
            ? project.role!.trim()
            : 'Contributor',
        'contribution': project.contribution,
        'technologies': project.techTags,
        'repoUrl': project.repoUrl,
        'startDate': project.startDate,
        'endDate': project.endDate,
      };
      final result = exists
          ? await repository.updateProject(
              projectId: project.id,
              body: body,
              idempotencyKey: 'proj_upd_${project.id}',
            )
          : await repository.createProject(
              body: body,
              idempotencyKey: 'proj_add_${project.id}',
            );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  Future<void> deleteProject(String projectId) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    state = _copySaving(true);
    try {
      final result = await repository.deleteProject(
        projectId: projectId,
        expectedVersion: expectedVersion,
        idempotencyKey: 'proj_del_$projectId',
      );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  Future<void> saveExperience(ProfileExperienceUi exp) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    final exists = state.experiences.any((e) => e.id == exp.id);
    state = _copySaving(true);

    try {
      final body = <String, dynamic>{
        'expectedVersion': ?expectedVersion,
        'company': exp.organization,
        'title': exp.title,
        'achievements': (exp.summary ?? '').trim().isNotEmpty
            ? exp.summary!.trim()
            : exp.title,
        'technologies': const <String>[],
        'startDate': exp.startDate,
        'endDate': exp.endDate,
      };
      final result = exists
          ? await repository.updateExperience(
              experienceId: exp.id,
              body: body,
              idempotencyKey: 'exp_upd_${exp.id}',
            )
          : await repository.createExperience(
              body: body,
              idempotencyKey: 'exp_add_${exp.id}',
            );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  Future<void> deleteExperience(String experienceId) async {
    if (!readEpoch().isAuthenticated) return;
    final expectedVersion = state.version > 0 ? state.version : null;
    state = _copySaving(true);
    try {
      final result = await repository.deleteExperience(
        experienceId: experienceId,
        expectedVersion: expectedVersion,
        idempotencyKey: 'exp_del_$experienceId',
      );
      if (result.isStale || result.data == null) return;
      _applyView(result.data!);
    } catch (err) {
      _handleMutationError(err);
    }
  }

  void _applyView(CareerProfileView view) {
    _lastView = view;
    final firstEdu =
        view.basics.education.isNotEmpty ? view.basics.education.first : null;
    final firstLink =
        view.basics.links.isNotEmpty ? view.basics.links.first : null;
    int? gradYear;
    if (firstEdu?.endDate != null && firstEdu!.endDate!.length >= 4) {
      gradYear = int.tryParse(firstEdu.endDate!.substring(0, 4));
    }

    state = CareerProfileUiState(
      fullName: view.basics.fullName,
      headline: view.basics.headline,
      location: view.basics.location,
      contactEmail: view.basics.contactEmail,
      phone: view.basics.phone,
      school: firstEdu?.school,
      major: firstEdu?.major,
      graduationYear: gradYear,
      portfolioUrl: firstLink?.url,
      goal: view.careerGoal == null
          ? null
          : CareerGoalUi(
              targetRole: view.careerGoal!.targetRole ?? '',
              targetLevel: _fromCareerLevel(view.careerGoal!.level),
              preferredWorkMode: view.careerGoal!.workModes.isNotEmpty
                  ? _fromContractWorkMode(view.careerGoal!.workModes.first)
                  : ProfileWorkMode.unknown,
              preferredLocation: view.careerGoal!.preferredLocations.isNotEmpty
                  ? view.careerGoal!.preferredLocations.first
                  : null,
            ),
      skills: view.skills
          .map(
            (s) => ProfileSkillUi(
              id: s.id,
              name: s.name,
              proficiency: _fromContractProficiency(s.proficiency),
              evidenceIds: s.evidenceIds,
            ),
          )
          .toList(),
      projects: view.projects
          .map(
            (p) => ProfileProjectUi(
              id: p.id,
              name: p.title,
              role: p.role,
              contribution: p.contribution,
              techTags: p.technologies,
              repoUrl: p.repoUrl,
              startDate: p.startDate,
              endDate: p.endDate,
            ),
          )
          .toList(),
      experiences: view.experiences
          .map(
            (e) => ProfileExperienceUi(
              id: e.id,
              organization: e.company,
              title: e.title,
              summary: e.achievements,
              startDate: e.startDate,
              endDate: e.endDate,
            ),
          )
          .toList(),
      version: view.profileVersion,
    );
  }

  CareerProfileUiState _copySaving(bool saving) {
    return CareerProfileUiState(
      fullName: state.fullName,
      headline: state.headline,
      location: state.location,
      contactEmail: state.contactEmail,
      phone: state.phone,
      school: state.school,
      major: state.major,
      graduationYear: state.graduationYear,
      portfolioUrl: state.portfolioUrl,
      goal: state.goal,
      skills: state.skills,
      projects: state.projects,
      experiences: state.experiences,
      version: state.version,
      isSaving: saving,
    );
  }

  void _handleMutationError(Object err) {
    final boundary = EpochHttpClient.parseBoundaryError(err);
    final isConflict =
        boundary?.errorCode == CanonicalErrorCode.versionConflict;
    state = CareerProfileUiState(
      fullName: state.fullName,
      headline: state.headline,
      location: state.location,
      contactEmail: state.contactEmail,
      phone: state.phone,
      school: state.school,
      major: state.major,
      graduationYear: state.graduationYear,
      portfolioUrl: state.portfolioUrl,
      goal: state.goal,
      skills: state.skills,
      projects: state.projects,
      experiences: state.experiences,
      version: state.version,
      conflictMessage:
          isConflict ? AzyncLocalizationsVi.profileConflictBanner : null,
      errorMessage: isConflict ? null : _localizeError(err),
    );
  }

  String _localizeError(Object err) {
    final boundary = EpochHttpClient.parseBoundaryError(err);
    if (boundary != null) {
      return AzyncLocalizations.vi.errorForCode(
        boundary.errorCode.name.toUpperCase(),
      );
    }
    return AzyncLocalizationsVi.errorNetworkOffline;
  }

  static CareerLevel _toCareerLevel(ProfileTargetLevel level) {
    switch (level) {
      case ProfileTargetLevel.intern:
        return CareerLevel.intern;
      case ProfileTargetLevel.fresher:
        return CareerLevel.fresher;
      case ProfileTargetLevel.junior:
        return CareerLevel.junior;
      case ProfileTargetLevel.unknown:
        return CareerLevel.unknown;
    }
  }

  static ProfileTargetLevel _fromCareerLevel(CareerLevel? level) {
    switch (level) {
      case CareerLevel.intern:
        return ProfileTargetLevel.intern;
      case CareerLevel.fresher:
        return ProfileTargetLevel.fresher;
      case CareerLevel.junior:
        return ProfileTargetLevel.junior;
      case CareerLevel.unknown:
      case null:
        return ProfileTargetLevel.unknown;
    }
  }

  static ContractWorkMode _toContractWorkMode(ProfileWorkMode mode) {
    switch (mode) {
      case ProfileWorkMode.onsite:
        return ContractWorkMode.onsite;
      case ProfileWorkMode.hybrid:
        return ContractWorkMode.hybrid;
      case ProfileWorkMode.remote:
        return ContractWorkMode.remote;
      case ProfileWorkMode.unknown:
        return ContractWorkMode.unknown;
    }
  }

  static ProfileWorkMode _fromContractWorkMode(ContractWorkMode mode) {
    switch (mode) {
      case ContractWorkMode.onsite:
        return ProfileWorkMode.onsite;
      case ContractWorkMode.hybrid:
        return ProfileWorkMode.hybrid;
      case ContractWorkMode.remote:
        return ProfileWorkMode.remote;
      case ContractWorkMode.unknown:
        return ProfileWorkMode.unknown;
    }
  }

  static ProfileProficiency _fromContractProficiency(
    ContractSkillProficiency proficiency,
  ) {
    switch (proficiency) {
      case ContractSkillProficiency.beginner:
        return ProfileProficiency.beginner;
      case ContractSkillProficiency.intermediate:
        return ProfileProficiency.intermediate;
      case ContractSkillProficiency.advanced:
        return ProfileProficiency.advanced;
      case ContractSkillProficiency.unknown:
        return ProfileProficiency.unknown;
    }
  }
}

final profileControllerProvider =
    StateNotifierProvider<ProfileController, CareerProfileUiState>((ref) {
  final controller = ProfileController(
    repository: ref.watch(profileRepositoryProvider),
    readEpoch: () => ref.read(accountEpochProvider),
  );
  ref.listen<AccountEpochState>(accountEpochProvider, (prev, next) {
    if (prev?.epoch != next.epoch || prev?.accountId != next.accountId) {
      controller.resetForEpochChange();
    }
  });
  return controller;
});
