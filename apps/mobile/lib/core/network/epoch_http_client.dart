import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';

/// Default API base URL configurable via `--dart-define=AZYNC_API_BASE_URL=...`.
const String kDefaultApiBaseUrl = String.fromEnvironment(
  'AZYNC_API_BASE_URL',
  defaultValue: 'http://127.0.0.1:3000',
);

/// Result wrapper for epoch-fenced HTTP calls (`F03`).
class EpochGuardedResult<T> {
  const EpochGuardedResult._({
    required this.isStale,
    required this.requestEpoch,
    required this.currentEpoch,
    this.data,
  });

  factory EpochGuardedResult.accepted({
    required T data,
    required int epoch,
  }) =>
      EpochGuardedResult._(
        isStale: false,
        requestEpoch: epoch,
        currentEpoch: epoch,
        data: data,
      );

  factory EpochGuardedResult.discarded({
    required int requestEpoch,
    required int currentEpoch,
  }) =>
      EpochGuardedResult._(
        isStale: true,
        requestEpoch: requestEpoch,
        currentEpoch: currentEpoch,
      );

  final bool isStale;
  final int requestEpoch;
  final int currentEpoch;
  final T? data;
}

/// Dio client wrapper enforcing:
/// 1. Account epoch response fencing (`F03`) — late responses from an older
///    epoch or different account are discarded before reaching UI/state.
/// 2. In-flight idempotency mutex (`F08`) — concurrent/double-tap writes with
///    the same mutation key share a single HTTP call with `Idempotency-Key`.
class EpochHttpClient {
  EpochHttpClient({
    required this.dio,
    required this.readEpochState,
  });

  final Dio dio;
  final AccountEpochState Function() readEpochState;
  final Map<String, Future<EpochGuardedResult<Map<String, dynamic>>>>
      _inFlightMutations =
      <String, Future<EpochGuardedResult<Map<String, dynamic>>>>{};

  int get inFlightCount => _inFlightMutations.length;

  Future<EpochGuardedResult<T>> getFenced<T>(
    String path, {
    required T Function(Map<String, dynamic> json) decode,
    Map<String, dynamic>? queryParameters,
    Duration? receiveTimeout,
  }) async {
    final startState = readEpochState();
    final response = await dio.get<Map<String, dynamic>>(
      path,
      queryParameters: queryParameters,
      options: Options(
        headers: _authHeaders(startState),
        receiveTimeout: receiveTimeout,
      ),
    );

    final endState = readEpochState();
    if (endState.epoch != startState.epoch ||
        endState.accountId != startState.accountId) {
      return EpochGuardedResult<T>.discarded(
        requestEpoch: startState.epoch,
        currentEpoch: endState.epoch,
      );
    }

    final payload = response.data ?? <String, dynamic>{};
    return EpochGuardedResult<T>.accepted(
      data: decode(payload),
      epoch: endState.epoch,
    );
  }

  /// Deduplicates concurrent writes sharing [idempotencyKey] (`F08`) and
  /// fences the response against [AccountEpochState] (`F03`).
  Future<EpochGuardedResult<Map<String, dynamic>>> postIdempotent(
    String path, {
    required String idempotencyKey,
    required Map<String, dynamic> body,
    Duration? receiveTimeout,
  }) {
    return _mutateIdempotent(
      method: 'POST',
      path: path,
      idempotencyKey: idempotencyKey,
      body: body,
      receiveTimeout: receiveTimeout,
    );
  }

  /// Deduplicates concurrent PATCH writes sharing [idempotencyKey] (`F08`) and
  /// fences the response against [AccountEpochState] (`F03`).
  Future<EpochGuardedResult<Map<String, dynamic>>> patchIdempotent(
    String path, {
    required String idempotencyKey,
    required Map<String, dynamic> body,
    Duration? receiveTimeout,
  }) {
    return _mutateIdempotent(
      method: 'PATCH',
      path: path,
      idempotencyKey: idempotencyKey,
      body: body,
      receiveTimeout: receiveTimeout,
    );
  }

  /// Deduplicates concurrent PUT writes sharing [idempotencyKey] (`F08`) and
  /// fences the response against [AccountEpochState] (`F03`).
  Future<EpochGuardedResult<Map<String, dynamic>>> putIdempotent(
    String path, {
    required String idempotencyKey,
    Map<String, dynamic>? body,
    Duration? receiveTimeout,
  }) {
    return _mutateIdempotent(
      method: 'PUT',
      path: path,
      idempotencyKey: idempotencyKey,
      body: body,
      receiveTimeout: receiveTimeout,
    );
  }

  /// Deduplicates concurrent DELETE writes sharing [idempotencyKey] (`F08`) and
  /// fences the response against [AccountEpochState] (`F03`).
  Future<EpochGuardedResult<Map<String, dynamic>>> deleteIdempotent(
    String path, {
    required String idempotencyKey,
    Map<String, dynamic>? body,
    Duration? receiveTimeout,
  }) {
    return _mutateIdempotent(
      method: 'DELETE',
      path: path,
      idempotencyKey: idempotencyKey,
      body: body,
      receiveTimeout: receiveTimeout,
    );
  }

