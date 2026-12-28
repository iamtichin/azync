import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/onboarding/state/onboarding_controller.dart';

enum AuthStatus {
  initial,
  loading,
  unauthenticated,
  awaitingVerification,
  authenticated,
}

class AuthState {
  const AuthState({
    this.status = AuthStatus.initial,
    this.profile,
    this.isSubmitting = false,
    this.errorMessage,
    this.pendingVerificationEmail,
    this.infoNotice,
  });

  final AuthStatus status;
  final MeProfileResponse? profile;
  final bool isSubmitting;
  final String? errorMessage;
  final String? pendingVerificationEmail;
  final String? infoNotice;

  bool get isAuthenticated =>
      status == AuthStatus.authenticated && profile != null;

  bool get isOnboardingCompleted => profile?.onboarding.isCompleted ?? false;

  AuthState copyWith({
    AuthStatus? status,
    MeProfileResponse? profile,
    bool clearProfile = false,
    bool? isSubmitting,
    String? errorMessage,
    bool clearError = false,
    String? pendingVerificationEmail,
    bool clearPendingVerification = false,
    String? infoNotice,
    bool clearInfo = false,
  }) {
    return AuthState(
      status: status ?? this.status,
      profile: clearProfile ? null : (profile ?? this.profile),
      isSubmitting: isSubmitting ?? this.isSubmitting,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      pendingVerificationEmail: clearPendingVerification
          ? null
          : (pendingVerificationEmail ?? this.pendingVerificationEmail),
      infoNotice: clearInfo ? null : (infoNotice ?? this.infoNotice),
    );
  }
}

/// Bridges Riverpod auth & onboarding state changes to GoRouter `refreshListenable`.
class AuthRouterRefreshNotifier extends ChangeNotifier {
  void trigger() => notifyListeners();
}

final authRouterRefreshProvider = Provider<AuthRouterRefreshNotifier>((ref) {
  final notifier = AuthRouterRefreshNotifier();
  ref.onDispose(notifier.dispose);
  return notifier;
});

class AuthController extends Notifier<AuthState> {
  static const String defaultDeviceId = 'mobile-primary';

  @override
  AuthState build() {
    return const AuthState();
  }

  void _notifyRouter() {
    ref.read(authRouterRefreshProvider).trigger();
  }

  Future<void> bootSession() async {
    state = state.copyWith(
      status: AuthStatus.loading,
      clearError: true,
      clearInfo: true,
    );
    _notifyRouter();

    await ref.read(accountEpochProvider.notifier).restoreFromSecureStore();
    final epochState = ref.read(accountEpochProvider);
    if (!epochState.isAuthenticated) {
      ref.read(onboardingControllerProvider.notifier).clear();
      state = const AuthState(status: AuthStatus.unauthenticated);
      _notifyRouter();
      return;
    }

    try {
      final result = await ref.read(authRepositoryProvider).fetchMe();
      if (result.isStale || result.data == null) {
        return;
      }
      final profile = result.data!;
      ref.read(onboardingControllerProvider.notifier).syncFromServer(
            profile.onboarding,
          );
      state = AuthState(
        status: AuthStatus.authenticated,
        profile: profile,
      );
      _notifyRouter();
    } catch (error) {
      await ref.read(accountEpochProvider.notifier).signOut();
      ref.read(onboardingControllerProvider.notifier).clear();
      state = AuthState(
        status: AuthStatus.unauthenticated,
        errorMessage: _mapAuthError(error),
      );
      _notifyRouter();
    }
  }

  Future<bool> signIn({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(
      isSubmitting: true,
      clearError: true,
      clearInfo: true,
    );
    try {
      final res = await ref.read(authRepositoryProvider).signIn(
            email: email,
            password: password,
          );
      await ref.read(accountEpochProvider.notifier).signIn(
            accountId: res.profile.accountId,
            bearerToken: res.bearerToken,
          );
      ref.read(onboardingControllerProvider.notifier).syncFromServer(
            res.profile.onboarding,
          );
      state = AuthState(
        status: AuthStatus.authenticated,
        profile: res.profile,
      );
      _notifyRouter();
      return true;
    } catch (error) {
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: _mapAuthError(error, isSignIn: true),
      );
      return false;
    }
  }

