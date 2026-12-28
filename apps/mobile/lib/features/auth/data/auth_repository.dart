import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/network/epoch_http_client.dart';

class SignInResult {
  const SignInResult({
    required this.bearerToken,
    required this.profile,
  });

  final String bearerToken;
  final MeProfileResponse profile;
}

class SignUpResult {
  const SignUpResult({
    required this.email,
    required this.requireEmailVerification,
  });

  final String email;
  final bool requireEmailVerification;
}

/// Repository wrapping Better Auth (`/api/auth/*`) and S01-01 domain routes
/// (`GET /me`, `PATCH /onboarding`, `POST /notifications/bindings/:deviceId/revoke`,
/// `PUT /notifications/preferences`, `POST /me/delete`, and fail-closed dev mailbox).
class AuthRepository {
  AuthRepository({
    required this.dio,
    required this.epochHttpClient,
  });

  final Dio dio;
  final EpochHttpClient epochHttpClient;

  static String? _boundText(String? raw, int maxLength) {
    final trimmed = raw?.trim();
    if (trimmed == null || trimmed.isEmpty) return null;
    return trimmed.length <= maxLength ? trimmed : trimmed.substring(0, maxLength);
  }

  Future<SignUpResult> signUp({
    required String email,
    required String password,
    required String name,
  }) async {
    await dio.post<Map<String, dynamic>>(
      '/api/auth/sign-up/email',
      data: <String, dynamic>{
        'email': email.trim(),
        'password': password,
        'name': name.trim(),
      },
    );
    return SignUpResult(
      email: email.trim(),
      requireEmailVerification: true,
    );
  }

  Future<void> verifyEmail({required String token}) async {
    await dio.get<dynamic>(
      '/api/auth/verify-email',
      queryParameters: <String, dynamic>{'token': token.trim()},
    );
  }

