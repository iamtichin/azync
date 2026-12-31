import 'package:flutter/foundation.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';

enum JobWorkMode {
  onsite,
  hybrid,
  remote,
  unknown;

  String get labelVi {
    switch (this) {
      case JobWorkMode.onsite:
        return AzyncLocalizationsVi.jobsFilterOnsite;
      case JobWorkMode.hybrid:
        return AzyncLocalizationsVi.jobsFilterHybrid;
      case JobWorkMode.remote:
        return AzyncLocalizationsVi.jobsFilterRemote;
      case JobWorkMode.unknown:
        return AzyncLocalizationsVi.jobDetailUnknownValue;
    }
  }
}

enum JobStatus {
  active,
  expired;

  String get labelVi {
    switch (this) {
      case JobStatus.active:
        return AzyncLocalizationsVi.jobsStatusActive;
      case JobStatus.expired:
        return AzyncLocalizationsVi.jobsStatusExpired;
    }
  }
}

@immutable
class JobMatchSummaryUi {
  const JobMatchSummaryUi({
    required this.matchTier,
    required this.summaryVi,
    this.isStale = false,
  });

  final String matchTier;
  final String summaryVi;
  final bool isStale;
}

@immutable
class JobCardUi {
  const JobCardUi({
    required this.id,
    required this.title,
    required this.company,
    this.location,
    this.workMode = JobWorkMode.unknown,
    this.salaryDisplay,
    this.status = JobStatus.active,
    this.isSaved = false,
    this.matchSummary,
  });

  final String id;
  final String title;
  final String company;
  final String? location;
  final JobWorkMode workMode;
  final String? salaryDisplay;
  final JobStatus status;
  final bool isSaved;
  final JobMatchSummaryUi? matchSummary;

  String get displayLocation => (location ?? '').trim().isNotEmpty
      ? location!.trim()
      : AzyncLocalizationsVi.jobDetailUnknownValue;

  JobCardUi copyWith({bool? isSaved}) {
    return JobCardUi(
      id: id,
      title: title,
      company: company,
      location: location,
      workMode: workMode,
      salaryDisplay: salaryDisplay,
      status: status,
      isSaved: isSaved ?? this.isSaved,
      matchSummary: matchSummary,
    );
  }
}

@immutable
class JobDetailUi {
  const JobDetailUi({
    required this.id,
    required this.title,
    required this.company,
    this.location,
    this.workMode = JobWorkMode.unknown,
    this.salaryDisplay,
    this.deadline,
    this.status = JobStatus.active,
    this.isSaved = false,
    this.descriptionSections = const <String>[],
    this.requirementsSections = const <String>[],
    this.benefitsSections = const <String>[],
    required this.sourceKey,
    required this.fetchedAt,
    this.sourceUrl,
    this.matchSummary,
  });

  final String id;
  final String title;
  final String company;
  final String? location;
  final JobWorkMode workMode;
  final String? salaryDisplay;
  final String? deadline;
  final JobStatus status;
  final bool isSaved;
  final List<String> descriptionSections;
  final List<String> requirementsSections;
  final List<String> benefitsSections;
  final String sourceKey;
  final String fetchedAt;
  final String? sourceUrl;
  final JobMatchSummaryUi? matchSummary;

  String get displayLocation => (location ?? '').trim().isNotEmpty
      ? location!.trim()
      : AzyncLocalizationsVi.jobDetailUnknownValue;

  String get displaySalary => (salaryDisplay ?? '').trim().isNotEmpty
      ? salaryDisplay!.trim()
      : AzyncLocalizationsVi.jobDetailUnknownValue;

  String get displayDeadline => (deadline ?? '').trim().isNotEmpty
      ? deadline!.trim()
      : AzyncLocalizationsVi.jobDetailUnknownValue;
}

@immutable
class JobsFeedFilter {
  const JobsFeedFilter({
    this.query = '',
    this.location,
    this.workMode,
    this.savedOnly = false,
  });

  final String query;
  final String? location;
  final JobWorkMode? workMode;
  final bool savedOnly;

  bool get hasActiveFilter =>
      query.trim().isNotEmpty ||
      (location ?? '').trim().isNotEmpty ||
      workMode != null ||
      savedOnly;

  JobsFeedFilter copyWith({
    String? query,
    String? Function()? location,
    JobWorkMode? Function()? workMode,
    bool? savedOnly,
  }) {
    return JobsFeedFilter(
      query: query ?? this.query,
      location: location != null ? location() : this.location,
      workMode: workMode != null ? workMode() : this.workMode,
      savedOnly: savedOnly ?? this.savedOnly,
    );
  }
}

@immutable
class JobsFeedUiState {
  const JobsFeedUiState({
    this.items = const <JobCardUi>[],
    this.filter = const JobsFeedFilter(),
    this.cachedLocations = const <String>[],
    this.isServerFiltered = false,
    this.isLoading = false,
    this.isRefreshing = false,
    this.errorMessage,
  });

  final List<JobCardUi> items;
  final JobsFeedFilter filter;
  final List<String> cachedLocations;
  final bool isServerFiltered;
  final bool isLoading;
  final bool isRefreshing;
  final String? errorMessage;

  List<String> get availableLocations {
    final locs = <String>{
      ...cachedLocations.map((e) => e.trim()).where((e) => e.isNotEmpty),
      ...items.map((e) => (e.location ?? '').trim()).where((e) => e.isNotEmpty),
    }.toList();
    locs.sort();
    return locs;
  }

  List<JobCardUi> get filteredItems {
    if (isServerFiltered) {
      return filter.savedOnly
          ? items.where((item) => item.isSaved).toList()
          : items;
    }
    final q = filter.query.trim().toLowerCase();
    final loc = (filter.location ?? '').trim().toLowerCase();
    return items.where((item) {
      if (filter.savedOnly && !item.isSaved) return false;
      if (filter.workMode != null && item.workMode != filter.workMode) {
        return false;
      }
      if (loc.isNotEmpty && (item.location ?? '').trim().toLowerCase() != loc) {
        return false;
      }
      if (q.isNotEmpty) {
        final hay =
            '${item.title} ${item.company} ${item.location ?? ''}'.toLowerCase();
        if (!hay.contains(q)) return false;
      }
      return true;
    }).toList();
  }
}
