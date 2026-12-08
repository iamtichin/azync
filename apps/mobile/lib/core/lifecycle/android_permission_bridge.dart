import 'package:flutter_riverpod/flutter_riverpod.dart';

enum NotificationPermissionStatus {
  granted,
  denied,
  permanentlyDenied,
  unknown,
}

/// Native Android permission abstraction (`P10.13`).
abstract class AndroidPermissionBridge {
  Future<NotificationPermissionStatus> checkNotificationPermission();
  Future<NotificationPermissionStatus> requestNotificationPermission();
}

class DefaultAndroidPermissionBridge implements AndroidPermissionBridge {
  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async {
    // shortcut: returns unknown until native MethodChannel/device runtime is wired in S00-13
    return NotificationPermissionStatus.unknown;
  }

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async {
    return NotificationPermissionStatus.unknown;
  }
}

final androidPermissionBridgeProvider = Provider<AndroidPermissionBridge>(
  (ref) => DefaultAndroidPermissionBridge(),
);
