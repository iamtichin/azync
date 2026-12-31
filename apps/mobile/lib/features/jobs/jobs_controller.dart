import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/features/jobs/jobs_repository.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';

@immutable
class JobsFeatureState {
  const JobsFeatureState({
    this.feed = const JobsFeedUiState(),
    this.activeDetail,
    this.isDetailLoading = false,
    this.detailErrorMessage,
  });

  final JobsFeedUiState feed;
  final JobDetailUi? activeDetail;
  final bool isDetailLoading;
  final String? detailErrorMessage;

  JobsFeatureState copyWith({
    JobsFeedUiState? feed,
    JobDetailUi? Function()? activeDetail,
    bool? isDetailLoading,
    String? Function()? detailErrorMessage,
  }) {
    return JobsFeatureState(
      feed: feed ?? this.feed,
      activeDetail: activeDetail != null ? activeDetail() : this.activeDetail,
      isDetailLoading: isDetailLoading ?? this.isDetailLoading,
      detailErrorMessage: detailErrorMessage != null
          ? detailErrorMessage()
          : this.detailErrorMessage,
    );
  }
}

class JobsController extends StateNotifier<JobsFeatureState> {
  JobsController({
    required this.repository,
  }) : super(const JobsFeatureState());

  final JobsRepository repository;
  int _loadSeq = 0;
  int _detailSeq = 0;

  void resetForEpochChange() {
    _loadSeq += 1;
    _detailSeq += 1;
    state = const JobsFeatureState();
  }

  Future<void> updateFilter(JobsFeedFilter filter) {
    final prev = state.feed.filter;
    final changed = prev.query != filter.query ||
        prev.location != filter.location ||
        prev.workMode != filter.workMode ||
        prev.savedOnly != filter.savedOnly;
    state = state.copyWith(
      feed: JobsFeedUiState(
        items: state.feed.items,
        filter: filter,
        cachedLocations: state.feed.cachedLocations,
        isServerFiltered: state.feed.isServerFiltered,
        isLoading: state.feed.isLoading,
        isRefreshing: state.feed.isRefreshing,
        errorMessage: state.feed.errorMessage,
      ),
    );
    if (changed) {
      return loadJobs();
    }
    return Future<void>.value();
  }

  Future<void> loadJobs({bool isRefresh = false}) async {
    final seq = ++_loadSeq;
    final activeFilter = state.feed.filter;
    state = state.copyWith(
      feed: JobsFeedUiState(
        items: state.feed.items,
        filter: activeFilter,
        cachedLocations: state.feed.cachedLocations,
        isServerFiltered: true,
        isLoading: !isRefresh && state.feed.items.isEmpty,
        isRefreshing: isRefresh,
      ),
    );

    try {
      final result = await repository.fetchJobs(
        query: activeFilter.query,
        location: activeFilter.location,
        workMode: _toContractWorkModeFilter(activeFilter.workMode),
        savedOnly: activeFilter.savedOnly,
      );
      if (!mounted || result.isStale || result.data == null || seq != _loadSeq) {
        return;
      }
      final cards = result.data!.items.map(_toCardUi).toList();
      final nextCachedLocations = <String>{
        ...state.feed.cachedLocations,
        ...cards.map((e) => (e.location ?? '').trim()).where((e) => e.isNotEmpty),
      }.toList()
        ..sort();
      state = state.copyWith(
        feed: JobsFeedUiState(
          items: cards,
          filter: state.feed.filter,
          cachedLocations: nextCachedLocations,
          isServerFiltered: true,
        ),
      );
    } catch (err) {
      if (!mounted || seq != _loadSeq) return;
      state = state.copyWith(
        feed: JobsFeedUiState(
          items: state.feed.items,
          filter: state.feed.filter,
          cachedLocations: state.feed.cachedLocations,
          isServerFiltered: state.feed.isServerFiltered,
          errorMessage: _localizeError(err),
        ),
      );
    }
  }

  Future<void> loadJobDetail(String jobId) async {
    final seq = ++_detailSeq;
    state = state.copyWith(
      isDetailLoading: true,
      detailErrorMessage: () => null,
    );
    try {
      final result = await repository.fetchJobDetail(jobId);
      if (!mounted || result.isStale || result.data == null || seq != _detailSeq) {
        return;
      }
      state = state.copyWith(
        activeDetail: () => _toDetailUi(result.data!),
        isDetailLoading: false,
        detailErrorMessage: () => null,
      );
    } catch (err) {
      if (!mounted || seq != _detailSeq) return;
      state = state.copyWith(
        isDetailLoading: false,
        detailErrorMessage: () => _localizeError(err),
      );
    }
  }

