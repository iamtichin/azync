import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/onboarding/state/onboarding_controller.dart';

/// `LS-E03` Progressive 6-step onboarding (`E03` -> `E03B` -> `E03C` -> `E03D`
/// [optional `A04` `/onboarding/agent-setup`] -> `E03E` -> `E03F` -> `/home`).
/// Executes ZERO automatic AI or discovery requests (`LV-01`).
class OnboardingFlowScreen extends ConsumerStatefulWidget {
  const OnboardingFlowScreen({super.key});

  @override
  ConsumerState<OnboardingFlowScreen> createState() =>
      _OnboardingFlowScreenState();
}

class _OnboardingFlowScreenState extends ConsumerState<OnboardingFlowScreen> {
  final _targetRoleController = TextEditingController();
  final _locationController = TextEditingController();
  final _skillsController = TextEditingController();
  final _summaryNoteController = TextEditingController();

  CareerLevel? _selectedLevel;
  bool _goalDirty = false;
  bool _contextDirty = false;
  int _hydratedVersion = -1;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      _hydrateFromView(ref.read(onboardingControllerProvider).view, force: true);
    });
  }

  void _hydrateFromView(OnboardingStateView? view, {bool force = false}) {
    if (view == null) return;
    if (!force && view.version == _hydratedVersion) return;
    _hydratedVersion = view.version;

    if (force || !_goalDirty) {
      _targetRoleController.text = view.careerGoal?.targetRole ?? '';
      _locationController.text = view.careerGoal?.location ?? '';
      _selectedLevel = view.careerGoal?.level == CareerLevel.unknown
          ? null
          : view.careerGoal?.level;
    }
    if (force || !_contextDirty) {
      _skillsController.text = view.careerContext?.skills.join(', ') ?? '';
      _summaryNoteController.text = view.careerContext?.summaryNote ?? '';
    }
  }

  @override
  void dispose() {
    _targetRoleController.dispose();
    _locationController.dispose();
    _skillsController.dispose();
    _summaryNoteController.dispose();
    super.dispose();
  }

  bool _isCurrentStepDirty(OnboardingStep step) {
    if (step == OnboardingStep.careerGoal) return _goalDirty;
    if (step == OnboardingStep.careerContext) return _contextDirty;
    return false;
  }

  Future<void> _handlePopInvoked(bool didPop, OnboardingStep step) async {
    if (didPop || !_isCurrentStepDirty(step)) return;
    final discard = await showAzyncAdaptiveConfirmDialog(
      context: context,
      title: AzyncLocalizationsVi.onboardingDiscardTitle,
      message: AzyncLocalizationsVi.onboardingDiscardMessage,
      confirmLabel: AzyncLocalizationsVi.onboardingDiscardConfirm,
      cancelLabel: AzyncLocalizationsVi.onboardingDiscardCancel,
      isDestructive: true,
    );
    if (discard && mounted) {
      final view = ref.read(onboardingControllerProvider).view;
      setState(() {
        _goalDirty = false;
        _contextDirty = false;
        _hydrateFromView(view, force: true);
      });
    }
  }

  int _stepIndex(OnboardingStep step) {
    switch (step) {
      case OnboardingStep.welcome:
        return 1;
      case OnboardingStep.careerGoal:
        return 2;
      case OnboardingStep.careerContext:
        return 3;
      case OnboardingStep.agentSetupPrompt:
      case OnboardingStep.agentSetup:
        return 4;
      case OnboardingStep.notificationPermission:
        return 5;
      case OnboardingStep.ready:
      case OnboardingStep.completed:
        return 6;
      case OnboardingStep.unknown:
        return 1;
    }
  }

  String _levelLabel(CareerLevel level) {
    switch (level) {
      case CareerLevel.intern:
        return AzyncLocalizationsVi.onboardingLevelIntern;
      case CareerLevel.fresher:
        return AzyncLocalizationsVi.onboardingLevelFresher;
      case CareerLevel.junior:
        return AzyncLocalizationsVi.onboardingLevelJunior;
      case CareerLevel.unknown:
        return AzyncLocalizationsVi.onboardingLevelIntern;
    }
  }

  Future<void> _pickLevel() async {
    final picked = await showAzyncAdaptiveOptionPicker<CareerLevel>(
      context: context,
      title: AzyncLocalizationsVi.onboardingLevelLabel,
      options: const <CareerLevel>[
        CareerLevel.intern,
        CareerLevel.fresher,
        CareerLevel.junior,
      ],
      labelBuilder: _levelLabel,
      initialValue: _selectedLevel,
    );
    if (picked != null && mounted) {
      setState(() {
        _selectedLevel = picked;
        _goalDirty = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final flow = ref.watch(onboardingControllerProvider);
    _hydrateFromView(flow.view);
    final step = flow.currentStep;
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );
    final isDirty = _isCurrentStepDirty(step);

    return PopScope(
      canPop: !isDirty,
      onPopInvokedWithResult: (didPop, _) => _handlePopInvoked(didPop, step),
      child: Scaffold(
        key: const Key('onboarding_screen_root'),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: EdgeInsets.symmetric(
              horizontal: horizontalMargin,
              vertical: AzyncPrimitiveTokens.space24,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                if (step != OnboardingStep.welcome) ...<Widget>[
                  Row(
                    children: <Widget>[
                      const Expanded(
                        child: AzyncHorizontalLockup(compact: true),
                      ),
                      Text(
                        AzyncLocalizationsVi.onboardingStepProgress(
                          _stepIndex(step),
                          6,
                        ),
                        style: textTheme.labelMedium?.copyWith(
                          color: semantic.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space24),
                ],
                if (flow.errorMessage != null) ...<Widget>[
                  Container(
                    padding: const EdgeInsets.all(AzyncPrimitiveTokens.space12),
                    decoration: BoxDecoration(
                      color: semantic.statusErrorContainer,
                      borderRadius: BorderRadius.circular(
                        AzyncComponentTokens.cardRadius,
                      ),
                    ),
                    child: Text(
                      flow.errorMessage!,
                      style: textTheme.bodySmall?.copyWith(
                        color: semantic.statusError,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                ],
                _buildStepBody(
                  context,
                  step: step,
                  isSubmitting: flow.isSubmitting,
                  minTarget: minTarget,
                  semantic: semantic,
                  textTheme: textTheme,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStepBody(
    BuildContext context, {
    required OnboardingStep step,
    required bool isSubmitting,
    required double minTarget,
    required AzyncSemanticColors semantic,
    required TextTheme textTheme,
  }) {
    final ctrl = ref.read(onboardingControllerProvider.notifier);

    switch (step) {
      case OnboardingStep.welcome:
      case OnboardingStep.unknown:
        return Column(
          key: const Key('onboarding_step_e03'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            const Center(child: AzyncStackedHeroLockup(badgeSize: 72)),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            Text(
              AzyncLocalizationsVi.onboardingWelcomeSubtitle,
              style: textTheme.bodyLarge?.copyWith(
                color: semantic.textSecondary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space32),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_start_btn'),
                onPressed: isSubmitting ? null : () => ctrl.startFromWelcome(),
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.onboardingStartCta),
              ),
            ),
          ],
        );

      case OnboardingStep.careerGoal:
        return Column(
          key: const Key('onboarding_step_e03b'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Text(
              AzyncLocalizationsVi.onboardingGoalHeadline,
              style: textTheme.headlineMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              AzyncLocalizationsVi.onboardingGoalSubtitle,
              style: textTheme.bodyMedium?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.onboardingTargetRoleLabel,
              child: TextFormField(
                key: const Key('onboarding_goal_role_field'),
                controller: _targetRoleController,
                maxLength: 120,
                onChanged: (_) => setState(() => _goalDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.onboardingTargetRoleHint,
                  counterText: '',
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.onboardingLevelLabel,
              child: ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: OutlinedButton(
                  key: const Key('onboarding_goal_level_btn'),
                  onPressed: isSubmitting ? null : _pickLevel,
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      _selectedLevel == null
                          ? AzyncLocalizationsVi.formSelectPlaceholder
                          : _levelLabel(_selectedLevel!),
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.onboardingLocationLabel,
              child: TextFormField(
                key: const Key('onboarding_goal_location_field'),
                controller: _locationController,
                maxLength: 120,
                onChanged: (_) => setState(() => _goalDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.onboardingLocationHint,
                  counterText: '',
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_continue_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final ok = await ctrl.saveCareerGoal(
                          targetRole: _targetRoleController.text,
                          level: _selectedLevel,
                          location: _locationController.text,
                        );
                        if (ok && mounted) {
                          setState(() => _goalDirty = false);
                        }
                      },
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.onboardingContinueCta),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: TextButton(
                key: const Key('onboarding_skip_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final ok = await ctrl.skipCareerGoal();
                        if (ok && mounted) {
                          setState(() => _goalDirty = false);
                        }
                      },
                child: const Text(AzyncLocalizationsVi.onboardingSkipCta),
              ),
            ),
          ],
        );

      case OnboardingStep.careerContext:
        return Column(
          key: const Key('onboarding_step_e03c'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Text(
              AzyncLocalizationsVi.onboardingContextHeadline,
              style: textTheme.headlineMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              AzyncLocalizationsVi.onboardingContextSubtitle,
              style: textTheme.bodyMedium?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.onboardingSkillsLabel,
              child: TextFormField(
                key: const Key('onboarding_context_skills_field'),
                controller: _skillsController,
                onChanged: (_) => setState(() => _contextDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.onboardingSkillsHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.onboardingSummaryNoteLabel,
              child: TextFormField(
                key: const Key('onboarding_context_note_field'),
                controller: _summaryNoteController,
                maxLines: 3,
                maxLength: 500,
                onChanged: (_) => setState(() => _contextDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.onboardingSummaryNoteHint,
                  counterText: '',
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_continue_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final skills = _skillsController.text
                            .split(',')
                            .map((s) => s.trim())
                            .where((s) => s.isNotEmpty)
                            .toList();
                        final ok = await ctrl.saveCareerContext(
                          skills: skills,
                          summaryNote: _summaryNoteController.text,
                        );
                        if (ok && mounted) {
                          setState(() => _contextDirty = false);
                        }
                      },
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.onboardingContinueCta),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: TextButton(
                key: const Key('onboarding_skip_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final ok = await ctrl.skipCareerContext();
                        if (ok && mounted) {
                          setState(() => _contextDirty = false);
                        }
                      },
                child: const Text(AzyncLocalizationsVi.onboardingSkipCta),
              ),
            ),
          ],
        );

      case OnboardingStep.agentSetupPrompt:
      case OnboardingStep.agentSetup:
        return Column(
          key: const Key('onboarding_step_e03d'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            const Center(child: AzyncAgentMascotAvatar(size: 80)),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            Text(
              AzyncLocalizationsVi.onboardingAgentPromptHeadline,
              style: textTheme.headlineMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              AzyncLocalizationsVi.onboardingAgentPromptSubtitle,
              style: textTheme.bodyMedium?.copyWith(
                color: semantic.textSecondary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_agent_setup_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final ok = await ctrl.openAgentSetupDraft();
                        if (ok && context.mounted) {
                          context.go('/onboarding/agent-setup');
                        }
                      },
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.onboardingAgentSetupCta),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: TextButton(
                key: const Key('onboarding_skip_btn'),
                onPressed:
                    isSubmitting ? null : () => ctrl.skipAgentSetupPrompt(),
                child: const Text(AzyncLocalizationsVi.onboardingSkipCta),
              ),
            ),
          ],
        );

      case OnboardingStep.notificationPermission:
        return Column(
          key: const Key('onboarding_step_e03e'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Text(
              AzyncLocalizationsVi.onboardingNotificationHeadline,
              style: textTheme.headlineMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              AzyncLocalizationsVi.onboardingNotificationSubtitle,
              style: textTheme.bodyMedium?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_notif_allow_btn'),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        await ref
                            .read(notificationPreferenceProvider.notifier)
                            .requestOsPermission();
                        final osStatus = ref
                            .read(notificationPreferenceProvider)
                            .osPermission;
                        final choice =
                            osStatus.name == 'granted'
                                ? NotificationOnboardingChoice.granted
                                : NotificationOnboardingChoice.skipped;
                        await ctrl.completeNotificationStep(choice: choice);
                      },
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(
                        AzyncLocalizationsVi.onboardingNotificationAllowCta,
                      ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: TextButton(
                key: const Key('onboarding_skip_btn'),
                onPressed: isSubmitting
                    ? null
                    : () => ctrl.completeNotificationStep(
                          choice: NotificationOnboardingChoice.skipped,
                        ),
                child: const Text(AzyncLocalizationsVi.onboardingSkipCta),
              ),
            ),
          ],
        );

      case OnboardingStep.ready:
      case OnboardingStep.completed:
        return Column(
          key: const Key('onboarding_step_e03f'),
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            const Center(child: AzyncStackedHeroLockup(badgeSize: 64)),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            Text(
              AzyncLocalizationsVi.onboardingReadyHeadline,
              style: textTheme.headlineMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              AzyncLocalizationsVi.onboardingReadySubtitle,
              style: textTheme.bodyMedium?.copyWith(
                color: semantic.textSecondary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space32),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('onboarding_finish_btn'),
                onPressed: isSubmitting ? null : () => ctrl.finishOnboarding(),
                child: isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.onboardingFinishCta),
              ),
            ),
          ],
        );
    }
  }
}
