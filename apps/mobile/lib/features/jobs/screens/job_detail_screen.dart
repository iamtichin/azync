import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';
import 'package:mobile/features/jobs/screens/job_match_summary_banner.dart';

/// `LS-J02` Job Detail screen (`/jobs/detail/:jobId`).
class JobDetailScreen extends StatelessWidget {
  const JobDetailScreen({
    super.key,
    required this.detail,
    required this.onToggleSave,
    this.onOpenExternalUrl,
  });

  final JobDetailUi detail;
  final VoidCallback onToggleSave;
  final ValueChanged<String>? onOpenExternalUrl;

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

    return Scaffold(
      key: const Key('job_detail_screen_root'),
      appBar: const AzyncAdaptiveAppBar(
        title: Text(AzyncLocalizationsVi.jobDetailTitle),
      ),
      body: SafeArea(
        child: ListView(
          padding: EdgeInsets.symmetric(
            horizontal: horizontalMargin,
            vertical: AzyncPrimitiveTokens.space16,
          ),
          children: <Widget>[
            Text(detail.title, style: textTheme.headlineSmall),
            const SizedBox(height: AzyncPrimitiveTokens.space4),
            Text(
              detail.company,
              style: textTheme.titleMedium?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Text(
              detail.status.labelVi,
              style: textTheme.labelMedium?.copyWith(
                color: detail.status == JobStatus.expired
                    ? semantic.statusWarning
                    : semantic.statusSuccess,
              ),
            ),
            if (detail.matchSummary != null) ...<Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space12),
              JobMatchSummaryBanner(summary: detail.matchSummary!),
            ],
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
                child: Column(
                  children: <Widget>[
                    _FactRow(
                      rowKey: const Key('job_detail_salary_value'),
                      label: AzyncLocalizationsVi.jobDetailSalaryLabel,
                      value: detail.displaySalary,
                    ),
                    const Divider(height: AzyncPrimitiveTokens.space16),
                    _FactRow(
                      rowKey: const Key('job_detail_location_value'),
                      label: AzyncLocalizationsVi.jobDetailLocationLabel,
                      value: detail.displayLocation,
                    ),
                    const Divider(height: AzyncPrimitiveTokens.space16),
                    _FactRow(
                      rowKey: const Key('job_detail_work_mode_value'),
                      label: AzyncLocalizationsVi.jobDetailWorkModeLabel,
                      value: detail.workMode.labelVi,
                    ),
                    const Divider(height: AzyncPrimitiveTokens.space16),
                    _FactRow(
                      rowKey: const Key('job_detail_deadline_value'),
                      label: AzyncLocalizationsVi.jobDetailDeadlineLabel,
                      value: detail.displayDeadline,
                    ),
                  ],
                ),
              ),
            ),
            if (detail.descriptionSections.isNotEmpty) ...<Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              _SectionBlock(
                title: AzyncLocalizationsVi.jobDetailDescriptionSection,
                lines: detail.descriptionSections,
              ),
            ],
            if (detail.requirementsSections.isNotEmpty) ...<Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              _SectionBlock(
                title: AzyncLocalizationsVi.jobDetailRequirementsSection,
                lines: detail.requirementsSections,
              ),
            ],
            if (detail.benefitsSections.isNotEmpty) ...<Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              _SectionBlock(
                title: AzyncLocalizationsVi.jobDetailBenefitsSection,
                lines: detail.benefitsSections,
              ),
            ],
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            Card(
              key: const Key('job_detail_provenance_card'),
              child: Padding(
                padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      AzyncLocalizationsVi.jobDetailProvenanceSection,
                      style: textTheme.titleSmall,
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space8),
                    Text(
                      AzyncLocalizationsVi.jobDetailSourceLabel(
                        detail.sourceKey,
                      ),
                      style: textTheme.bodySmall?.copyWith(
                        color: semantic.textSecondary,
                      ),
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space4),
                    Text(
                      AzyncLocalizationsVi.jobDetailFetchedAtLabel(
                        detail.fetchedAt,
                      ),
                      style: textTheme.bodySmall?.copyWith(
                        color: semantic.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton.icon(
                key: const Key('job_detail_save_btn'),
                onPressed: onToggleSave,
                icon: Icon(
                  detail.isSaved ? Icons.bookmark : Icons.bookmark_border,
                ),
                label: Text(
                  detail.isSaved
                      ? AzyncLocalizationsVi.jobDetailSavedCta
                      : AzyncLocalizationsVi.jobDetailSaveCta,
                ),
              ),
            ),
            if (detail.sourceUrl != null &&
                detail.sourceUrl!.trim().isNotEmpty) ...<Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space12),
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: OutlinedButton.icon(
                  key: const Key('job_detail_open_source_btn'),
                  onPressed: onOpenExternalUrl == null
                      ? null
                      : () => onOpenExternalUrl!(detail.sourceUrl!),
                  icon: const Icon(Icons.open_in_new),
                  label: const Text(AzyncLocalizationsVi.jobDetailOpenSourceCta),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space8),
              Text(
                AzyncLocalizationsVi.jobDetailExternalNotice,
                style: textTheme.bodySmall?.copyWith(
                  color: semantic.textMuted,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _FactRow extends StatelessWidget {
  const _FactRow({
    required this.rowKey,
    required this.label,
    required this.value,
  });

  final Key rowKey;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;

    return Row(
      key: rowKey,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Expanded(
          child: Text(
            label,
            style: textTheme.bodySmall?.copyWith(
              color: semantic.textSecondary,
            ),
          ),
        ),
        const SizedBox(width: AzyncPrimitiveTokens.space12),
        Expanded(
          child: Text(
            value,
            textAlign: TextAlign.end,
            style: textTheme.bodyMedium,
          ),
        ),
      ],
    );
  }
}

class _SectionBlock extends StatelessWidget {
  const _SectionBlock({
    required this.title,
    required this.lines,
  });

  final String title;
  final List<String> lines;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            Text(title, style: textTheme.titleSmall),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            ...lines.map(
              (line) => Padding(
                padding: const EdgeInsets.only(
                  bottom: AzyncPrimitiveTokens.space4,
                ),
                child: Text(line, style: textTheme.bodyMedium),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
