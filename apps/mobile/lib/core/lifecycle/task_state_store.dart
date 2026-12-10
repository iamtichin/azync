import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';

/// Serializable non-secret task UI state snapshot for kill/resume recovery (`F05`).
/// Never stores bearer tokens or sensitive credentials.
class PersistedTaskUiState {
  const PersistedTaskUiState({
    required this.taskId,
    required this.accountId,
    required this.state,
    required this.revision,
    required this.activeRoute,
    this.draftAnswers = const <String, dynamic>{},
  });

  final String taskId;
  final String accountId;
  final OrchestrationTaskState state;
  final int revision;
  final String activeRoute;
  final Map<String, dynamic> draftAnswers;

  Map<String, dynamic> toJson() => <String, dynamic>{
        'taskId': taskId,
        'accountId': accountId,
        'state': state.name,
        'revision': revision,
        'activeRoute': activeRoute,
        'draftAnswers': draftAnswers,
      };

  static PersistedTaskUiState? tryParse(String? raw) {
    if (raw == null || raw.isEmpty) return null;
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! Map<String, dynamic>) return null;
      final taskId = decoded['taskId'];
      final accountId = decoded['accountId'];
      final stateName = decoded['state'];
      final revision = decoded['revision'];
      final activeRoute = decoded['activeRoute'];
      if (taskId is! String ||
          accountId is! String ||
          stateName is! String ||
          revision is! int ||
          activeRoute is! String) {
        return null;
      }
      final parsedState = OrchestrationTaskState.values.firstWhere(
        (e) => e.name == stateName,
        orElse: () => OrchestrationTaskState.unknown,
      );
      final rawDraft = decoded['draftAnswers'];
      return PersistedTaskUiState(
        taskId: taskId,
        accountId: accountId,
        state: parsedState,
        revision: revision,
        activeRoute: activeRoute,
        draftAnswers: rawDraft is Map<String, dynamic>
            ? Map<String, dynamic>.from(rawDraft)
            : const <String, dynamic>{},
      );
    } catch (_) {
      return null;
    }
  }
}

/// Abstract store for kill/resume task recovery (`F05`).
abstract class TaskStateStore {
  Future<void> save(PersistedTaskUiState state);
  Future<PersistedTaskUiState?> restore({required String expectedAccountId});
  Future<void> clearIfNotAccount(String expectedAccountId);
  Future<void> clear();
}

class InMemoryTaskStateStore implements TaskStateStore {
  String? _serialized;

  @override
  Future<void> save(PersistedTaskUiState state) async {
    _serialized = jsonEncode(state.toJson());
  }

  @override
  Future<PersistedTaskUiState?> restore({
    required String expectedAccountId,
  }) async {
    final parsed = PersistedTaskUiState.tryParse(_serialized);
    if (parsed == null || parsed.accountId != expectedAccountId) {
      return null;
    }
    return parsed;
  }

  @override
  Future<void> clearIfNotAccount(String expectedAccountId) async {
    final parsed = PersistedTaskUiState.tryParse(_serialized);
    if (parsed != null && parsed.accountId != expectedAccountId) {
      _serialized = null;
    }
  }

  @override
  Future<void> clear() async {
    _serialized = null;
  }
}

/// Encrypted persistent store for kill/resume task recovery (`F05`, `S00-13`).
/// Backed by `flutter_secure_storage` with `encryptedSharedPreferences: true`
/// so state survives Android `am force-stop` without leaking across accounts.
class FlutterSecureTaskStateStore implements TaskStateStore {
  FlutterSecureTaskStateStore({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              aOptions: AndroidOptions(
                encryptedSharedPreferences: true,
                resetOnError: true,
              ),
            );

  static const _stateKey = 'azync_task_ui_state_v1';
  final FlutterSecureStorage _storage;

  @override
  Future<void> save(PersistedTaskUiState state) async {
    await _storage.write(
      key: _stateKey,
      value: jsonEncode(state.toJson()),
    );
  }

  @override
  Future<PersistedTaskUiState?> restore({
    required String expectedAccountId,
  }) async {
    final raw = await _storage.read(key: _stateKey);
    final parsed = PersistedTaskUiState.tryParse(raw);
    if (parsed == null || parsed.accountId != expectedAccountId) {
      return null;
    }
    return parsed;
  }

  @override
  Future<void> clearIfNotAccount(String expectedAccountId) async {
    final raw = await _storage.read(key: _stateKey);
    if (raw == null || raw.isEmpty) return;
    final parsed = PersistedTaskUiState.tryParse(raw);
    if (parsed == null || parsed.accountId != expectedAccountId) {
      await _storage.delete(key: _stateKey);
    }
  }

  @override
  Future<void> clear() async {
    await _storage.delete(key: _stateKey);
  }
}

final taskStateStoreProvider = Provider<TaskStateStore>(
  (ref) => FlutterSecureTaskStateStore(),
);
