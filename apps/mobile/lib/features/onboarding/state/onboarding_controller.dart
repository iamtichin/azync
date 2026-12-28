import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/state/auth_controller.dart';

class OnboardingFlowState {
  const OnboardingFlowState({
    this.view,
    this.isSubmitting = false,
    this.errorMessage,
  });

  final OnboardingStateView? view;
  final bool isSubmitting;
  final String? errorMessage;

  OnboardingStep get currentStep => view?.currentStep ?? OnboardingStep.welcome;

  OnboardingFlowState copyWith({
    OnboardingStateView? view,
    bool clearView = false,
    bool? isSubmitting,
    String? errorMessage,
    bool clearError = false,
  }) {
    return OnboardingFlowState(
      view: clearView ? null : (view ?? this.view),
      isSubmitting: isSubmitting ?? this.isSubmitting,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
    );
  }
}

/// Manages 6-step progressive onboarding (`E03..E03F` + `A04` draft) with
/// durable `PATCH /onboarding` checkpoints, idempotency keys, and `0` AI runs.
class OnboardingController extends Notifier<OnboardingFlowState> {
  static String? _boundText(String? raw, int maxLength) {
    final trimmed = raw?.trim();
    if (trimmed == null || trimmed.isEmpty) return null;
    return trimmed.length <= maxLength ? trimmed : trimmed.substring(0, maxLength);
  }

  @override
  OnboardingFlowState build() {
    return const OnboardingFlowState();
  }

  void syncFromServer(OnboardingStateView view) {
    state = OnboardingFlowState(view: view);
  }

  void clear() {
    state = const OnboardingFlowState();
  }

  Future<bool> startFromWelcome() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.careerGoal,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'start',
    );
  }

  Future<bool> saveCareerGoal({
    String? targetRole,
    CareerLevel? level,
    String? location,
  }) {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.careerContext,
        careerGoal: OnboardingCareerGoal(
          targetRole: _boundText(targetRole, 120),
          level: level == CareerLevel.unknown ? null : level,
          location: _boundText(location, 120),
        ),
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'save-goal',
    );
  }

  Future<bool> skipCareerGoal() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.careerContext,
        markSkippedStep: OnboardingStep.careerGoal,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'skip-goal',
    );
  }

  Future<bool> saveCareerContext({
    required List<String> skills,
    String? summaryNote,
  }) {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.agentSetupPrompt,
        careerContext: OnboardingCareerContext(
          skills: skills
              .map((s) => _boundText(s, 60))
              .whereType<String>()
              .take(20)
              .toList(),
          summaryNote: _boundText(summaryNote, 500),
        ),
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'save-context',
    );
  }

  Future<bool> skipCareerContext() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.agentSetupPrompt,
        markSkippedStep: OnboardingStep.careerContext,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'skip-context',
    );
  }

  Future<bool> openAgentSetupDraft() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.agentSetup,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'open-agent-setup',
    );
  }

  Future<bool> skipAgentSetupPrompt() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.notificationPermission,
        markSkippedStep: OnboardingStep.agentSetupPrompt,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'skip-agent-prompt',
    );
  }

  Future<bool> saveAgentDraft({
    String? targetRole,
    String? location,
    CareerLevel? level,
    String? preferredDailyTime,
    required bool scheduleConsentDraft,
  }) {
    final trimmedTime = preferredDailyTime?.trim();
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.notificationPermission,
        agentDraft: OnboardingAgentDraft(
          targetRole: _boundText(targetRole, 120),
          location: _boundText(location, 120),
          level: level == CareerLevel.unknown ? null : level,
          preferredDailyTime: (trimmedTime == null || trimmedTime.isEmpty)
              ? null
              : trimmedTime,
          scheduleConsentDraft: scheduleConsentDraft,
        ),
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'save-agent-draft',
    );
  }

  Future<bool> skipAgentSetupDraft() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.notificationPermission,
        markSkippedStep: OnboardingStep.agentSetup,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'skip-agent-draft',
    );
  }

  Future<bool> completeNotificationStep({
    required NotificationOnboardingChoice choice,
  }) {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.ready,
        markSkippedStep: choice == NotificationOnboardingChoice.skipped
            ? OnboardingStep.notificationPermission
            : null,
        notificationChoice: choice,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'notif-${choice.wireValue}',
    );
  }

  Future<bool> finishOnboarding() {
    return _patch(
      PatchOnboardingInput(
        nextStep: OnboardingStep.completed,
        expectedVersion: state.view?.version ?? 0,
      ),
      actionTag: 'finish',
    );
  }

  Future<bool> _patch(
    PatchOnboardingInput input, {
    required String actionTag,
  }) async {
    final version = input.expectedVersion ?? 0;
    final idempotencyKey =
        'onboarding-$actionTag-v$version-${input.nextStep.wireValue}';
    state = state.copyWith(isSubmitting: true, clearError: true);

    try {
      final result = await ref.read(authRepositoryProvider).patchOnboarding(
            idempotencyKey: idempotencyKey,
            input: input,
          );
      if (result.isStale || result.data == null) {
        state = state.copyWith(isSubmitting: false);
        return false;
      }
      final updated = result.data!;
      state = OnboardingFlowState(view: updated);
      ref.read(authControllerProvider.notifier).syncOnboardingView(updated);
      return true;
    } catch (error) {
      String message = AzyncLocalizationsVi.errorUnknown;
      if (error is DioException &&
          (error.type == DioExceptionType.connectionError ||
              error.type == DioExceptionType.connectionTimeout ||
              error.type == DioExceptionType.sendTimeout ||
              error.type == DioExceptionType.receiveTimeout)) {
        message = AzyncLocalizationsVi.errorNetworkOffline;
      } else {
        final boundary = EpochHttpClient.parseBoundaryError(error);
        final status = error is DioException ? error.response?.statusCode : null;
        if (boundary?.errorCode == CanonicalErrorCode.versionConflict ||
            status == 409) {
          message = AzyncLocalizationsVi.errorVersionConflict;
        } else if (boundary?.errorCode == CanonicalErrorCode.rateLimited ||
            status == 429) {
          message = AzyncLocalizationsVi.errorRateLimited;
        } else if (boundary?.errorCode == CanonicalErrorCode.validationFailed ||
            status == 400) {
          message = AzyncLocalizationsVi.errorValidationFailed;
        } else if (boundary?.errorCode == CanonicalErrorCode.forbidden ||
            status == 403) {
          message = AzyncLocalizationsVi.errorForbidden;
        } else if (boundary?.errorCode == CanonicalErrorCode.unauthenticated ||
            status == 401) {
          message = AzyncLocalizationsVi.errorUnauthenticated;
        }
      }
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: message,
      );
      return false;
    }
  }
}

final onboardingControllerProvider =
    NotifierProvider<OnboardingController, OnboardingFlowState>(
  OnboardingController.new,
);
