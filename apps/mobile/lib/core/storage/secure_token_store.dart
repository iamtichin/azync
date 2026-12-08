import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class AuthSessionData {
  const AuthSessionData({
    required this.accountId,
    required this.bearerToken,
    required this.epoch,
  });

  final String accountId;
  final String bearerToken;
  final int epoch;

  Map<String, dynamic> toJson() => <String, dynamic>{
        'accountId': accountId,
        'bearerToken': bearerToken,
        'epoch': epoch,
      };

  static AuthSessionData? tryParse(String? raw) {
    if (raw == null || raw.isEmpty) return null;
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! Map<String, dynamic>) return null;
      final accountId = decoded['accountId'];
      final bearerToken = decoded['bearerToken'];
      final epoch = decoded['epoch'];
      if (accountId is String &&
          accountId.isNotEmpty &&
          bearerToken is String &&
          bearerToken.isNotEmpty &&
          epoch is int &&
          epoch >= 0) {
        return AuthSessionData(
          accountId: accountId,
          bearerToken: bearerToken,
          epoch: epoch,
        );
      }
      return null;
    } catch (_) {
      return null;
    }
  }
}

/// Secure storage interface for session credentials (`P08.7`).
/// Never writes sensitive tokens to unencrypted SharedPreferences or plain files.
abstract class SecureTokenStore {
  Future<AuthSessionData?> readSession();
  Future<void> writeSession(AuthSessionData session);
  Future<void> clearAll();
}

class FlutterSecureStorageTokenStore implements SecureTokenStore {
  FlutterSecureStorageTokenStore({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              aOptions: AndroidOptions(
                encryptedSharedPreferences: true,
                resetOnError: true,
              ),
            );

  static const _sessionKey = 'azync_secure_session_v1';
  final FlutterSecureStorage _storage;

  @override
  Future<AuthSessionData?> readSession() async {
    final raw = await _storage.read(key: _sessionKey);
    return AuthSessionData.tryParse(raw);
  }

  @override
  Future<void> writeSession(AuthSessionData session) async {
    await _storage.write(
      key: _sessionKey,
      value: jsonEncode(session.toJson()),
    );
  }

  @override
  Future<void> clearAll() async {
    await _storage.delete(key: _sessionKey);
  }
}

/// Deterministic in-memory secure store for unit/widget tests (`F01`, `P08.7`).
class InMemorySecureTokenStore implements SecureTokenStore {
  AuthSessionData? _session;
  int clearCount = 0;

  @override
  Future<AuthSessionData?> readSession() async => _session;

  @override
  Future<void> writeSession(AuthSessionData session) async {
    _session = session;
  }

  @override
  Future<void> clearAll() async {
    _session = null;
    clearCount += 1;
  }
}

final secureTokenStoreProvider = Provider<SecureTokenStore>(
  (ref) => FlutterSecureStorageTokenStore(),
);
