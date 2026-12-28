import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/theme/theme_mode_controller.dart';
import 'package:mobile/features/shell/root_task_overlay.dart';

class AzyncApp extends ConsumerWidget {
  const AzyncApp({
    super.key,
    this.routerOverride,
    this.themeMode,
  });

  final GoRouter? routerOverride;
  final ThemeMode? themeMode;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final GoRouter resolvedRouter =
        routerOverride ?? ref.watch<GoRouter>(appRouterProvider);
    final ThemeMode resolvedThemeMode =
        themeMode ?? ref.watch<ThemeMode>(themeModeControllerProvider);

    return MaterialApp.router(
      title: AzyncLocalizationsVi.appTitle,
      locale: const Locale('vi'),
      supportedLocales: const <Locale>[
        Locale('vi'),
        Locale('en'),
      ],
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        AzyncLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: AzyncTheme.light(),
      darkTheme: AzyncTheme.dark(),
      themeMode: resolvedThemeMode,
      routerConfig: resolvedRouter,
      builder: (context, child) {
        final isDark = Theme.of(context).brightness == Brightness.dark;
        final overlayStyle = isDark
            ? SystemUiOverlayStyle(
                statusBarColor: Colors.transparent,
                statusBarIconBrightness: Brightness.light,
                statusBarBrightness: Brightness.dark,
                systemNavigationBarColor:
                    AzyncSemanticColors.darkAmoled.backgroundBase,
                systemNavigationBarIconBrightness: Brightness.light,
                systemNavigationBarDividerColor: Colors.transparent,
              )
            : SystemUiOverlayStyle(
                statusBarColor: Colors.transparent,
                statusBarIconBrightness: Brightness.dark,
                statusBarBrightness: Brightness.light,
                systemNavigationBarColor:
                    AzyncSemanticColors.light.backgroundBase,
                systemNavigationBarIconBrightness: Brightness.dark,
                systemNavigationBarDividerColor: Colors.transparent,
              );
        return AnnotatedRegion<SystemUiOverlayStyle>(
          value: overlayStyle,
          child: RootTaskOverlay(
            onOpenTask: (taskId) => resolvedRouter.go('/home/task/$taskId'),
            child: child ?? const SizedBox.shrink(),
          ),
        );
      },
    );
  }
}
