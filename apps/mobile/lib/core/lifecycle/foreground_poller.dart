import 'dart:async';

import 'package:flutter/widgets.dart';

/// Foreground-only REST polling coordinator (`F07`).
/// Cancels all active timers immediately when [AppLifecycleState] leaves
/// [AppLifecycleState.resumed], preventing hidden background polling.
class ForegroundPollingCoordinator with WidgetsBindingObserver {
  ForegroundPollingCoordinator({
    required this.interval,
    required this.onPoll,
    AppLifecycleState initialState = AppLifecycleState.resumed,
  }) : _lifecycleState = initialState;

  final Duration interval;
  final Future<void> Function() onPoll;

  AppLifecycleState _lifecycleState;
  Timer? _timer;
  bool _started = false;
  bool _disposed = false;
  int tickCount = 0;

  bool get isPollingActive => _timer != null && _timer!.isActive;
  AppLifecycleState get lifecycleState => _lifecycleState;

  void start() {
    if (_disposed) return;
    _started = true;
    _syncTimer();
  }

  void stop() {
    _started = false;
    _cancelTimer();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _lifecycleState = state;
    _syncTimer();
  }

  void _syncTimer() {
    if (_disposed || !_started || _lifecycleState != AppLifecycleState.resumed) {
      _cancelTimer();
      return;
    }
    if (_timer != null && _timer!.isActive) return;

    _timer = Timer.periodic(interval, (_) async {
      if (_disposed || _lifecycleState != AppLifecycleState.resumed) {
        _cancelTimer();
        return;
      }
      tickCount += 1;
      await onPoll();
    });
  }

  void _cancelTimer() {
    _timer?.cancel();
    _timer = null;
  }

  void dispose() {
    _disposed = true;
    _started = false;
    _cancelTimer();
  }
}