  Future<void> toggleSave(String jobId) async {
    final currentCard =
        state.feed.items.where((e) => e.id == jobId).firstOrNull;
    final currentSaved = currentCard?.isSaved ??
        (state.activeDetail?.id == jobId ? state.activeDetail!.isSaved : false);
    final nextSaved = !currentSaved;

    try {
      final result = await repository.setSaved(
        jobId: jobId,
        save: nextSaved,
        idempotencyKey: 'save_job_${jobId}_$nextSaved',
      );
      if (!mounted || result.isStale || result.data == null) return;
      final confirmedSaved = result.data!.isSaved;

      final updatedItems = state.feed.items
          .map((item) =>
              item.id == jobId ? item.copyWith(isSaved: confirmedSaved) : item)
          .toList();
      final detail = state.activeDetail;
      final updatedDetail = detail != null && detail.id == jobId
          ? JobDetailUi(
              id: detail.id,
              title: detail.title,
              company: detail.company,
              location: detail.location,
              workMode: detail.workMode,
              salaryDisplay: detail.salaryDisplay,
              deadline: detail.deadline,
              status: detail.status,
              isSaved: confirmedSaved,
              descriptionSections: detail.descriptionSections,
              requirementsSections: detail.requirementsSections,
              benefitsSections: detail.benefitsSections,
              sourceKey: detail.sourceKey,
              fetchedAt: detail.fetchedAt,
              sourceUrl: detail.sourceUrl,
              matchSummary: detail.matchSummary,
            )
          : detail;

      state = state.copyWith(
        feed: JobsFeedUiState(
          items: updatedItems,
          filter: state.feed.filter,
          cachedLocations: state.feed.cachedLocations,
          isServerFiltered: state.feed.isServerFiltered,
        ),
        activeDetail: () => updatedDetail,
      );
    } catch (err) {
      if (!mounted) return;
      state = state.copyWith(
        feed: JobsFeedUiState(
          items: state.feed.items,
          filter: state.feed.filter,
          cachedLocations: state.feed.cachedLocations,
          isServerFiltered: state.feed.isServerFiltered,
          errorMessage: _localizeError(err),
        ),
      );
    }
  }

  String _localizeError(Object err) => EpochHttpClient.localizeError(err);

  static ContractWorkMode? _toContractWorkModeFilter(JobWorkMode? mode) {
    switch (mode) {
      case JobWorkMode.onsite:
        return ContractWorkMode.onsite;
      case JobWorkMode.hybrid:
        return ContractWorkMode.hybrid;
      case JobWorkMode.remote:
        return ContractWorkMode.remote;
      case JobWorkMode.unknown:
        return ContractWorkMode.unknown;
      case null:
        return null;
    }
  }

  static JobCardUi _toCardUi(JobCardSummary dto) {
    return JobCardUi(
      id: dto.id,
      title: dto.title,
      company: dto.company,
      location: dto.location,
      workMode: _fromContractWorkMode(dto.workMode),
      salaryDisplay: dto.salaryText,
      status: dto.status == ContractJobStatus.expired
          ? JobStatus.expired
          : JobStatus.active,
      isSaved: dto.isSaved,
      matchSummary: dto.matchSummary == null
          ? null
          : JobMatchSummaryUi(
              matchTier: dto.matchSummary!.matchTier.name,
              summaryVi: dto.matchSummary!.summaryVi,
              isStale: dto.matchSummary!.isStale,
            ),
    );
  }

  static JobDetailUi _toDetailUi(JobDetailView dto) {
    final sections = dto.description
        .split('\n\n')
        .map((s) => s.trim())
        .where((s) => s.isNotEmpty)
        .toList();
    return JobDetailUi(
      id: dto.id,
      title: dto.title,
      company: dto.company,
      location: dto.location,
      workMode: _fromContractWorkMode(dto.workMode),
      salaryDisplay: dto.salaryText,
      deadline: dto.validThrough,
      status: dto.status == ContractJobStatus.expired
          ? JobStatus.expired
          : JobStatus.active,
      isSaved: dto.isSaved,
      descriptionSections: sections,
      sourceKey: dto.provenance.sourceKey,
      fetchedAt: dto.provenance.lastSeenAt,
      sourceUrl: dto.provenance.canonicalUrl,
      matchSummary: dto.matchSummary == null
          ? null
          : JobMatchSummaryUi(
              matchTier: dto.matchSummary!.matchTier.name,
              summaryVi: dto.matchSummary!.summaryVi,
              isStale: dto.matchSummary!.isStale,
            ),
    );
  }

  static JobWorkMode _fromContractWorkMode(ContractWorkMode mode) {
    switch (mode) {
      case ContractWorkMode.onsite:
        return JobWorkMode.onsite;
      case ContractWorkMode.hybrid:
        return JobWorkMode.hybrid;
      case ContractWorkMode.remote:
        return JobWorkMode.remote;
      case ContractWorkMode.unknown:
        return JobWorkMode.unknown;
    }
  }
}

final jobsControllerProvider =
    StateNotifierProvider<JobsController, JobsFeatureState>((ref) {
  final controller = JobsController(
    repository: ref.watch(jobsRepositoryProvider),
  );
  ref.listen<AccountEpochState>(accountEpochProvider, (prev, next) {
    if (prev?.epoch != next.epoch || prev?.accountId != next.accountId) {
      controller.resetForEpochChange();
    }
  });
  return controller;
});
