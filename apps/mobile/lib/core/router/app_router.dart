import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/features/forms/form_registry.dart';
import 'package:mobile/features/shell/root_task_overlay.dart';

/// 5-branch GoRouter shell (`F02`) with independent nested stacks,
/// deep links, and Android back handling.
GoRouter createAppRouter({String initialLocation = '/today'}) {
  return GoRouter(
    initialLocation: initialLocation,
    routes: <RouteBase>[
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return _AzyncShellScaffold(navigationShell: navigationShell);
        },
        branches: <StatefulShellBranch>[
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/today',
                builder: (context, state) => const _TodayBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'task/:taskId',
                    builder: (context, state) => _DetailScreen(
                      title: 'Chi tiết tác vụ',
                      itemId: state.pathParameters['taskId'] ?? 'unknown',
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/jobs',
                builder: (context, state) => const _JobsBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'detail/:jobId',
                    builder: (context, state) => _DetailScreen(
                      title: 'Chi tiết việc làm',
                      itemId: state.pathParameters['jobId'] ?? 'unknown',
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/documents',
                builder: (context, state) => const _DocumentsBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'preview/:docId',
                    builder: (context, state) => _DetailScreen(
                      title: 'Xem trước CV',
                      itemId: state.pathParameters['docId'] ?? 'unknown',
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/activity',
                builder: (context, state) => const _ActivityBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'run/:runId',
                    builder: (context, state) => _DetailScreen(
                      title: 'Nhật ký chạy',
                      itemId: state.pathParameters['runId'] ?? 'unknown',
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/profile',
                builder: (context, state) => const _ProfileBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'settings',
                    builder: (context, state) => const _DetailScreen(
                      title: 'Cài đặt bảo mật',
                      itemId: 'security-settings',
                    ),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    ],
  );
}

final appRouterProvider = Provider<GoRouter>((ref) {
  return createAppRouter();
});

class _AzyncShellScaffold extends StatelessWidget {
  const _AzyncShellScaffold({required this.navigationShell});

  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(child: navigationShell),
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) {
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        destinations: const <NavigationDestination>[
          NavigationDestination(
            icon: Icon(Icons.today_outlined),
            selectedIcon: Icon(Icons.today),
            label: AzyncStringsVi.tabToday,
          ),
          NavigationDestination(
            icon: Icon(Icons.work_outline),
            selectedIcon: Icon(Icons.work),
            label: AzyncStringsVi.tabJobs,
          ),
          NavigationDestination(
            icon: Icon(Icons.description_outlined),
            selectedIcon: Icon(Icons.description),
            label: AzyncStringsVi.tabDocuments,
          ),
          NavigationDestination(
            icon: Icon(Icons.history_outlined),
            selectedIcon: Icon(Icons.history),
            label: AzyncStringsVi.tabActivity,
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person),
            label: AzyncStringsVi.tabProfile,
          ),
        ],
      ),
    );
  }
}

class _TodayBranchScreen extends ConsumerWidget {
  const _TodayBranchScreen();

  static const _sampleForm = AdaptiveFormSchema(
    schemaVersion: '1.0',
    formId: 'form_today_demo',
    revision: 1,
    title: 'Câu hỏi bổ sung hồ sơ',
    fields: <AdaptiveFormField>[
      AdaptiveFormField(
        fieldId: 'role_target',
        type: AdaptiveFormFieldType.question,
        label: 'Vị trí mục tiêu',
        required: true,
      ),
      AdaptiveFormField(
        fieldId: 'work_mode',
        type: AdaptiveFormFieldType.singleChoice,
        label: 'Hình thức làm việc',
        required: false,
        options: <String>['Từ xa', 'Kết hợp', 'Tại văn phòng'],
      ),
      AdaptiveFormField(
        fieldId: 'confirm_ready',
        type: AdaptiveFormFieldType.confirm,
        label: 'Sẵn sàng phỏng vấn tuần này',
        required: false,
      ),
    ],
  );

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final epoch = ref.watch(accountEpochProvider);
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AzyncTokens.spacingMd),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          Text(
            '${AzyncStringsVi.appTitle} — ${AzyncStringsVi.tabToday}',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          Text('Phiên tài khoản (epoch): ${epoch.epoch}'),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: <Widget>[
              ElevatedButton(
                key: const Key('today_open_task_btn'),
                onPressed: () => context.go('/today/task/task-01'),
                child: const Text('Mở tác vụ task-01'),
              ),
              OutlinedButton(
                key: const Key('today_show_overlay_btn'),
                onPressed: () {
                  ref.read(activeTaskOverlayProvider.notifier).showTask(
                        taskId: 'task-01',
                        taskState: OrchestrationTaskState.running,
                        summary: 'Đang tổng hợp hồ sơ mẫu',
                      );
                },
                child: const Text('Hiện lớp phủ tác vụ'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          const AdaptiveFormView(
            schema: _sampleForm,
            serverLatestRevision: 1,
          ),
        ],
      ),
    );
  }
}

