import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/network/epoch_http_client.dart';

class JobsRepository {
  JobsRepository({required this.client});

  final EpochHttpClient client;

  Future<EpochGuardedResult<JobsListResponse>> fetchJobs({
    String? query,
    String? location,
    ContractWorkMode? workMode,
    bool savedOnly = false,
  }) {
    final params = <String, dynamic>{
      if (query != null && query.trim().isNotEmpty) 'q': query.trim(),
      if (location != null && location.trim().isNotEmpty)
        'location': location.trim(),
      if (workMode != null) 'workMode': workMode.name,
      if (savedOnly) 'savedOnly': true,
    };
    return client.getFenced<JobsListResponse>(
      '/jobs',
      queryParameters: params.isEmpty ? null : params,
      decode: JobsListResponse.fromJson,
    );
  }

  Future<EpochGuardedResult<JobDetailView>> fetchJobDetail(String jobId) {
    return client.getFenced<JobDetailView>(
      '/jobs/$jobId',
      decode: JobDetailView.fromJson,
    );
  }

  Future<EpochGuardedResult<SavedJobMutationResponse>> setSaved({
    required String jobId,
    required bool save,
    required String idempotencyKey,
  }) async {
    final res = save
        ? await client.putIdempotent(
            '/saved-jobs/$jobId',
            idempotencyKey: idempotencyKey,
          )
        : await client.deleteIdempotent(
            '/saved-jobs/$jobId',
            idempotencyKey: idempotencyKey,
          );
    if (res.isStale || res.data == null) {
      return EpochGuardedResult<SavedJobMutationResponse>.discarded(
        requestEpoch: res.requestEpoch,
        currentEpoch: res.currentEpoch,
      );
    }
    return EpochGuardedResult<SavedJobMutationResponse>.accepted(
      data: SavedJobMutationResponse.fromJson(res.data!),
      epoch: res.currentEpoch,
    );
  }
}

final jobsRepositoryProvider = Provider<JobsRepository>((ref) {
  return JobsRepository(client: ref.watch(epochHttpClientProvider));
});
