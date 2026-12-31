import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';

/// `LS-P01` Career Profile Hub (`/profile`).
class ProfileHubScreen extends StatelessWidget {
  const ProfileHubScreen({
    super.key,
    required this.state,
    this.onRefresh,
    this.onOpenBasics,
    this.onOpenSkills,
    this.onOpenProjects,
    this.onOpenExperiences,
    this.onOpenSettings,
  });

  final CareerProfileUiState state;
  final Future<void> Function()? onRefresh;
  final VoidCallback? onOpenBasics;
  final VoidCallback? onOpenSkills;
  final VoidCallback? onOpenProjects;
  final VoidCallback? onOpenExperiences;
  final VoidCallback? onOpenSettings;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );
    final completeness = state.completeness;

    return Scaffold(
      key: const Key('profile_hub_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: const Text(AzyncLocalizationsVi.profileHubTitle),
        actions: <Widget>[
          Semantics(
            label: AzyncLocalizationsVi.profileSettingsActionTooltip,
            button: true,
            child: ConstrainedBox(
              constraints: BoxConstraints(
                minWidth: minTarget,
                minHeight: minTarget,
              ),
              child: IconButton(
                key: const Key('profile_settings_btn'),
                tooltip: AzyncLocalizationsVi.profileSettingsActionTooltip,
                onPressed: onOpenSettings,
                icon: const Icon(Icons.settings_outlined),
              ),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: AzyncAdaptiveRefresh(
          onRefresh: onRefresh ?? () async {},
          slivers: <Widget>[
            SliverPadding(
              padding: EdgeInsets.symmetric(
                horizontal: horizontalMargin,
                vertical: AzyncPrimitiveTokens.space16,
              ),
              sliver: SliverList(
                delegate: SliverChildListDelegate(
                  state.isLoading
                      ? _buildLoadingSkeletons()
                      : <Widget>[
                          if (state.conflictMessage != null) ...<Widget>[
                            ProfileStatusBanner(
                              key: const Key('profile_conflict_banner'),
                              message: state.conflictMessage!,
                              background: semantic.statusWarningContainer,
                              foreground: semantic.statusWarning,
                              actionLabel:
                                  AzyncLocalizationsVi.profileErrorRetry,
                              onAction: onRefresh,
                              minTarget: minTarget,
                            ),
                            const SizedBox(height: AzyncPrimitiveTokens.space12),
                          ],
                          if (state.errorMessage != null) ...<Widget>[
                            ProfileStatusBanner(
                              key: const Key('profile_error_banner'),
                              message: state.errorMessage!,
                              background: semantic.statusErrorContainer,
                              foreground: semantic.statusError,
                              actionLabel:
                                  AzyncLocalizationsVi.profileErrorRetry,
                              onAction: onRefresh,
                              minTarget: minTarget,
                            ),
                            const SizedBox(height: AzyncPrimitiveTokens.space12),
                          ],
                          _CompletenessCard(
                            completeness: completeness,
                            onTapItem: (item) {
                              switch (item) {
                                case ProfileMissingItem.fullName:
                                case ProfileMissingItem.careerGoal:
                                  onOpenBasics?.call();
                                case ProfileMissingItem.minimumSkills:
                                  onOpenSkills?.call();
                                case ProfileMissingItem.evidence:
                                  onOpenProjects?.call();
                              }
                            },
                            minTarget: minTarget,
                          ),
                          const SizedBox(height: AzyncPrimitiveTokens.space16),
                          _SectionCard(
                            cardKey: const Key('profile_goal_card'),
                            title: AzyncLocalizationsVi.profileGoalSectionTitle,
                            subtitle: state.goal != null
                                ? '${state.goal!.targetRole} • ${state.goal!.targetLevel.labelVi}'
                                : AzyncLocalizationsVi.profileGoalEmpty,
                            icon: Icons.flag_outlined,
                            actionLabel: AzyncLocalizationsVi.profileEditAction,
                            onTap: onOpenBasics,
                            minTarget: minTarget,
                            semantic: semantic,
                            textTheme: textTheme,
                          ),
                          const SizedBox(height: AzyncPrimitiveTokens.space12),
                          _SectionCard(
                            cardKey: const Key('profile_basics_card'),
                            title:
                                AzyncLocalizationsVi.profileBasicsSectionTitle,
                            subtitle: (state.fullName ?? '').trim().isNotEmpty
                                ? state.fullName!.trim()
                                : AzyncLocalizationsVi.profileUnknownValue,
                            icon: Icons.person_outline,
                            actionLabel: AzyncLocalizationsVi.profileEditAction,
                            onTap: onOpenBasics,
                            minTarget: minTarget,
                            semantic: semantic,
                            textTheme: textTheme,
                          ),
                          const SizedBox(height: AzyncPrimitiveTokens.space12),
                          _SectionCard(
                            cardKey: const Key('profile_skills_card'),
                            title:
                                AzyncLocalizationsVi.profileSkillsSectionTitle,
                            subtitle: AzyncLocalizationsVi.profileItemsCount(
                              state.skills.length,
                            ),
                            icon: Icons.bolt_outlined,
                            actionLabel:
                                AzyncLocalizationsVi.profileViewAllAction,
                            onTap: onOpenSkills,
                            minTarget: minTarget,
                            semantic: semantic,
                            textTheme: textTheme,
                          ),
                          const SizedBox(height: AzyncPrimitiveTokens.space12),
                          _SectionCard(
                            cardKey: const Key('profile_projects_card'),
                            title:
                                AzyncLocalizationsVi.profileProjectsSectionTitle,
                            subtitle: AzyncLocalizationsVi.profileItemsCount(
                              state.projects.length,
                            ),
                            icon: Icons.folder_open_outlined,
                            actionLabel:
                                AzyncLocalizationsVi.profileViewAllAction,
                            onTap: onOpenProjects,
                            minTarget: minTarget,
                            semantic: semantic,
                            textTheme: textTheme,
                          ),
                          const SizedBox(height: AzyncPrimitiveTokens.space12),
                          _SectionCard(
                            cardKey: const Key('profile_experiences_card'),
                            title: AzyncLocalizationsVi
                                .profileExperiencesSectionTitle,
                            subtitle: AzyncLocalizationsVi.profileItemsCount(
                              state.experiences.length,
                            ),
                            icon: Icons.work_outline,
                            actionLabel:
                                AzyncLocalizationsVi.profileViewAllAction,
                            onTap: onOpenExperiences,
                            minTarget: minTarget,
                            semantic: semantic,
                            textTheme: textTheme,
                          ),
                        ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildLoadingSkeletons() {
    return const <Widget>[
      AzyncSkeletonPulse(height: 112),
      SizedBox(height: AzyncPrimitiveTokens.space16),
      AzyncSkeletonPulse(height: 76),
      SizedBox(height: AzyncPrimitiveTokens.space12),
      AzyncSkeletonPulse(height: 76),
      SizedBox(height: AzyncPrimitiveTokens.space12),
      AzyncSkeletonPulse(height: 76),
    ];
  }
}

class ProfileStatusBanner extends StatelessWidget {
  const ProfileStatusBanner({
    super.key,
    required this.message,
    required this.background,
    required this.foreground,
    this.actionLabel,
    this.onAction,
    this.minTarget = AzyncComponentTokens.minTouchTarget,
  });

  final String message;
  final Color background;
  final Color foreground;
  final String? actionLabel;
  final Future<void> Function()? onAction;
  final double minTarget;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space12),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            message,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: foreground,
                ),
          ),
          if (actionLabel != null && onAction != null) ...<Widget>[
            const SizedBox(height: AzyncPrimitiveTokens.space4),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: TextButton(
                key: const Key('profile_retry_btn'),
                onPressed: () => onAction!(),
                child: Text(actionLabel!),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _CompletenessCard extends StatelessWidget {
  const _CompletenessCard({
    required this.completeness,
    required this.onTapItem,
    required this.minTarget,
  });

  final ProfileCompletenessUi completeness;
  final void Function(ProfileMissingItem item) onTapItem;
  final double minTarget;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;

    return Card(
      key: const Key('profile_completeness_card'),
      child: Padding(
        padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Row(
              children: <Widget>[
                Expanded(
                  child: Text(
                    AzyncLocalizationsVi.profileCompletenessTitle,
                    style: textTheme.titleMedium,
                  ),
                ),
                Text(
                  AzyncLocalizationsVi.profileCompletenessPercent(
                    completeness.scorePercent,
                  ),
                  key: const Key('profile_completeness_percent'),
                  style: textTheme.titleMedium?.copyWith(
                    color: semantic.brandAccent,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            ClipRRect(
              borderRadius: BorderRadius.circular(AzyncPrimitiveTokens.space4),
              child: LinearProgressIndicator(
                value: completeness.scorePercent / 100.0,
                minHeight: AzyncPrimitiveTokens.space8,
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.brandAccent,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            if (completeness.isComplete)
              Text(
                AzyncLocalizationsVi.profileCompletenessReady,
                style: textTheme.bodySmall?.copyWith(
                  color: semantic.statusSuccess,
                ),
              )
            else ...<Widget>[
              Text(
                AzyncLocalizationsVi.profileMissingChecklistLabel,
                style: textTheme.bodySmall?.copyWith(
                  color: semantic.textSecondary,
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space8),
              Wrap(
                spacing: AzyncPrimitiveTokens.space8,
                runSpacing: AzyncPrimitiveTokens.space8,
                children: completeness.missingItems.map((item) {
                  return ConstrainedBox(
                    constraints: BoxConstraints(minHeight: minTarget),
                    child: ActionChip(
                      key: Key('profile_missing_item_${item.name}'),
                      avatar: Icon(
                        Icons.add_circle_outline,
                        size: 16,
                        color: semantic.brandAccent,
                      ),
                      label: Text(item.labelVi),
                      onPressed: () => onTapItem(item),
                    ),
                  );
                }).toList(),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _SectionCard extends StatelessWidget {
  const _SectionCard({
    required this.cardKey,
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.actionLabel,
    required this.onTap,
    required this.minTarget,
    required this.semantic,
    required this.textTheme,
  });

  final Key cardKey;
  final String title;
  final String subtitle;
  final IconData icon;
  final String actionLabel;
  final VoidCallback? onTap;
  final double minTarget;
  final AzyncSemanticColors semantic;
  final TextTheme textTheme;

  @override
  Widget build(BuildContext context) {
    return Card(
      key: cardKey,
      child: InkWell(
        borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: minTarget),
          child: Padding(
            padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
            child: Row(
              children: <Widget>[
                Icon(icon, color: semantic.brandAccent),
                const SizedBox(width: AzyncPrimitiveTokens.space12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(title, style: textTheme.titleSmall),
                      const SizedBox(height: AzyncPrimitiveTokens.space4),
                      Text(
                        subtitle,
                        style: textTheme.bodySmall?.copyWith(
                          color: semantic.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: AzyncPrimitiveTokens.space8),
                Text(
                  actionLabel,
                  style: textTheme.labelMedium?.copyWith(
                    color: semantic.brandAccent,
                  ),
                ),
                Icon(Icons.chevron_right, color: semantic.textMuted),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
