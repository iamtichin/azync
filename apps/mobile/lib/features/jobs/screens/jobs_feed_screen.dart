import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';
import 'package:mobile/features/jobs/screens/job_match_summary_banner.dart';

/// `LS-J01` DB-First Jobs Feed (`/jobs`).
class JobsFeedScreen extends StatefulWidget {
  const JobsFeedScreen({
    super.key,
    required this.state,
    required this.onFilterChanged,
    required this.onRefresh,
    required this.onToggleSave,
    required this.onOpenDetail,
  });

  final JobsFeedUiState state;
  final ValueChanged<JobsFeedFilter> onFilterChanged;
  final Future<void> Function() onRefresh;
  final ValueChanged<String> onToggleSave;
  final ValueChanged<String> onOpenDetail;

  @override
  State<JobsFeedScreen> createState() => _JobsFeedScreenState();
}

class _JobsFeedScreenState extends State<JobsFeedScreen> {
  late final TextEditingController _searchController;

  @override
  void initState() {
    super.initState();
    _searchController = TextEditingController(text: widget.state.filter.query);
  }

  @override
  void didUpdateWidget(covariant JobsFeedScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.state.filter.query != _searchController.text) {
      _searchController.text = widget.state.filter.query;
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _pickLocation(
    BuildContext context,
    JobsFeedFilter filter,
  ) async {
    final locations = widget.state.availableLocations;
    final options = <String>[
      AzyncLocalizationsVi.jobsFilterLocationAll,
      ...locations,
    ];
    final current = (filter.location ?? '').trim().isNotEmpty
        ? filter.location!.trim()
        : AzyncLocalizationsVi.jobsFilterLocationAll;
    final selected = await showAzyncAdaptiveOptionPicker<String>(
      context: context,
      title: AzyncLocalizationsVi.jobsFilterLocation,
      options: options,
      labelBuilder: (v) => v,
      initialValue: current,
    );
    if (selected == null) return;
    final nextLocation =
        selected == AzyncLocalizationsVi.jobsFilterLocationAll ? null : selected;
    widget.onFilterChanged(
      filter.copyWith(location: () => nextLocation),
    );
  }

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
    final filter = widget.state.filter;
    final items = widget.state.filteredItems;

    return Scaffold(
      key: const Key('jobs_feed_screen_root'),
      appBar: const AzyncAdaptiveAppBar(
        title: Text(AzyncLocalizationsVi.jobsFeedTitle),
      ),
      body: SafeArea(
        child: AzyncAdaptiveRefresh(
          onRefresh: widget.onRefresh,
          slivers: <Widget>[
            SliverPadding(
              padding: EdgeInsets.fromLTRB(
                horizontalMargin,
                AzyncPrimitiveTokens.space12,
                horizontalMargin,
                AzyncPrimitiveTokens.space16,
              ),
              sliver: SliverList(
                delegate: SliverChildListDelegate(
                  <Widget>[
                    Semantics(
                      label: AzyncLocalizationsVi.jobsSearchSemanticsLabel,
                      textField: true,
                      child: TextField(
                        key: const Key('jobs_search_field'),
                        controller: _searchController,
                        onChanged: (q) =>
                            widget.onFilterChanged(filter.copyWith(query: q)),
                        decoration: InputDecoration(
                          hintText: AzyncLocalizationsVi.jobsSearchHint,
                          prefixIcon: const Icon(Icons.search),
                          suffixIcon: filter.query.isNotEmpty
                              ? ConstrainedBox(
                                  constraints: BoxConstraints(
                                    minWidth: minTarget,
                                    minHeight: minTarget,
                                  ),
                                  child: IconButton(
                                    key: const Key('jobs_search_clear_btn'),
                                    tooltip: AzyncLocalizationsVi
                                        .jobsSearchClearTooltip,
                                    onPressed: () {
                                      _searchController.clear();
                                      widget.onFilterChanged(
                                        filter.copyWith(query: ''),
                                      );
                                    },
                                    icon: const Icon(Icons.close),
                                  ),
                                )
                              : null,
                        ),
                      ),
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: <Widget>[
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_all'),
                            label: AzyncLocalizationsVi.jobsFilterAll,
                            selected: !filter.savedOnly &&
                                filter.workMode == null &&
                                (filter.location ?? '').trim().isEmpty,
                            minTarget: minTarget,
                            onSelected: () => widget.onFilterChanged(
                              filter.copyWith(
                                query: _searchController.text,
                                savedOnly: false,
                                workMode: () => null,
                                location: () => null,
                              ),
                            ),
                          ),
                          const SizedBox(width: AzyncPrimitiveTokens.space8),
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_location'),
                            label: (filter.location ?? '').trim().isNotEmpty
                                ? filter.location!.trim()
                                : AzyncLocalizationsVi.jobsFilterLocation,
                            selected: (filter.location ?? '').trim().isNotEmpty,
                            minTarget: minTarget,
                            onSelected: () => _pickLocation(context, filter),
                          ),
                          const SizedBox(width: AzyncPrimitiveTokens.space8),
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_saved'),
                            label: AzyncLocalizationsVi.jobsFilterSaved,
                            selected: filter.savedOnly,
                            minTarget: minTarget,
                            onSelected: () => widget.onFilterChanged(
                              filter.copyWith(savedOnly: !filter.savedOnly),
                            ),
                          ),
                          const SizedBox(width: AzyncPrimitiveTokens.space8),
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_remote'),
                            label: AzyncLocalizationsVi.jobsFilterRemote,
                            selected: filter.workMode == JobWorkMode.remote,
                            minTarget: minTarget,
                            onSelected: () => widget.onFilterChanged(
                              filter.copyWith(
                                workMode: () =>
                                    filter.workMode == JobWorkMode.remote
                                        ? null
                                        : JobWorkMode.remote,
                              ),
                            ),
                          ),
                          const SizedBox(width: AzyncPrimitiveTokens.space8),
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_hybrid'),
                            label: AzyncLocalizationsVi.jobsFilterHybrid,
                            selected: filter.workMode == JobWorkMode.hybrid,
                            minTarget: minTarget,
                            onSelected: () => widget.onFilterChanged(
                              filter.copyWith(
                                workMode: () =>
                                    filter.workMode == JobWorkMode.hybrid
                                        ? null
                                        : JobWorkMode.hybrid,
                              ),
                            ),
                          ),
                          const SizedBox(width: AzyncPrimitiveTokens.space8),
                          _FilterChipItem(
                            chipKey: const Key('jobs_filter_onsite'),
                            label: AzyncLocalizationsVi.jobsFilterOnsite,
                            selected: filter.workMode == JobWorkMode.onsite,
                            minTarget: minTarget,
                            onSelected: () => widget.onFilterChanged(
                              filter.copyWith(
                                workMode: () =>
                                    filter.workMode == JobWorkMode.onsite
                                        ? null
                                        : JobWorkMode.onsite,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space8),
                    Text(
                      AzyncLocalizationsVi.jobsDbOnlyNote,
                      style: textTheme.bodySmall?.copyWith(
                        color: semantic.textMuted,
                      ),
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                    if (widget.state.errorMessage != null) ...<Widget>[
                      Container(
                        key: const Key('jobs_error_banner'),
                        padding:
                            const EdgeInsets.all(AzyncPrimitiveTokens.space12),
                        decoration: BoxDecoration(
                          color: semantic.statusErrorContainer,
                          borderRadius: BorderRadius.circular(
                            AzyncComponentTokens.cardRadius,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: <Widget>[
                            Text(
                              widget.state.errorMessage!,
                              style: textTheme.bodySmall?.copyWith(
                                color: semantic.statusError,
                              ),
                            ),
                            const SizedBox(height: AzyncPrimitiveTokens.space8),
                            ConstrainedBox(
                              constraints: BoxConstraints(minHeight: minTarget),
                              child: TextButton(
                                key: const Key('jobs_retry_btn'),
                                onPressed: widget.onRefresh,
                                child: const Text(
                                  AzyncLocalizationsVi.profileErrorRetry,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: AzyncPrimitiveTokens.space12),
                    ],
                    if (widget.state.isLoading)
                      ...const <Widget>[
                        AzyncSkeletonPulse(height: 110),
                        SizedBox(height: AzyncPrimitiveTokens.space12),
                        AzyncSkeletonPulse(height: 110),
                        SizedBox(height: AzyncPrimitiveTokens.space12),
                        AzyncSkeletonPulse(height: 110),
                      ]
                    else if (items.isEmpty)
                      Card(
                        key: const Key('jobs_empty_state'),
                        child: Padding(
                          padding: const EdgeInsets.all(
                            AzyncPrimitiveTokens.space20,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: <Widget>[
                              Text(
                                filter.hasActiveFilter
                                    ? AzyncLocalizationsVi.jobsFilteredEmptyTitle
                                    : AzyncLocalizationsVi.jobsEmptyTitle,
                                style: textTheme.titleMedium,
                              ),
                              const SizedBox(
                                height: AzyncPrimitiveTokens.space8,
                              ),
                              Text(
                                filter.hasActiveFilter
                                    ? AzyncLocalizationsVi
                                        .jobsFilteredEmptySubtitle
                                    : AzyncLocalizationsVi.jobsEmptySubtitle,
                                style: textTheme.bodyMedium?.copyWith(
                                  color: semantic.textSecondary,
                                ),
                              ),
                              if (filter.hasActiveFilter) ...<Widget>[
                                const SizedBox(
                                  height: AzyncPrimitiveTokens.space16,
                                ),
                                ConstrainedBox(
                                  constraints:
                                      BoxConstraints(minHeight: minTarget),
                                  child: OutlinedButton(
                                    onPressed: () => widget.onFilterChanged(
                                      const JobsFeedFilter(),
                                    ),
                                    child: const Text(
                                      AzyncLocalizationsVi.jobsClearFiltersCta,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      )
                    else
                      ...items.map(
                        (job) => Padding(
                          padding: const EdgeInsets.only(
                            bottom: AzyncPrimitiveTokens.space12,
                          ),
                          child: _JobCard(
                            job: job,
                            minTarget: minTarget,
                            onTap: () => widget.onOpenDetail(job.id),
                            onToggleSave: () => widget.onToggleSave(job.id),
                          ),
                        ),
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
}

class _FilterChipItem extends StatelessWidget {
  const _FilterChipItem({
    required this.chipKey,
    required this.label,
    required this.selected,
    required this.minTarget,
    required this.onSelected,
  });

  final Key chipKey;
  final String label;
  final bool selected;
  final double minTarget;
  final VoidCallback onSelected;

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: BoxConstraints(minHeight: minTarget),
      child: FilterChip(
        key: chipKey,
        label: Text(label),
        selected: selected,
        onSelected: (_) => onSelected(),
      ),
    );
  }
}

class _JobCard extends StatelessWidget {
  const _JobCard({
    required this.job,
    required this.minTarget,
    required this.onTap,
    required this.onToggleSave,
  });

  final JobCardUi job;
  final double minTarget;
  final VoidCallback onTap;
  final VoidCallback onToggleSave;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;

    return Card(
      key: Key('jobs_card_${job.id}'),
      child: InkWell(
        borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(job.title, style: textTheme.titleMedium),
                        const SizedBox(height: AzyncPrimitiveTokens.space4),
                        Text(
                          job.company,
                          style: textTheme.bodyMedium?.copyWith(
                            color: semantic.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  ConstrainedBox(
                    constraints: BoxConstraints(
                      minWidth: minTarget,
                      minHeight: minTarget,
                    ),
                    child: IconButton(
                      key: Key('jobs_bookmark_btn_${job.id}'),
                      tooltip: job.isSaved
                          ? AzyncLocalizationsVi.jobsUnsaveTooltip
                          : AzyncLocalizationsVi.jobsSaveTooltip,
                      onPressed: onToggleSave,
                      icon: Icon(
                        job.isSaved ? Icons.bookmark : Icons.bookmark_border,
                        color: job.isSaved
                            ? semantic.brandAccent
                            : semantic.textSecondary,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space8),
              Wrap(
                spacing: AzyncPrimitiveTokens.space8,
                runSpacing: AzyncPrimitiveTokens.space4,
                children: <Widget>[
                  Text(
                    '${job.displayLocation} • ${job.workMode.labelVi}',
                    style: textTheme.bodySmall?.copyWith(
                      color: semantic.textMuted,
                    ),
                  ),
                  Text(
                    job.status.labelVi,
                    style: textTheme.labelSmall?.copyWith(
                      color: job.status == JobStatus.expired
                          ? semantic.statusWarning
                          : semantic.textSecondary,
                    ),
                  ),
                ],
              ),
              if (job.matchSummary != null) ...<Widget>[
                const SizedBox(height: AzyncPrimitiveTokens.space8),
                JobMatchSummaryBanner(summary: job.matchSummary!),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
