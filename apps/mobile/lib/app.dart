import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/features/shell/root_task_overlay.dart';

class AzyncApp extends ConsumerWidget {
  const AzyncApp({
    super.key,
    this.routerOverride,
    this.themeMode = ThemeMode.system,
  });

  final GoRouter? routerOverride;
  final ThemeMode themeMode;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final GoRouter resolvedRouter =
        routerOverride ?? ref.watch<GoRouter>(appRouterProvider);

    return MaterialApp.router(
      title: AzyncStringsVi.appTitle,
      locale: const Locale('vi'),
      supportedLocales: const <Locale>[
        Locale('vi'),
        Locale('en'),
      ],
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: AzyncTheme.light(),
      darkTheme: AzyncTheme.dark(),
      themeMode: themeMode,
      routerConfig: resolvedRouter,
      builder: (context, child) {
        return RootTaskOverlay(
          onOpenTask: (taskId) => resolvedRouter.go('/today/task/$taskId'),
          child: child ?? const SizedBox.shrink(),
        );
      },
    );
  }
}
