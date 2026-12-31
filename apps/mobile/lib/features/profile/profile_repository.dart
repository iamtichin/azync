import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/network/epoch_http_client.dart';

class ProfileRepository {
  ProfileRepository({required this.client});

  final EpochHttpClient client;

  Future<EpochGuardedResult<CareerProfileView>> fetchProfile() {
    return client.getFenced<CareerProfileView>(
      '/profile',
      decode: CareerProfileView.fromJson,
    );
  }

  Future<EpochGuardedResult<CareerProfileView>> patchBasics({
    required PatchProfileInput input,
    required String idempotencyKey,
  }) {
    return patchBasicsRaw(
      body: input.toJson(),
      idempotencyKey: idempotencyKey,
    );
  }

  Future<EpochGuardedResult<CareerProfileView>> patchBasicsRaw({
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.patchIdempotent(
      '/profile',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> patchGoal({
    required PatchCareerGoalInput input,
    required String idempotencyKey,
  }) {
    return patchGoalRaw(
      body: input.toJson(),
      idempotencyKey: idempotencyKey,
    );
  }

  Future<EpochGuardedResult<CareerProfileView>> patchGoalRaw({
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.patchIdempotent(
      '/profile/goal',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> createSkill({
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.postIdempotent(
      '/profile/skills',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> updateSkill({
    required String skillId,
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.patchIdempotent(
      '/profile/skills/$skillId',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> deleteSkill({
    required String skillId,
    int? expectedVersion,
    required String idempotencyKey,
  }) async {
    final res = await client.deleteIdempotent(
      '/profile/skills/$skillId',
      idempotencyKey: idempotencyKey,
      body: expectedVersion != null
          ? <String, dynamic>{'expectedVersion': expectedVersion}
          : null,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> createProject({
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.postIdempotent(
      '/profile/projects',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> updateProject({
    required String projectId,
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.patchIdempotent(
      '/profile/projects/$projectId',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> deleteProject({
    required String projectId,
    int? expectedVersion,
    required String idempotencyKey,
  }) async {
    final res = await client.deleteIdempotent(
      '/profile/projects/$projectId',
      idempotencyKey: idempotencyKey,
      body: expectedVersion != null
          ? <String, dynamic>{'expectedVersion': expectedVersion}
          : null,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> createExperience({
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.postIdempotent(
      '/profile/experiences',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> updateExperience({
    required String experienceId,
    required Map<String, dynamic> body,
    required String idempotencyKey,
  }) async {
    final res = await client.patchIdempotent(
      '/profile/experiences/$experienceId',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    return _decodeViewResult(res);
  }

  Future<EpochGuardedResult<CareerProfileView>> deleteExperience({
    required String experienceId,
    int? expectedVersion,
    required String idempotencyKey,
  }) async {
    final res = await client.deleteIdempotent(
      '/profile/experiences/$experienceId',
      idempotencyKey: idempotencyKey,
      body: expectedVersion != null
          ? <String, dynamic>{'expectedVersion': expectedVersion}
          : null,
    );
    return _decodeViewResult(res);
  }

  EpochGuardedResult<CareerProfileView> _decodeViewResult(
    EpochGuardedResult<Map<String, dynamic>> raw,
  ) {
    if (raw.isStale || raw.data == null) {
      return EpochGuardedResult<CareerProfileView>.discarded(
        requestEpoch: raw.requestEpoch,
        currentEpoch: raw.currentEpoch,
      );
    }
    return EpochGuardedResult<CareerProfileView>.accepted(
      data: CareerProfileView.fromJson(raw.data!),
      epoch: raw.currentEpoch,
    );
  }
}

final profileRepositoryProvider = Provider<ProfileRepository>((ref) {
  return ProfileRepository(client: ref.watch(epochHttpClientProvider));
});
