import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Persisted UI theme preference (`system | light | dark`) under `azync.ui.theme_mode`.
final themePreferenceStorageProvider = Provider<FlutterSecureStorage>(
  (ref) => const FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
      resetOnError: true,
    ),
  ),
);

class ThemeModeController extends Notifier<ThemeMode> {
  static const String storageKey = 'azync.ui.theme_mode';

  @override
  ThemeMode build() {
    Future<void>.microtask(_restore);
    return ThemeMode.system;
  }

  Future<void> _restore() async {
    try {
      final storage = ref.read(themePreferenceStorageProvider);
      final raw = await storage.read(key: storageKey);
      final restored = _decode(raw);
      if (restored != null && state != restored) {
        state = restored;
      }
    } catch (_) {
      // Fall back to system theme if platform storage is unavailable.
    }
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    state = mode;
    final storage = ref.read(themePreferenceStorageProvider);
    await storage.write(key: storageKey, value: _encode(mode));
  }

  static String _encode(ThemeMode mode) {
    switch (mode) {
      case ThemeMode.light:
        return 'light';
      case ThemeMode.dark:
        return 'dark';
      case ThemeMode.system:
        return 'system';
    }
  }

  static ThemeMode? _decode(String? raw) {
    switch (raw) {
      case 'light':
        return ThemeMode.light;
      case 'dark':
        return ThemeMode.dark;
      case 'system':
        return ThemeMode.system;
      default:
        return null;
    }
  }
}

final themeModeControllerProvider =
    NotifierProvider<ThemeModeController, ThemeMode>(
  ThemeModeController.new,
);
