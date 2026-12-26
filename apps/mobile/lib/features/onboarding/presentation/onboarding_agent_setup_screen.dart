import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/onboarding/state/onboarding_controller.dart';

/// `A04` Agent Criteria Draft screen (`/onboarding/agent-setup`).
/// Saves draft criteria to `PATCH /onboarding` and returns to `E03E` with `0` AI runs.
class OnboardingAgentSetupScreen extends ConsumerStatefulWidget {
  const OnboardingAgentSetupScreen({super.key});

  @override
  ConsumerState<OnboardingAgentSetupScreen> createState() =>
      _OnboardingAgentSetupScreenState();
}

class _OnboardingAgentSetupScreenState
    extends ConsumerState<OnboardingAgentSetupScreen> {
  final _roleController = TextEditingController();
  final _locationController = TextEditingController();
  final _timeController = TextEditingController(text: '08:30');
  CareerLevel? _selectedLevel = CareerLevel.intern;
  bool _scheduleConsentDraft = false;
  bool _isDirty = false;
  String? _timeError;
  int _hydratedVersion = -1;

  static final RegExp _hhmmRe = RegExp(r'^([01]\d|2[0-3]):[0-5]\d$');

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
    if (!force && _isDirty) return;

    final draft = view.agentDraft;
    final goal = view.careerGoal;
    _roleController.text = draft?.targetRole ?? goal?.targetRole ?? '';
    _locationController.text = draft?.location ?? goal?.location ?? '';
    _timeController.text = draft?.preferredDailyTime ?? '08:30';
    final level = draft?.level ?? goal?.level;
    _selectedLevel =
        (level == null || level == CareerLevel.unknown) ? CareerLevel.intern : level;
    _scheduleConsentDraft = draft?.scheduleConsentDraft ?? false;
  }

  @override
  void dispose() {
    _roleController.dispose();
    _locationController.dispose();
    _timeController.dispose();
    super.dispose();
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
        _isDirty = true;
      });
    }
  }

  Future<void> _saveDraft() async {
    final time = _timeController.text.trim();
    if (time.isNotEmpty && !_hhmmRe.hasMatch(time)) {
      setState(() {
        _timeError = AzyncLocalizationsVi.onboardingDailyTimeInvalidError;
      });
      return;
    }
    setState(() {
      _timeError = null;
    });

    final ok = await ref.read(onboardingControllerProvider.notifier).saveAgentDraft(
          targetRole: _roleController.text,
          location: _locationController.text,
          level: _selectedLevel,
          preferredDailyTime: time.isEmpty ? null : time,
          scheduleConsentDraft: _scheduleConsentDraft,
        );
    if (ok && mounted) {
      setState(() => _isDirty = false);
      context.go('/onboarding');
    }
  }

  Future<void> _skip() async {
    final ok = await ref
        .read(onboardingControllerProvider.notifier)
        .skipAgentSetupDraft();
    if (ok && mounted) {
      setState(() => _isDirty = false);
      context.go('/onboarding');
    }
  }

  Future<void> _handlePopInvoked(bool didPop) async {
    if (didPop || !_isDirty) return;
    final discard = await showAzyncAdaptiveConfirmDialog(
      context: context,
      title: AzyncLocalizationsVi.onboardingDiscardTitle,
      message: AzyncLocalizationsVi.onboardingDiscardMessage,
      confirmLabel: AzyncLocalizationsVi.onboardingDiscardConfirm,
      cancelLabel: AzyncLocalizationsVi.onboardingDiscardCancel,
      isDestructive: true,
    );
    if (discard && mounted) {
      setState(() => _isDirty = false);
      context.go('/onboarding');
    }
  }

  @override
  Widget build(BuildContext context) {
    final flow = ref.watch(onboardingControllerProvider);
    _hydrateFromView(flow.view);
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );

    return PopScope(
      canPop: !_isDirty,
      onPopInvokedWithResult: (didPop, _) => _handlePopInvoked(didPop),
      child: Scaffold(
        key: const Key('onboarding_agent_setup_screen_root'),
        appBar: AzyncAdaptiveAppBar(
          title: const Text(AzyncLocalizationsVi.onboardingAgentSetupTitle),
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: EdgeInsets.symmetric(
              horizontal: horizontalMargin,
              vertical: AzyncPrimitiveTokens.space20,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                Row(
                  children: <Widget>[
                    const AzyncAgentMascotAvatar(size: 48),
                    const SizedBox(width: AzyncPrimitiveTokens.space12),
                    Expanded(
                      child: Text(
                        AzyncLocalizationsVi.onboardingAgentSetupSubtitle,
                        style: textTheme.bodyMedium?.copyWith(
                          color: semantic.textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space20),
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
                AzyncLabeledField(
                  label: AzyncLocalizationsVi.onboardingTargetRoleLabel,
                  child: TextFormField(
                    key: const Key('agent_draft_role_field'),
                    controller: _roleController,
                    maxLength: 120,
                    onChanged: (_) => setState(() => _isDirty = true),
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
                      key: const Key('agent_draft_level_btn'),
                      onPressed: flow.isSubmitting ? null : _pickLevel,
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
                    key: const Key('agent_draft_location_field'),
                    controller: _locationController,
                    maxLength: 120,
                    onChanged: (_) => setState(() => _isDirty = true),
                    decoration: const InputDecoration(
                      hintText: AzyncLocalizationsVi.onboardingLocationHint,
                      counterText: '',
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
                AzyncLabeledField(
                  label: AzyncLocalizationsVi.onboardingDailyTimeLabel,
                  errorText: _timeError,
                  child: TextFormField(
                    key: const Key('agent_draft_time_field'),
                    controller: _timeController,
                    onChanged: (_) => setState(() => _isDirty = true),
                    decoration: const InputDecoration(
                      hintText: AzyncLocalizationsVi.onboardingDailyTimeHint,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
                Row(
                  children: <Widget>[
                    Expanded(
                      child: Text(
                        AzyncLocalizationsVi
                            .onboardingScheduleDraftConsentLabel,
                        style: textTheme.bodyMedium,
                      ),
                    ),
                    AzyncAdaptiveSwitch(
                      key: const Key('agent_draft_consent_switch'),
                      value: _scheduleConsentDraft,
                      semanticsLabel: AzyncLocalizationsVi
                          .onboardingScheduleDraftConsentLabel,
                      onChanged: flow.isSubmitting
                          ? null
                          : (val) => setState(() {
                                _scheduleConsentDraft = val;
                                _isDirty = true;
                              }),
                    ),
                  ],
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space24),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: FilledButton(
                    key: const Key('agent_draft_save_btn'),
                    onPressed: flow.isSubmitting ? null : _saveDraft,
                    child: flow.isSubmitting
                        ? const AzyncAdaptiveSpinner(size: 20)
                        : const Text(AzyncLocalizationsVi.onboardingSaveDraftCta),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space12),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: TextButton(
                    key: const Key('agent_draft_skip_btn'),
                    onPressed: flow.isSubmitting ? null : _skip,
                    child: const Text(AzyncLocalizationsVi.onboardingSkipCta),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
