import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';

/// Monochrome `MatchIndicator` banner shared between `LS-J01` and `LS-J02`
/// (`ADAPTIVE_COMPONENTS.md:32` — never red for Low or brand violet for High).
class JobMatchSummaryBanner extends StatelessWidget {
  const JobMatchSummaryBanner({
    super.key,
    required this.summary,
  });

  final JobMatchSummaryUi summary;

  (IconData, String) _resolveTier(String rawTier) {
    switch (rawTier.trim().toLowerCase()) {
      case 'high':
        return (Icons.verified_outlined, AzyncLocalizationsVi.jobsMatchTierHigh);
      case 'medium':
        return (Icons.adjust_outlined, AzyncLocalizationsVi.jobsMatchTierMedium);
      case 'low':
        return (Icons.info_outline, AzyncLocalizationsVi.jobsMatchTierLow);
      case 'stretch':
        return (Icons.trending_up, AzyncLocalizationsVi.jobsMatchTierStretch);
      default:
        return (Icons.help_outline, AzyncLocalizationsVi.jobsMatchTierUnknown);
    }
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final (icon, tierLabel) = _resolveTier(summary.matchTier);

    return Container(
      key: const Key('job_match_summary_banner'),
      padding: const EdgeInsets.symmetric(
        horizontal: AzyncPrimitiveTokens.space12,
        vertical: AzyncPrimitiveTokens.space8,
      ),
      decoration: BoxDecoration(
        color: semantic.surfaceSubtle,
        borderRadius: BorderRadius.circular(AzyncPrimitiveTokens.space8),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Icon(
            icon,
            size: 16,
            color: semantic.textSecondary,
          ),
          const SizedBox(width: AzyncPrimitiveTokens.space8),
          Expanded(
            child: Text(
              '$tierLabel: ${summary.summaryVi}${summary.isStale ? ' (${AzyncLocalizationsVi.jobsMatchStaleNote})' : ''}',
              style: textTheme.bodySmall?.copyWith(
                color: semantic.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