  /// Fetches the synthetic dev verification token when `AZYNC_DEV_AUTH_MAILBOX === 'true'`
  /// on non-production servers; fails closed (`null`) on 404 or any error.
  Future<String?> fetchDevVerificationToken({required String email}) async {
    try {
      final response = await dio.get<Map<String, dynamic>>(
        '/api/dev/synthetic-auth-outbox',
        queryParameters: <String, dynamic>{
          'email': email.trim(),
          'kind': 'verification',
        },
      );
      final token = response.data?['token'];
      if (token is String && token.isNotEmpty) {
        return token;
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  Future<SignInResult> signIn({
    required String email,
    required String password,
  }) async {
    final response = await dio.post<Map<String, dynamic>>(
      '/api/auth/sign-in/email',
      data: <String, dynamic>{
        'email': email.trim(),
        'password': password,
      },
    );
    final data = response.data ?? const <String, dynamic>{};
    final token = data['token'];
    if (token is! String || token.isEmpty) {
      throw DioException(
        requestOptions: response.requestOptions,
        response: response,
        type: DioExceptionType.badResponse,
      );
    }

    final meResponse = await dio.get<Map<String, dynamic>>(
      '/me',
      options: Options(
        headers: <String, dynamic>{'Authorization': 'Bearer $token'},
      ),
    );
    final profile = MeProfileResponse.fromJson(
      meResponse.data ?? const <String, dynamic>{},
    );
    return SignInResult(bearerToken: token, profile: profile);
  }

  Future<EpochGuardedResult<MeProfileResponse>> fetchMe() {
    return epochHttpClient.getFenced<MeProfileResponse>(
      '/me',
      decode: MeProfileResponse.fromJson,
    );
  }

  Future<EpochGuardedResult<OnboardingStateView>> patchOnboarding({
    required String idempotencyKey,
    required PatchOnboardingInput input,
  }) async {
    final skippableMark =
        input.markSkippedStep != null && input.markSkippedStep!.isSkippable
            ? input.markSkippedStep!.wireValue
            : null;

    final body = <String, dynamic>{
      'nextStep': input.nextStep.wireValue,
      'markSkippedStep': ?skippableMark,
      if (input.careerGoal != null)
        'careerGoal': <String, dynamic>{
          'targetRole': _boundText(input.careerGoal!.targetRole, 120),
          'level': input.careerGoal!.level?.wireValue,
          'location': _boundText(input.careerGoal!.location, 120),
        },
      if (input.careerContext != null)
        'careerContext': <String, dynamic>{
          'skills': input.careerContext!.skills
              .map((s) => _boundText(s, 60))
              .whereType<String>()
              .take(20)
              .toList(),
          'summaryNote': _boundText(input.careerContext!.summaryNote, 500),
        },
      if (input.agentDraft != null)
        'agentDraft': <String, dynamic>{
          'targetRole': _boundText(input.agentDraft!.targetRole, 120),
          'location': _boundText(input.agentDraft!.location, 120),
          'level': input.agentDraft!.level?.wireValue,
          'preferredDailyTime': input.agentDraft!.preferredDailyTime,
          'scheduleConsentDraft': input.agentDraft!.scheduleConsentDraft,
        },
      if (input.notificationChoice != null)
        'notificationChoice': input.notificationChoice!.wireValue,
      if (input.expectedVersion != null)
        'expectedVersion': input.expectedVersion,
    };

    final result = await epochHttpClient.patchIdempotent(
      '/onboarding',
      idempotencyKey: idempotencyKey,
      body: body,
    );
    if (result.isStale || result.data == null) {
      return EpochGuardedResult<OnboardingStateView>.discarded(
        requestEpoch: result.requestEpoch,
        currentEpoch: result.currentEpoch,
      );
    }
    return EpochGuardedResult<OnboardingStateView>.accepted(
      data: OnboardingStateView.fromJson(result.data!),
      epoch: result.currentEpoch,
    );
  }

  Future<void> requestPasswordReset({
    required String email,
    String? redirectTo,
  }) async {
    await dio.post<Map<String, dynamic>>(
      '/api/auth/request-password-reset',
      data: <String, dynamic>{
        'email': email.trim(),
        'redirectTo': ?redirectTo,
      },
    );
  }

  Future<void> updateNotificationPreferencesBestEffort({
    required bool pushConsentEnabled,
  }) async {
    try {
      await epochHttpClient.dio.put<Map<String, dynamic>>(
        '/notifications/preferences',
        data: <String, dynamic>{'pushConsentEnabled': pushConsentEnabled},
        options: Options(
          headers: <String, dynamic>{
            if (epochHttpClient.readEpochState().isAuthenticated)
              'Authorization':
                  'Bearer ${epochHttpClient.readEpochState().bearerToken}',
          },
        ),
      );
    } catch (_) {
      // Best-effort preference sync; local UI state stays responsive.
    }
  }

  Future<void> revokeDeviceBindingBestEffort({
    required String deviceId,
    required String idempotencyKey,
  }) async {
    try {
      await epochHttpClient.postIdempotent(
        '/notifications/bindings/$deviceId/revoke',
        idempotencyKey: idempotencyKey,
        body: const <String, dynamic>{'reason': 'user_logout'},
      );
    } catch (_) {
      // Best-effort revocation during logout; local session purge proceeds.
    }
  }

  Future<void> signOutBestEffort({required String idempotencyKey}) async {
    try {
      await epochHttpClient.postIdempotent(
        '/api/auth/sign-out',
        idempotencyKey: idempotencyKey,
        body: const <String, dynamic>{},
      );
    } catch (_) {
      // Best-effort server sign-out; local session purge proceeds.
    }
  }

  Future<EpochGuardedResult<Map<String, dynamic>>> deleteAccount({
    required String idempotencyKey,
  }) {
    return epochHttpClient.postIdempotent(
      '/me/delete',
      idempotencyKey: idempotencyKey,
      body: const <String, dynamic>{'reason': 'user_requested'},
    );
  }
}

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(
    dio: ref.watch(dioProvider),
    epochHttpClient: ref.watch(epochHttpClientProvider),
  );
});
