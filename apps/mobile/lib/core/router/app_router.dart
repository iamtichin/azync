import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/auth/presentation/recovery_screen.dart';
import 'package:mobile/features/auth/presentation/sign_in_screen.dart';
import 'package:mobile/features/auth/presentation/sign_up_screen.dart';
import 'package:mobile/features/auth/state/auth_controller.dart';
import 'package:mobile/features/forms/form_registry.dart';
import 'package:mobile/features/jobs/jobs_controller.dart';
import 'package:mobile/features/jobs/screens/job_detail_screen.dart';
import 'package:mobile/features/jobs/screens/jobs_feed_screen.dart';
import 'package:mobile/features/onboarding/presentation/onboarding_agent_setup_screen.dart';
import 'package:mobile/features/onboarding/presentation/onboarding_flow_screen.dart';
import 'package:mobile/features/profile/presentation/account_settings_screen.dart';
import 'package:mobile/features/profile/profile_controller.dart';
import 'package:mobile/features/profile/screens/profile_basics_goal_screen.dart';
import 'package:mobile/features/profile/screens/profile_experiences_screen.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';
import 'package:mobile/features/profile/screens/profile_projects_screen.dart';
import 'package:mobile/features/profile/screens/profile_skills_screen.dart';
import 'package:mobile/features/shell/azync_shell_scaffold.dart';
import 'package:mobile/features/shell/root_task_overlay.dart';

