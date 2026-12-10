import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

class AccountEpochState {
  const AccountEpochState({
    required this.epoch,
    this.accountId,
    this.bearerToken,
  });

  final int epoch;
  final String? accountId;
  final String? bearerToken;

  bool get isAuthenticated => accountId != null && bearerToken != null;

  AccountEpochState copyWith({
    int? epoch,
    String? accountId,
    String? bearerToken,
  }) {
    return AccountEpochState(
      epoch: epoch ?? this.epoch,
      accountId: accountId,
      bearerToken: bearerToken,
    );
  }
}

/// Monotonic account epoch fence (`F03`, `P08.7`).
/// Every sign-in, account switch, or sign-out increments [epoch] and wipes
/// prior secure credentials before issuing/accepting new requests.
class AccountEpochNotifier extends Notifier<AccountEpochState> {
  @override
  AccountEpochState build() {
    return const AccountEpochState(epoch: 0);
  }

  Future<void> restoreFromSecureStore() async {
    final startEpoch = state.epoch;
    final store = ref.read(secureTokenStoreProvider);
    final saved = await store.readSession();
    if (saved == null || state.epoch != startEpoch) return;
    final nextEpoch = state.epoch + 1;
    state = AccountEpochState(
      epoch: nextEpoch,
      accountId: saved.accountId,
      bearerToken: saved.bearerToken,
    );
  }

  Future<void> signIn({
    required String accountId,
    required String bearerToken,
  }) async {
    final store = ref.read(secureTokenStoreProvider);
    final taskStore = ref.read(taskStateStoreProvider);
    final previousAccountId = state.accountId;
    final nextEpoch = state.epoch + 1;
    // Advance epoch and clear prior credentials synchronously before awaiting
    // storage so in-flight requests from the previous epoch are fenced at once.
    state = AccountEpochState(
      epoch: nextEpoch,
      accountId: null,
      bearerToken: null,
    );
    await store.clearAll();
    if (previousAccountId != null && previousAccountId != accountId) {
      await taskStore.clear();
      ref.read(pendingDeepLinkProvider.notifier).clear();
    } else {
      await taskStore.clearIfNotAccount(accountId);
    }
    if (state.epoch != nextEpoch) return;

    await store.writeSession(
      AuthSessionData(
        accountId: accountId,
        bearerToken: bearerToken,
        epoch: nextEpoch,
      ),
    );
    if (state.epoch != nextEpoch) return;

    state = AccountEpochState(
      epoch: nextEpoch,
      accountId: accountId,
      bearerToken: bearerToken,
    );
  }

  Future<void> switchAccount({
    required String accountId,
    required String bearerToken,
  }) async {
    await signIn(accountId: accountId, bearerToken: bearerToken);
  }

  Future<void> signOut() async {
    final store = ref.read(secureTokenStoreProvider);
    final taskStore = ref.read(taskStateStoreProvider);
    final nextEpoch = state.epoch + 1;
    state = AccountEpochState(
      epoch: nextEpoch,
      accountId: null,
      bearerToken: null,
    );
    await store.clearAll();
    await taskStore.clear();
    ref.read(pendingDeepLinkProvider.notifier).clear();
  }
}

final accountEpochProvider =
    NotifierProvider<AccountEpochNotifier, AccountEpochState>(
  AccountEpochNotifier.new,
);