class _JobsBranchScreen extends StatelessWidget {
  const _JobsBranchScreen();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(AzyncTokens.spacingMd),
      children: <Widget>[
        Text(
          AzyncStringsVi.tabJobs,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            title: const Text('Kỹ sư Flutter (Mẫu tổng hợp)'),
            subtitle: const Text('TP. Hồ Chí Minh • Toàn thời gian'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => context.go('/jobs/detail/job-01'),
          ),
        ),
      ],
    );
  }
}

class _DocumentsBranchScreen extends StatelessWidget {
  const _DocumentsBranchScreen();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(AzyncTokens.spacingMd),
      children: <Widget>[
        Text(
          AzyncStringsVi.tabDocuments,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 12),
        ElevatedButton(
          key: const Key('documents_preview_btn'),
          onPressed: () => context.go('/documents/preview/cv-01'),
          child: const Text('Xem trước CV mẫu'),
        ),
      ],
    );
  }
}

class _ActivityBranchScreen extends StatelessWidget {
  const _ActivityBranchScreen();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(AzyncTokens.spacingMd),
      children: <Widget>[
        Text(
          AzyncStringsVi.tabActivity,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 12),
        ElevatedButton(
          key: const Key('activity_run_btn'),
          onPressed: () => context.go('/activity/run/run-01'),
          child: const Text('Mở nhật ký run-01'),
        ),
      ],
    );
  }
}

class _ProfileBranchScreen extends ConsumerWidget {
  const _ProfileBranchScreen();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final epoch = ref.watch(accountEpochProvider);
    return ListView(
      padding: const EdgeInsets.all(AzyncTokens.spacingMd),
      children: <Widget>[
        Text(
          AzyncStringsVi.tabProfile,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 8),
        Text(
          epoch.isAuthenticated
              ? 'Tài khoản: ${epoch.accountId} (epoch ${epoch.epoch})'
              : AzyncStringsVi.accountSignedOut,
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: <Widget>[
            FilledButton(
              onPressed: () => ref.read(accountEpochProvider.notifier).signIn(
                    accountId: 'acc_synthetic_1',
                    bearerToken: 'tok_synthetic_1',
                  ),
              child: const Text(AzyncStringsVi.accountSignInDemo),
            ),
            OutlinedButton(
              onPressed: () =>
                  ref.read(accountEpochProvider.notifier).switchAccount(
                        accountId: 'acc_synthetic_2',
                        bearerToken: 'tok_synthetic_2',
                      ),
              child: const Text(AzyncStringsVi.accountSwitchDemo),
            ),
            TextButton(
              onPressed: () =>
                  ref.read(accountEpochProvider.notifier).signOut(),
              child: const Text(AzyncStringsVi.accountSignOut),
            ),
            TextButton(
              key: const Key('profile_settings_btn'),
              onPressed: () => context.go('/profile/settings'),
              child: const Text('Cài đặt bảo mật'),
            ),
          ],
        ),
      ],
    );
  }
}

class _DetailScreen extends StatelessWidget {
  const _DetailScreen({required this.title, required this.itemId});

  final String title;
  final String itemId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Padding(
        padding: const EdgeInsets.all(AzyncTokens.spacingMd),
        child: Text('Mã mục: $itemId'),
      ),
    );
  }
}