/// 5-branch GoRouter shell (`F02`, `S01-02`, `S01-03`):
/// `/home` | `/jobs` | `/agent` | `/workspace` | `/profile`,
/// auth (`/auth/sign-in`, `/auth/sign-up`, `/auth/recovery`),
/// onboarding (`/onboarding`, `/onboarding/agent-setup`),
/// plus legacy PoC route redirects (`/today`, `/documents`, `/activity`).
///
/// [enableAuthGuard] defaults to `false` so existing shell/golden tests
/// continue mounting `/home` directly without auth mocking.
GoRouter createAppRouter({
  String initialLocation = '/home',
  bool enableAuthGuard = false,
  bool? useLiveProfileAndJobs,
  Ref? ref,
  Listenable? refreshListenable,
}) {
  final liveTabs = useLiveProfileAndJobs ?? enableAuthGuard;
  return GoRouter(
    initialLocation: enableAuthGuard && initialLocation == '/home'
        ? '/auth/sign-in'
        : initialLocation,
    refreshListenable: refreshListenable,
    redirect: !enableAuthGuard || ref == null
        ? null
        : (context, state) {
            final authState = ref.read(authControllerProvider);
            final location = state.matchedLocation;
            final isAuthRoute = location.startsWith('/auth');
            final isOnboardingRoute = location.startsWith('/onboarding');

            if (authState.status == AuthStatus.initial ||
                authState.status == AuthStatus.loading) {
              return isAuthRoute ? null : '/auth/sign-in';
            }

            if (!authState.isAuthenticated) {
              if (!isAuthRoute &&
                  !isOnboardingRoute &&
                  isAllowedDeepLinkRoute(location)) {
                ref
                    .read(pendingDeepLinkProvider.notifier)
                    .resolveIncomingDeepLink(
                      location,
                      authState: ref.read(accountEpochProvider),
                    );
              }
              return isAuthRoute ? null : '/auth/sign-in';
            }

            if (!authState.isOnboardingCompleted) {
              if (isOnboardingRoute) return null;
              final step = authState.profile?.onboarding.currentStep;
              return step == OnboardingStep.agentSetup
                  ? '/onboarding/agent-setup'
                  : '/onboarding';
            }

            if (isAuthRoute || isOnboardingRoute) {
              final epochState = ref.read(accountEpochProvider);
              final pending = ref
                  .read(pendingDeepLinkProvider.notifier)
                  .consumeIfAuthenticated(epochState);
              return pending ?? '/home';
            }

            return null;
          },
    routes: <RouteBase>[
      GoRoute(
        path: '/auth/sign-in',
        builder: (context, state) => const SignInScreen(),
      ),
      GoRoute(
        path: '/auth/sign-up',
        builder: (context, state) => const SignUpScreen(),
      ),
      GoRoute(
        path: '/auth/recovery',
        builder: (context, state) => const RecoveryScreen(),
      ),
      GoRoute(
        path: '/onboarding',
        builder: (context, state) => const OnboardingFlowScreen(),
        routes: <RouteBase>[
          GoRoute(
            path: 'agent-setup',
            builder: (context, state) => const OnboardingAgentSetupScreen(),
          ),
        ],
      ),
      GoRoute(
        path: '/today',
        redirect: (context, state) => '/home',
      ),
      GoRoute(
        path: '/today/task/:taskId',
        redirect: (_, state) =>
            '/home/task/${state.pathParameters['taskId'] ?? 'unknown'}',
      ),
      GoRoute(
        path: '/documents',
        redirect: (context, state) => '/workspace',
      ),
      GoRoute(
        path: '/documents/preview/:docId',
        redirect: (_, state) =>
            '/workspace/preview/${state.pathParameters['docId'] ?? 'unknown'}',
      ),
      GoRoute(
        path: '/activity',
        redirect: (context, state) => '/agent',
      ),
      GoRoute(
        path: '/activity/run/:runId',
        redirect: (_, state) =>
            '/agent/run/${state.pathParameters['runId'] ?? 'unknown'}',
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return AzyncShellScaffold(navigationShell: navigationShell);
        },
        branches: <StatefulShellBranch>[
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/home',
                builder: (context, state) => const _HomeBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'task/:taskId',
                    builder: (context, state) => _DetailScreen(
                      title: AzyncLocalizationsVi.routerTaskDetailTitle,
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
                builder: (context, state) => liveTabs
                    ? const _LiveJobsBranchScreen()
                    : const _JobsBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'detail/:jobId',
                    builder: (context, state) {
                      final jobId = state.pathParameters['jobId'] ?? 'unknown';
                      return liveTabs
                          ? _LiveJobDetailScreen(jobId: jobId)
                          : _DetailScreen(
                              title: AzyncLocalizationsVi.routerJobDetailTitle,
                              itemId: jobId,
                            );
                    },
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: '/agent',
                builder: (context, state) => const _AgentBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'run/:runId',
                    builder: (context, state) => _DetailScreen(
                      title: AzyncLocalizationsVi.routerAgentRunTitle,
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
                path: '/workspace',
                builder: (context, state) => const _WorkspaceBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'preview/:docId',
                    builder: (context, state) => _DetailScreen(
                      title: AzyncLocalizationsVi.routerWorkspacePreviewTitle,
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
                path: '/profile',
                builder: (context, state) => liveTabs
                    ? const _LiveProfileBranchScreen()
                    : const _ProfileBranchScreen(),
                routes: <RouteBase>[
                  GoRoute(
                    path: 'basics',
                    builder: (context, state) =>
                        const _LiveProfileBasicsScreen(),
                  ),
                  GoRoute(
                    path: 'skills',
                    builder: (context, state) =>
                        const _LiveProfileSkillsScreen(),
                  ),
                  GoRoute(
                    path: 'projects',
                    builder: (context, state) =>
                        const _LiveProfileProjectsScreen(),
                  ),
                  GoRoute(
                    path: 'experiences',
                    builder: (context, state) =>
                        const _LiveProfileExperiencesScreen(),
                  ),
                  GoRoute(
                    path: 'settings',
                    builder: (context, state) => const AccountSettingsScreen(),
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
  final refresh = ref.watch(authRouterRefreshProvider);
  Future<void>.microtask(
    () => ref.read(authControllerProvider.notifier).bootSession(),
  );
  return createAppRouter(
    enableAuthGuard: true,
    ref: ref,
    refreshListenable: refresh,
  );
});

class _HomeBranchScreen extends ConsumerWidget {
  const _HomeBranchScreen();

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
    final semantic = AzyncSemanticColors.of(context);
    return SingleChildScrollView(
      key: const Key('home_screen_root'),
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          Row(
            children: <Widget>[
              const Expanded(
                child: AzyncHorizontalLockup(compact: true),
              ),
              Text(
                'Trang chủ',
                style: Theme.of(context).textTheme.labelLarge?.copyWith(
                      color: semantic.textSecondary,
                    ),
              ),
            ],
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space12),
          Text(
            'Phiên tài khoản (epoch): ${epoch.epoch}',
            style: Theme.of(context).textTheme.bodyMedium,
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space12),
          Wrap(
            spacing: AzyncPrimitiveTokens.space8,
            runSpacing: AzyncPrimitiveTokens.space8,
            children: <Widget>[
              ElevatedButton(
                key: const Key('today_open_task_btn'),
                onPressed: () => context.go('/home/task/task-01'),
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
          const SizedBox(height: AzyncPrimitiveTokens.space16),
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
      key: const Key('jobs_screen_root'),
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
      children: <Widget>[
        Text(
          AzyncLocalizationsVi.navJobs,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space12),
        Card(
          child: ListTile(
            title: const Text(AzyncLocalizationsVi.routerJobSampleTitle),
            subtitle: const Text(AzyncLocalizationsVi.routerJobSampleSubtitle),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => context.go('/jobs/detail/job-01'),
          ),
        ),
      ],
    );
  }
}

class _AgentBranchScreen extends StatelessWidget {
  const _AgentBranchScreen();

  @override
  Widget build(BuildContext context) {
    return ListView(
      key: const Key('agent_screen_root'),
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
      children: <Widget>[
        Row(
          children: <Widget>[
            const AzyncAgentMascotAvatar(size: 40),
            const SizedBox(width: AzyncPrimitiveTokens.space12),
            Expanded(
              child: Text(
                AzyncLocalizationsVi.navAgent,
                style: Theme.of(context).textTheme.headlineSmall,
              ),
            ),
          ],
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space12),
        ElevatedButton(
          key: const Key('agent_run_btn'),
          onPressed: () => context.go('/agent/run/run-01'),
          child: const Text(AzyncLocalizationsVi.routerAgentRunBtn),
        ),
      ],
    );
  }
}

class _WorkspaceBranchScreen extends StatelessWidget {
  const _WorkspaceBranchScreen();

  @override
  Widget build(BuildContext context) {
    return ListView(
      key: const Key('workspace_screen_root'),
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
      children: <Widget>[
        Text(
          AzyncLocalizationsVi.navWorkspace,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space12),
        ElevatedButton(
          key: const Key('documents_preview_btn'),
          onPressed: () => context.go('/workspace/preview/cv-01'),
          child: const Text(AzyncLocalizationsVi.routerWorkspacePreviewBtn),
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
    final authState = ref.watch(authControllerProvider);
    final profile = authState.profile;
    return ListView(
      key: const Key('profile_screen_root'),
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
      children: <Widget>[
        Text(
          AzyncLocalizationsVi.navProfile,
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space8),
        Text(
          profile != null
              ? AzyncLocalizationsVi.routerSignedInUserLabel(
                  profile.displayName,
                  profile.email,
                )
              : (epoch.isAuthenticated
                  ? AzyncLocalizationsVi.routerSignedInEpochLabel(
                      epoch.accountId ?? '',
                      epoch.epoch,
                    )
                  : AzyncLocalizationsVi.accountSignedOut),
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space12),
        Wrap(
          spacing: AzyncPrimitiveTokens.space8,
          runSpacing: AzyncPrimitiveTokens.space8,
          children: <Widget>[
            FilledButton(
              key: const Key('profile_settings_btn'),
              onPressed: () => context.go('/profile/settings'),
              child: const Text(
                AzyncLocalizationsVi.settingsOpenAccountSettingsCta,
              ),
            ),
            OutlinedButton(
              onPressed: () => ref.read(accountEpochProvider.notifier).signIn(
                    accountId: 'acc_synthetic_1',
                    bearerToken: 'tok_synthetic_1',
                  ),
              child: const Text(AzyncLocalizationsVi.accountSignInDemo),
            ),
            OutlinedButton(
              onPressed: () =>
                  ref.read(accountEpochProvider.notifier).switchAccount(
                        accountId: 'acc_synthetic_2',
                        bearerToken: 'tok_synthetic_2',
                      ),
              child: const Text(AzyncLocalizationsVi.accountSwitchDemo),
            ),
            TextButton(
              onPressed: () =>
                  ref.read(accountEpochProvider.notifier).signOut(),
              child: const Text(AzyncLocalizationsVi.accountSignOut),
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
        padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
        child: Text(AzyncLocalizationsVi.routerItemIdLabel(itemId)),
      ),
    );
  }
}

class _LiveJobsBranchScreen extends ConsumerStatefulWidget {
  const _LiveJobsBranchScreen();

  @override
  ConsumerState<_LiveJobsBranchScreen> createState() =>
      _LiveJobsBranchScreenState();
}

class _LiveJobsBranchScreenState extends ConsumerState<_LiveJobsBranchScreen> {
  ProviderSubscription<AccountEpochState>? _epochSub;

  @override
  void initState() {
    super.initState();
    _epochSub = ref.listenManual<AccountEpochState>(
      accountEpochProvider,
      (prev, next) {
        if ((prev?.epoch != next.epoch || prev?.accountId != next.accountId) &&
            next.isAuthenticated) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) {
              ref.read(jobsControllerProvider.notifier).loadJobs();
            }
          });
        }
      },
    );
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final jobsState = ref.read(jobsControllerProvider);
      if (jobsState.feed.items.isEmpty && !jobsState.feed.isLoading) {
        ref.read(jobsControllerProvider.notifier).loadJobs();
      }
    });
  }

  @override
  void dispose() {
    _epochSub?.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final jobsState = ref.watch(jobsControllerProvider);
    final notifier = ref.read(jobsControllerProvider.notifier);
    return JobsFeedScreen(
      state: jobsState.feed,
      onFilterChanged: notifier.updateFilter,
      onRefresh: () => notifier.loadJobs(isRefresh: true),
      onToggleSave: notifier.toggleSave,
      onOpenDetail: (jobId) => context.go('/jobs/detail/$jobId'),
    );
  }
}

class _LiveJobDetailScreen extends ConsumerStatefulWidget {
  const _LiveJobDetailScreen({required this.jobId});

  final String jobId;

  @override
  ConsumerState<_LiveJobDetailScreen> createState() =>
      _LiveJobDetailScreenState();
}

class _LiveJobDetailScreenState extends ConsumerState<_LiveJobDetailScreen> {
  bool _pendingDetailKickoff = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      setState(() => _pendingDetailKickoff = false);
      ref.read(jobsControllerProvider.notifier).loadJobDetail(widget.jobId);
    });
  }

  @override
  void didUpdateWidget(covariant _LiveJobDetailScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.jobId != widget.jobId) {
      _pendingDetailKickoff = true;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        setState(() => _pendingDetailKickoff = false);
        ref.read(jobsControllerProvider.notifier).loadJobDetail(widget.jobId);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final jobsState = ref.watch(jobsControllerProvider);
    final notifier = ref.read(jobsControllerProvider.notifier);
    final detail = jobsState.activeDetail;
    final semantic = AzyncSemanticColors.of(context);
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );

    if (jobsState.isDetailLoading || _pendingDetailKickoff) {
      return const Scaffold(
        key: Key('job_detail_loading_scaffold'),
        appBar: AzyncAdaptiveAppBar(
          title: Text(AzyncLocalizationsVi.jobDetailTitle),
        ),
        body: SafeArea(
          child: Padding(
            padding: EdgeInsets.all(AzyncPrimitiveTokens.space16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                AzyncSkeletonPulse(height: 28),
                SizedBox(height: AzyncPrimitiveTokens.space12),
                AzyncSkeletonPulse(height: 120),
                SizedBox(height: AzyncPrimitiveTokens.space16),
                Center(child: AzyncAdaptiveSpinner(size: 24)),
              ],
            ),
          ),
        ),
      );
    }

    if (jobsState.detailErrorMessage != null ||
        detail == null ||
        detail.id != widget.jobId) {
      return Scaffold(
        key: const Key('job_detail_error_scaffold'),
        appBar: const AzyncAdaptiveAppBar(
          title: Text(AzyncLocalizationsVi.jobDetailTitle),
        ),
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    Text(
                      jobsState.detailErrorMessage ??
                          AzyncLocalizationsVi.errorUnknown,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: semantic.statusError,
                          ),
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                    ConstrainedBox(
                      constraints: BoxConstraints(minHeight: minTarget),
                      child: OutlinedButton(
                        key: const Key('job_detail_retry_btn'),
                        onPressed: () =>
                            notifier.loadJobDetail(widget.jobId),
                        child: const Text(
                          AzyncLocalizationsVi.profileErrorRetry,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    return JobDetailScreen(
      detail: detail,
      onToggleSave: () => notifier.toggleSave(widget.jobId),
    );
  }
}

class _LiveProfileBranchScreen extends ConsumerStatefulWidget {
  const _LiveProfileBranchScreen();

  @override
  ConsumerState<_LiveProfileBranchScreen> createState() =>
      _LiveProfileBranchScreenState();
}

class _LiveProfileBranchScreenState
    extends ConsumerState<_LiveProfileBranchScreen> {
  ProviderSubscription<AccountEpochState>? _epochSub;

  @override
  void initState() {
    super.initState();
    _epochSub = ref.listenManual<AccountEpochState>(
      accountEpochProvider,
      (prev, next) {
        if ((prev?.epoch != next.epoch || prev?.accountId != next.accountId) &&
            next.isAuthenticated) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) {
              ref.read(profileControllerProvider.notifier).loadProfile();
            }
          });
        }
      },
    );
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final profile = ref.read(profileControllerProvider);
      if (profile.version == 0 && !profile.isLoading) {
        ref.read(profileControllerProvider.notifier).loadProfile();
      }
    });
  }

  @override
  void dispose() {
    _epochSub?.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final profileState = ref.watch(profileControllerProvider);
    final notifier = ref.read(profileControllerProvider.notifier);
    return ProfileHubScreen(
      state: profileState,
      onRefresh: notifier.loadProfile,
      onOpenBasics: () => context.go('/profile/basics'),
      onOpenSkills: () => context.go('/profile/skills'),
      onOpenProjects: () => context.go('/profile/projects'),
      onOpenExperiences: () => context.go('/profile/experiences'),
      onOpenSettings: () => context.go('/profile/settings'),
    );
  }
}

class _LiveProfileBasicsScreen extends ConsumerStatefulWidget {
  const _LiveProfileBasicsScreen();

  @override
  ConsumerState<_LiveProfileBasicsScreen> createState() =>
      _LiveProfileBasicsScreenState();
}

class _LiveProfileBasicsScreenState
    extends ConsumerState<_LiveProfileBasicsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final profile = ref.read(profileControllerProvider);
      if (profile.version == 0 && !profile.isLoading) {
        ref.read(profileControllerProvider.notifier).loadProfile();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(profileControllerProvider);
    final notifier = ref.read(profileControllerProvider.notifier);
    return ProfileBasicsGoalScreen(
      initialState: state,
      conflictMessage: state.conflictMessage,
      errorMessage: state.errorMessage,
      onReload: notifier.loadProfile,
      onSave: notifier.saveBasicsAndGoal,
    );
  }
}

class _LiveProfileSkillsScreen extends ConsumerStatefulWidget {
  const _LiveProfileSkillsScreen();

  @override
  ConsumerState<_LiveProfileSkillsScreen> createState() =>
      _LiveProfileSkillsScreenState();
}

class _LiveProfileSkillsScreenState
    extends ConsumerState<_LiveProfileSkillsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final profile = ref.read(profileControllerProvider);
      if (profile.version == 0 && !profile.isLoading) {
        ref.read(profileControllerProvider.notifier).loadProfile();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(profileControllerProvider);
    final notifier = ref.read(profileControllerProvider.notifier);
    return ProfileSkillsScreen(
      skills: state.skills,
      evidenceOptions: state.evidenceOptions,
      isSaving: state.isSaving,
      conflictMessage: state.conflictMessage,
      errorMessage: state.errorMessage,
      onReload: notifier.loadProfile,
      onSaveSkill: notifier.saveSkill,
      onDeleteSkill: notifier.deleteSkill,
    );
  }
}

class _LiveProfileProjectsScreen extends ConsumerStatefulWidget {
  const _LiveProfileProjectsScreen();

  @override
  ConsumerState<_LiveProfileProjectsScreen> createState() =>
      _LiveProfileProjectsScreenState();
}

class _LiveProfileProjectsScreenState
    extends ConsumerState<_LiveProfileProjectsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final profile = ref.read(profileControllerProvider);
      if (profile.version == 0 && !profile.isLoading) {
        ref.read(profileControllerProvider.notifier).loadProfile();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(profileControllerProvider);
    final notifier = ref.read(profileControllerProvider.notifier);
    return ProfileProjectsScreen(
      projects: state.projects,
      isSaving: state.isSaving,
      conflictMessage: state.conflictMessage,
      errorMessage: state.errorMessage,
      onReload: notifier.loadProfile,
      onSaveProject: notifier.saveProject,
      onDeleteProject: notifier.deleteProject,
    );
  }
}

class _LiveProfileExperiencesScreen extends ConsumerStatefulWidget {
  const _LiveProfileExperiencesScreen();

  @override
  ConsumerState<_LiveProfileExperiencesScreen> createState() =>
      _LiveProfileExperiencesScreenState();
}

class _LiveProfileExperiencesScreenState
    extends ConsumerState<_LiveProfileExperiencesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final profile = ref.read(profileControllerProvider);
      if (profile.version == 0 && !profile.isLoading) {
        ref.read(profileControllerProvider.notifier).loadProfile();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(profileControllerProvider);
    final notifier = ref.read(profileControllerProvider.notifier);
    return ProfileExperiencesScreen(
      experiences: state.experiences,
      isSaving: state.isSaving,
      conflictMessage: state.conflictMessage,
      errorMessage: state.errorMessage,
      onReload: notifier.loadProfile,
      onSaveExperience: notifier.saveExperience,
      onDeleteExperience: notifier.deleteExperience,
    );
  }
}