  Future<bool> signUp({
    required String email,
    required String password,
    required String name,
  }) async {
    state = state.copyWith(
      isSubmitting: true,
      clearError: true,
      clearInfo: true,
    );
    try {
      final res = await ref.read(authRepositoryProvider).signUp(
            email: email,
            password: password,
            name: name,
          );
      state = state.copyWith(
        status: AuthStatus.awaitingVerification,
        isSubmitting: false,
        pendingVerificationEmail: res.email,
        infoNotice: AzyncLocalizationsVi.authVerificationMessage(res.email),
      );
      _notifyRouter();
      return true;
    } catch (error) {
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: _mapAuthError(error),
      );
      return false;
    }
  }

  Future<String?> fetchDevVerificationToken() async {
    final email = state.pendingVerificationEmail;
    if (email == null || email.isEmpty) return null;
    state = state.copyWith(isSubmitting: true, clearError: true);
    final token = await ref
        .read(authRepositoryProvider)
        .fetchDevVerificationToken(email: email);
    if (token == null) {
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: AzyncLocalizationsVi.authDevTokenUnavailableError,
      );
      return null;
    }
    state = state.copyWith(isSubmitting: false);
    return token;
  }

  Future<bool> verifyEmail({required String token}) async {
    state = state.copyWith(
      isSubmitting: true,
      clearError: true,
      clearInfo: true,
    );
    try {
      await ref.read(authRepositoryProvider).verifyEmail(token: token);
      state = state.copyWith(
        status: AuthStatus.unauthenticated,
        isSubmitting: false,
        clearPendingVerification: true,
        infoNotice: AzyncLocalizationsVi.authVerificationSuccessNotice,
      );
      _notifyRouter();
      return true;
    } catch (error) {
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: _mapAuthError(error),
      );
      return false;
    }
  }

  Future<void> requestPasswordReset({required String email}) async {
    state = state.copyWith(
      isSubmitting: true,
      clearError: true,
      clearInfo: true,
    );
    try {
      await ref.read(authRepositoryProvider).requestPasswordReset(
            email: email,
          );
    } catch (_) {
      // LF-01 anti-enumeration: never disclose account existence.
    }
    state = state.copyWith(
      isSubmitting: false,
      infoNotice: AzyncLocalizationsVi.authRecoveryNotice,
    );
  }

  void syncOnboardingView(OnboardingStateView onboarding) {
    final current = state.profile;
    if (current == null) return;
    state = state.copyWith(
      profile: current.copyWith(onboarding: onboarding),
    );
    _notifyRouter();
  }

  Future<void> signOut({String deviceId = defaultDeviceId}) async {
    state = state.copyWith(isSubmitting: true, clearError: true);
    final repo = ref.read(authRepositoryProvider);
    final epoch = ref.read(accountEpochProvider).epoch;
    await repo.revokeDeviceBindingBestEffort(
      deviceId: deviceId,
      idempotencyKey: 'revoke-$deviceId-e$epoch',
    );
    await repo.signOutBestEffort(idempotencyKey: 'signout-e$epoch');
    await ref.read(accountEpochProvider.notifier).signOut();
    ref.read(onboardingControllerProvider.notifier).clear();
    state = const AuthState(status: AuthStatus.unauthenticated);
    _notifyRouter();
  }

  Future<bool> deleteAccount() async {
    state = state.copyWith(isSubmitting: true, clearError: true);
    final epoch = ref.read(accountEpochProvider).epoch;
    try {
      final res = await ref.read(authRepositoryProvider).deleteAccount(
            idempotencyKey: 'delete-account-e$epoch',
          );
      if (res.isStale) {
        state = state.copyWith(isSubmitting: false);
        return false;
      }
      await ref.read(accountEpochProvider.notifier).signOut();
      ref.read(onboardingControllerProvider.notifier).clear();
      state = const AuthState(status: AuthStatus.unauthenticated);
      _notifyRouter();
      return true;
    } catch (error) {
      state = state.copyWith(
        isSubmitting: false,
        errorMessage: _mapAuthError(error),
      );
      return false;
    }
  }

  String _mapAuthError(Object error, {bool isSignIn = false}) {
    if (error is DioException) {
      if (error.type == DioExceptionType.connectionError ||
          error.type == DioExceptionType.connectionTimeout ||
          error.type == DioExceptionType.sendTimeout ||
          error.type == DioExceptionType.receiveTimeout) {
        return AzyncLocalizationsVi.errorNetworkOffline;
      }
      final status = error.response?.statusCode;
      if (isSignIn && (status == 401 || status == 403)) {
        return AzyncLocalizationsVi.authSignInFailedError;
      }
    }
    final boundary = EpochHttpClient.parseBoundaryError(error);
    if (boundary != null) {
      return AzyncLocalizations.vi.errorForCode(
        _wireErrorCode(boundary.errorCode),
      );
    }
    if (error is DioException) {
      final status = error.response?.statusCode;
      if (status == 400) return AzyncLocalizationsVi.errorValidationFailed;
      if (status == 401) return AzyncLocalizationsVi.errorUnauthenticated;
      if (status == 403) return AzyncLocalizationsVi.errorForbidden;
      if (status == 429) return AzyncLocalizationsVi.errorRateLimited;
    }
    return AzyncLocalizationsVi.errorUnknown;
  }

  static String _wireErrorCode(CanonicalErrorCode code) {
    switch (code) {
      case CanonicalErrorCode.unauthenticated:
        return 'UNAUTHENTICATED';
      case CanonicalErrorCode.versionConflict:
        return 'VERSION_CONFLICT';
      case CanonicalErrorCode.rateLimited:
        return 'RATE_LIMITED';
      case CanonicalErrorCode.validationFailed:
        return 'VALIDATION_FAILED';
      case CanonicalErrorCode.forbidden:
        return 'FORBIDDEN';
      default:
        return 'UNKNOWN';
    }
  }
}

final authControllerProvider = NotifierProvider<AuthController, AuthState>(
  AuthController.new,
);