  Future<EpochGuardedResult<Map<String, dynamic>>> _mutateIdempotent({
    required String method,
    required String path,
    required String idempotencyKey,
    Map<String, dynamic>? body,
    Duration? receiveTimeout,
  }) {
    final startState = readEpochState();
    final mutexKey = '${startState.epoch}:$method:$path:$idempotencyKey';

    final existing = _inFlightMutations[mutexKey];
    if (existing != null) {
      return existing;
    }

    final future = _executeMutation(
      method: method,
      path: path,
      idempotencyKey: idempotencyKey,
      body: body,
      receiveTimeout: receiveTimeout,
      startState: startState,
    ).whenComplete(() {
      _inFlightMutations.remove(mutexKey);
    });

    _inFlightMutations[mutexKey] = future;
    return future;
  }

  Future<EpochGuardedResult<Map<String, dynamic>>> _executeMutation({
    required String method,
    required String path,
    required String idempotencyKey,
    Map<String, dynamic>? body,
    Duration? receiveTimeout,
    required AccountEpochState startState,
  }) async {
    final options = Options(
      method: method,
      receiveTimeout: receiveTimeout,
      headers: <String, dynamic>{
        ..._authHeaders(startState),
        'Idempotency-Key': idempotencyKey,
      },
    );
    final response = await dio.request<Map<String, dynamic>>(
      path,
      data: body,
      options: options,
    );

    final endState = readEpochState();
    if (endState.epoch != startState.epoch ||
        endState.accountId != startState.accountId) {
      return EpochGuardedResult<Map<String, dynamic>>.discarded(
        requestEpoch: startState.epoch,
        currentEpoch: endState.epoch,
      );
    }

    return EpochGuardedResult<Map<String, dynamic>>.accepted(
      data: response.data ?? <String, dynamic>{},
      epoch: endState.epoch,
    );
  }

  /// Extracts a typed [SafeBoundaryErrorResponse] from a [DioException] if
  /// the server returned a canonical error payload.
  static SafeBoundaryErrorResponse? parseBoundaryError(Object error) {
    if (error is! DioException) return null;
    final data = error.response?.data;
    if (data is Map<String, dynamic>) {
      try {
        return SafeBoundaryErrorResponse.fromJson(data);
      } catch (_) {
        return null;
      }
    }
    return null;
  }

  /// Maps any [DioException] or boundary error into a localized Vietnamese message.
  static String localizeError(Object error) {
    final boundary = parseBoundaryError(error);
    if (boundary != null) {
      return AzyncLocalizations.vi.errorForCode(boundary.errorCode.wireCode);
    }
    if (error is DioException) {
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
        case DioExceptionType.connectionError:
          return AzyncLocalizationsVi.errorNetworkOffline;
        case DioExceptionType.badCertificate:
        case DioExceptionType.badResponse:
        case DioExceptionType.cancel:
        case DioExceptionType.unknown:
          return AzyncLocalizationsVi.errorUnknown;
      }
    }
    return AzyncLocalizationsVi.errorUnknown;
  }

  Map<String, dynamic> _authHeaders(AccountEpochState state) {
    if (!state.isAuthenticated) {
      return const <String, dynamic>{};
    }
    return <String, dynamic>{
      'Authorization': 'Bearer ${state.bearerToken}',
    };
  }
}

/// Deterministic synthetic Dio adapter for unit/widget tests (`F01`, `F03`, `F08`).
class SyntheticDioAdapter implements HttpClientAdapter {
  SyntheticDioAdapter(this._handler);

  final Future<ResponseBody> Function(RequestOptions options) _handler;
  int requestCount = 0;

  static ResponseBody jsonBody(
    Map<String, dynamic> data, {
    int statusCode = 200,
  }) {
    final bytes = Uint8List.fromList(utf8.encode(jsonEncode(data)));
    return ResponseBody.fromBytes(
      bytes,
      statusCode,
      headers: <String, List<String>>{
        Headers.contentTypeHeader: <String>[Headers.jsonContentType],
      },
    );
  }

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requestCount += 1;
    return _handler(options);
  }

  @override
  void close({bool force = false}) {}
}

final dioProvider = Provider<Dio>((ref) {
  return Dio(
    BaseOptions(
      baseUrl: kDefaultApiBaseUrl,
      connectTimeout: const Duration(seconds: 5),
      receiveTimeout: const Duration(seconds: 30),
    ),
  );
});

final epochHttpClientProvider = Provider<EpochHttpClient>((ref) {
  return EpochHttpClient(
    dio: ref.watch(dioProvider),
    readEpochState: () => ref.read(accountEpochProvider),
  );
});
