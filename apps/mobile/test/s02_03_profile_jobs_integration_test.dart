import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/features/jobs/jobs_controller.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/profile_controller.dart';

Map<String, dynamic> _loadFixtures() {
  for (final p in <String>[
    '../../tests/fixtures/mobile/contracts_fixtures.json',
    'tests/fixtures/mobile/contracts_fixtures.json',
  ]) {
    final file = File(p);
    if (file.existsSync()) {
      return jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    }
  }
  throw StateError('Unable to locate contracts_fixtures.json');
}

class _FakeProfileJobsApi {
  _FakeProfileJobsApi(Map<String, dynamic> fixtures)
      : profile = Map<String, dynamic>.from(
          fixtures['careerProfileSample'] as Map<String, dynamic>,
        ),
        jobsList = Map<String, dynamic>.from(
          fixtures['jobsListSample'] as Map<String, dynamic>,
        ),
        jobDetail = Map<String, dynamic>.from(
          fixtures['jobDetailSample'] as Map<String, dynamic>,
        );

  final List<String> calls = <String>[];
  final List<Map<String, dynamic>> queryParamsCaptured =
      <Map<String, dynamic>>[];
  final List<Map<String, dynamic>> patchBodies = <Map<String, dynamic>>[];
  final Map<String, dynamic> profile;
  final Map<String, dynamic> jobsList;
  final Map<String, dynamic> jobDetail;
  bool forceConflictOnNextPatch = false;
  bool forceNotFoundOnDetail = false;
  Completer<void>? gate;

  SyntheticDioAdapter createAdapter() {
    return SyntheticDioAdapter((options) async {
      calls.add('${options.method} ${options.path}');
      if (options.queryParameters.isNotEmpty) {
        queryParamsCaptured.add(
          Map<String, dynamic>.from(options.queryParameters),
        );
      }
      if (gate != null) {
        await gate!.future;
      }

      if (options.method == 'GET' && options.path == '/profile') {
        return SyntheticDioAdapter.jsonBody(profile);
      }

      if (options.method == 'PATCH' && options.path == '/profile') {
        if (forceConflictOnNextPatch) {
          forceConflictOnNextPatch = false;
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'VERSION_CONFLICT',
              'message': 'Version conflict',
              'statusCode': 409,
              'retryable': false,
            },
            statusCode: 409,
          );
        }
        final body = options.data as Map<String, dynamic>;
        patchBodies.add(Map<String, dynamic>.from(body));
        final basics = Map<String, dynamic>.from(
          profile['basics'] as Map<String, dynamic>,
        );
        final patchBasics = body['basics'] as Map<String, dynamic>;
        basics.addAll(patchBasics);
        profile['basics'] = basics;
        profile['profileVersion'] = (profile['profileVersion'] as int) + 1;
        return SyntheticDioAdapter.jsonBody(profile);
      }

      if (options.method == 'PATCH' && options.path == '/profile/goal') {
        final body = options.data as Map<String, dynamic>;
        patchBodies.add(Map<String, dynamic>.from(body));
        final goal = Map<String, dynamic>.from(
          (profile['careerGoal'] as Map<String, dynamic>?) ??
              <String, dynamic>{},
        );
        if (body.containsKey('targetRole')) {
          goal['targetRole'] = body['targetRole'];
        }
        if (body.containsKey('level')) {
          goal['level'] = body['level'];
        }
        if (body.containsKey('workModes')) {
          goal['workModes'] = body['workModes'];
        }
        profile['careerGoal'] = goal;
        profile['profileVersion'] = (profile['profileVersion'] as int) + 1;
        return SyntheticDioAdapter.jsonBody(profile);
      }

      if (options.method == 'POST' && options.path == '/profile/skills') {
        final body = options.data as Map<String, dynamic>;
        final skills = List<Map<String, dynamic>>.from(
          (profile['skills'] as List<dynamic>).cast<Map<String, dynamic>>(),
        );
        skills.add(<String, dynamic>{
          'id': 'skl_new_${skills.length + 1}',
          'name': body['name'],
          'proficiency': body['proficiency'] ?? 'unknown',
          'evidenceIds': body['evidenceIds'] ?? <String>[],
        });
        profile['skills'] = skills;
        profile['profileVersion'] = (profile['profileVersion'] as int) + 1;
        return SyntheticDioAdapter.jsonBody(profile, statusCode: 201);
      }

      if (options.method == 'GET' && options.path == '/jobs') {
        return SyntheticDioAdapter.jsonBody(jobsList);
      }

      if (options.method == 'GET' && options.path.startsWith('/jobs/')) {
        if (forceNotFoundOnDetail) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'NOT_FOUND',
              'message': 'Job not found',
              'statusCode': 404,
              'retryable': false,
            },
            statusCode: 404,
          );
        }
        return SyntheticDioAdapter.jsonBody(jobDetail);
      }

      if (options.method == 'PUT' && options.path.startsWith('/saved-jobs/')) {
        final jobId = options.path.split('/').last;
        final items = List<Map<String, dynamic>>.from(
          (jobsList['items'] as List<dynamic>).cast<Map<String, dynamic>>(),
        );
        for (final item in items) {
          if (item['id'] == jobId) {
            item['isSaved'] = true;
            item['savedAt'] = '2026-12-28T09:30:00.000Z';
          }
        }
        jobsList['items'] = items;
        if (jobDetail['id'] == jobId) {
          jobDetail['isSaved'] = true;
          jobDetail['savedAt'] = '2026-12-28T09:30:00.000Z';
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'jobId': jobId,
          'isSaved': true,
          'savedAt': '2026-12-28T09:30:00.000Z',
        });
      }

      if (options.method == 'DELETE' &&
          options.path.startsWith('/saved-jobs/')) {
        final jobId = options.path.split('/').last;
        final items = List<Map<String, dynamic>>.from(
          (jobsList['items'] as List<dynamic>).cast<Map<String, dynamic>>(),
        );
        for (final item in items) {
          if (item['id'] == jobId) {
            item['isSaved'] = false;
            item['savedAt'] = null;
          }
        }
        jobsList['items'] = items;
        if (jobDetail['id'] == jobId) {
          jobDetail['isSaved'] = false;
          jobDetail['savedAt'] = null;
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'jobId': jobId,
          'isSaved': false,
          'savedAt': null,
        });
      }

      return SyntheticDioAdapter.jsonBody(
        <String, dynamic>{
          'errorCode': 'NOT_FOUND',
          'message': 'Unhandled synthetic route: ${options.method} ${options.path}',
          'statusCode': 404,
          'retryable': false,
        },
        statusCode: 404,
      );
    });
  }
}

void main() {
  group('S02-03 Freezed Contract Parity (P10.4)', () {
    test('decodes careerProfileSample, patchProfileSample, jobsListSample, and jobDetailSample cleanly', () {
      final fixtures = _loadFixtures();
      final profile = CareerProfileView.fromJson(
        fixtures['careerProfileSample'] as Map<String, dynamic>,
      );
      expect(profile.accountId, 'acct_syn_001');
      expect(profile.profileVersion, 3);
      expect(profile.basics.fullName, 'Nguyễn Văn A (Synthetic)');
      expect(profile.careerGoal?.level, CareerLevel.intern);
      expect(profile.skills.length, 3);
      expect(profile.completeness.percent, 100);

      final patch = PatchProfileInput.fromJson(
        fixtures['patchProfileSample'] as Map<String, dynamic>,
      );
      expect(patch.expectedVersion, 3);
      expect(patch.basics.location, 'Hà Nội');

      final jobsList = JobsListResponse.fromJson(
        fixtures['jobsListSample'] as Map<String, dynamic>,
      );
      expect(jobsList.totalCount, 1);
      expect(jobsList.items.single.matchSummary?.matchTier, ContractJobMatchTier.high);

      final detail = JobDetailView.fromJson(
        fixtures['jobDetailSample'] as Map<String, dynamic>,
      );
      expect(detail.provenance.sourceKey, 'synthetic_board');
      expect(detail.description, contains('Flutter'));

      // Round-trip fromJson -> toJson -> fromJson parity (IR-S02-03-04)
      final profileRoundTrip = CareerProfileView.fromJson(profile.toJson());
      expect(profileRoundTrip, profile);

      final patchRoundTrip = PatchProfileInput.fromJson(patch.toJson());
      expect(patchRoundTrip, patch);

      const goalPatch = PatchCareerGoalInput(
        expectedVersion: 3,
        targetRole: 'Flutter Developer',
        level: CareerLevel.fresher,
        workModes: <ContractWorkMode>[ContractWorkMode.remote],
      );
      final goalRoundTrip = PatchCareerGoalInput.fromJson(goalPatch.toJson());
      expect(goalRoundTrip, goalPatch);

      final jobsRoundTrip = JobsListResponse.fromJson(jobsList.toJson());
      expect(jobsRoundTrip, jobsList);

      final detailRoundTrip = JobDetailView.fromJson(detail.toJson());
      expect(detailRoundTrip, detail);

      const savedMutation = SavedJobMutationResponse(
        jobId: 'job_syn_001',
        isSaved: true,
        savedAt: '2026-12-28T08:30:00.000Z',
      );
      expect(
        SavedJobMutationResponse.fromJson(savedMutation.toJson()),
        savedMutation,
      );
    });
  });

  group('S02-03 ProfileController & JobsController (F03, F08, LV-02, 409)', () {
    test('ProfileController loads, handles 409 VERSION_CONFLICT, deduplicates double-tap, and purges on signOut', () async {
      final fixtures = _loadFixtures();
      final api = _FakeProfileJobsApi(fixtures);
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'))
        ..httpClientAdapter = api.createAdapter();

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_syn_001',
            bearerToken: 'tok_syn_001',
          );

      final notifier = container.read(profileControllerProvider.notifier);
      await notifier.loadProfile();
      expect(container.read(profileControllerProvider).fullName, 'Nguyễn Văn A (Synthetic)');
      expect(container.read(profileControllerProvider).version, 3);

      // 409 VERSION_CONFLICT sets conflictMessage and returns false
      api.forceConflictOnNextPatch = true;
      final conflictOk = await notifier.saveBasicsAndGoal(
        const ProfileBasicsFormData(
          fullName: 'Stale Name',
          targetRole: 'Flutter Intern',
          targetLevel: ProfileTargetLevel.intern,
          preferredWorkMode: ProfileWorkMode.hybrid,
        ),
      );
      expect(conflictOk, isFalse);
      expect(
        container.read(profileControllerProvider).conflictMessage,
        AzyncLocalizationsVi.profileConflictBanner,
      );

      // Double-tap addSkill with same key deduplicates via EpochHttpClient (F08)
      api.gate = Completer<void>();
      final skill = const ProfileSkillUi(
        id: 'temp_1',
        name: 'PostgreSQL',
        proficiency: ProfileProficiency.beginner,
      );
      final f1 = notifier.saveSkill(skill);
      final f2 = notifier.saveSkill(skill);
      api.gate!.complete();
      await Future.wait(<Future<void>>[f1, f2]);
      api.gate = null;
      final postSkillCalls = api.calls.where((c) => c == 'POST /profile/skills').length;
      expect(postSkillCalls, 1);

      // SignOut purges in-memory profile state (F03)
      await container.read(accountEpochProvider.notifier).signOut();
      expect(container.read(profileControllerProvider).fullName, isNull);
      expect(container.read(profileControllerProvider).skills, isEmpty);
    });

    test('IR-S02-03-01/02 regression: saveBasicsAndGoal deduplicates double-tap, clears optional fields, sends null level for unknown, and localizes error codes', () async {
      final fixtures = _loadFixtures();
      final api = _FakeProfileJobsApi(fixtures);
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'))
        ..httpClientAdapter = api.createAdapter();

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_syn_001',
            bearerToken: 'tok_syn_001',
          );

      final notifier = container.read(profileControllerProvider.notifier);
      await notifier.loadProfile();

      // (a) Concurrent double-tap on saveBasicsAndGoal deduplicates (F08)
      api.gate = Completer<void>();
      const form = ProfileBasicsFormData(
        fullName: 'Nguyễn Văn A (Cleared)',
        headline: null,
        location: null,
        contactEmail: null,
        phone: null,
        school: null,
        portfolioUrl: null,
        targetRole: '',
        targetLevel: ProfileTargetLevel.unknown,
        preferredWorkMode: ProfileWorkMode.unknown,
      );
      final save1 = notifier.saveBasicsAndGoal(form);
      final save2 = notifier.saveBasicsAndGoal(form);
      api.gate!.complete();
      final saveResults = await Future.wait(<Future<bool>>[save1, save2]);
      api.gate = null;
      expect(saveResults, <bool>[true, true]);
      expect(
        api.calls.where((c) => c == 'PATCH /profile').length,
        1,
      );
      expect(
        api.calls.where((c) => c == 'PATCH /profile/goal').length,
        1,
      );

      // (b) Explicit nulls sent for cleared optional fields & unknown level
      final basicsPatch = api.patchBodies[0]['basics'] as Map<String, dynamic>;
      expect(basicsPatch.containsKey('headline'), isTrue);
      expect(basicsPatch['headline'], isNull);
      expect(basicsPatch['contactEmail'], isNull);
      expect(basicsPatch['education'], isEmpty);
      expect(basicsPatch['links'], isEmpty);

      final goalPatch = api.patchBodies[1];
      expect(goalPatch.containsKey('level'), isTrue);
      expect(goalPatch['level'], isNull);
      expect(goalPatch['targetRole'], isNull);

      // Unchanged saveBasicsAndGoal returns true and leaves isSaving == false
      final unchangedOk = await notifier.saveBasicsAndGoal(form);
      expect(unchangedOk, isTrue);
      expect(container.read(profileControllerProvider).isSaving, isFalse);

      // (c) Error localization maps VALIDATION_FAILED & RATE_LIMITED accurately
      final validationErr = DioException(
        requestOptions: RequestOptions(path: '/profile'),
        response: Response<Map<String, dynamic>>(
          requestOptions: RequestOptions(path: '/profile'),
          statusCode: 400,
          data: <String, dynamic>{
            'errorCode': 'VALIDATION_FAILED',
            'message': 'Bad input',
            'statusCode': 400,
            'retryable': false,
          },
        ),
      );
      expect(
        EpochHttpClient.localizeError(validationErr),
        AzyncLocalizationsVi.errorValidationFailed,
      );
      final rateLimitErr = DioException(
        requestOptions: RequestOptions(path: '/profile'),
        response: Response<Map<String, dynamic>>(
          requestOptions: RequestOptions(path: '/profile'),
          statusCode: 429,
          data: <String, dynamic>{
            'errorCode': 'RATE_LIMITED',
            'message': 'Too fast',
            'statusCode': 429,
            'retryable': true,
          },
        ),
      );
      expect(
        EpochHttpClient.localizeError(rateLimitErr),
        AzyncLocalizationsVi.errorRateLimited,
      );
    });

    test('JobsController refreshes DB-only, atomically syncs PUT/DELETE saved-jobs, and purges on account switch', () async {
      final fixtures = _loadFixtures();
      final api = _FakeProfileJobsApi(fixtures);
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'))
        ..httpClientAdapter = api.createAdapter();

      final container = ProviderContainer(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          dioProvider.overrideWithValue(dio),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_syn_001',
            bearerToken: 'tok_syn_001',
          );

      final jobsNotifier = container.read(jobsControllerProvider.notifier);
      await jobsNotifier.loadJobs();
      expect(api.calls, <String>['GET /jobs']);
      expect(container.read(jobsControllerProvider).feed.items.single.isSaved, isTrue);

      await jobsNotifier.loadJobDetail('job_syn_001');
      expect(container.read(jobsControllerProvider).activeDetail?.isSaved, isTrue);

      // Unsave -> updates both feed item and activeDetail atomically
      await jobsNotifier.toggleSave('job_syn_001');
      expect(api.calls.last, 'DELETE /saved-jobs/job_syn_001');
      expect(container.read(jobsControllerProvider).feed.items.single.isSaved, isFalse);
      expect(container.read(jobsControllerProvider).activeDetail?.isSaved, isFalse);

      // Account switch purges in-memory jobs state (F03)
      await container.read(accountEpochProvider.notifier).switchAccount(
            accountId: 'acct_syn_002',
            bearerToken: 'tok_syn_002',
          );
      expect(container.read(jobsControllerProvider).feed.items, isEmpty);
      expect(container.read(jobsControllerProvider).activeDetail, isNull);

      // (d) Query filter forwarding on GET /jobs, isServerFiltered description match, & 404 detail error state
      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_syn_001',
            bearerToken: 'tok_syn_001',
          );
      await jobsNotifier.toggleSave('job_syn_001');
      await jobsNotifier.updateFilter(
        const JobsFeedFilter(
          query: 'Riverpod',
          location: 'TP. Hồ Chí Minh',
          workMode: JobWorkMode.hybrid,
          savedOnly: true,
        ),
      );
      expect(api.queryParamsCaptured.last, <String, dynamic>{
        'q': 'Riverpod',
        'location': 'TP. Hồ Chí Minh',
        'workMode': 'hybrid',
        'savedOnly': true,
      });
      // Description-only query 'Riverpod' is preserved by isServerFiltered == true
      expect(
        container.read(jobsControllerProvider).feed.filteredItems.length,
        1,
      );

      api.forceNotFoundOnDetail = true;
      await jobsNotifier.loadJobDetail('job_missing');
      expect(
        container.read(jobsControllerProvider).detailErrorMessage,
        AzyncLocalizationsVi.errorUnknown,
      );
      expect(container.read(jobsControllerProvider).isDetailLoading, isFalse);
    });
  });

  group('S02-03 GoRouter Shell Integration (/jobs, /profile)', () {
    testWidgets('mounts live JobsFeedScreen, JobDetailScreen, ProfileHubScreen, and ProfileBasicsGoalScreen', (tester) async {
      final fixtures = _loadFixtures();
      final api = _FakeProfileJobsApi(fixtures);
      final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:3000'))
        ..httpClientAdapter = api.createAdapter();

      final router = createAppRouter(
        initialLocation: '/jobs',
        enableAuthGuard: false,
        useLiveProfileAndJobs: true,
      );

      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
            dioProvider.overrideWithValue(dio),
          ],
          child: Builder(
            builder: (context) => MaterialApp.router(
              theme: AzyncTheme.light(),
              locale: const Locale('vi'),
              supportedLocales: const <Locale>[Locale('vi'), Locale('en')],
              localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
                AzyncLocalizations.delegate,
                GlobalMaterialLocalizations.delegate,
                GlobalWidgetsLocalizations.delegate,
                GlobalCupertinoLocalizations.delegate,
              ],
              routerConfig: router,
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('jobs_feed_screen_root')), findsOneWidget);
      expect(find.text('Flutter Developer Intern'), findsOneWidget);

      await tester.tap(find.byKey(const Key('jobs_card_job_syn_001')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('job_detail_screen_root')), findsOneWidget);

      await tester.tap(find.text(AzyncLocalizationsVi.navProfile));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_hub_screen_root')), findsOneWidget);
      expect(find.text('100%'), findsOneWidget);

      await tester.tap(find.byKey(const Key('profile_basics_card')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_basics_screen_root')), findsOneWidget);

      // Sign in epoch so authenticated mutation guard passes
      final container = ProviderScope.containerOf(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      );
      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_syn_001',
            bearerToken: 'tok_syn_001',
          );
      await tester.pumpAndSettle();

      // Conflict banner on LS-P02 renders and Reload resets dirty controller to server value
      api.forceConflictOnNextPatch = true;
      await tester.enterText(
        find.byKey(const Key('profile_full_name_field')),
        'Conflict Name',
      );
      await tester.ensureVisible(find.byKey(const Key('profile_basics_save_btn')));
      await tester.tap(find.byKey(const Key('profile_basics_save_btn')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_conflict_banner')), findsOneWidget);

      await tester.ensureVisible(find.byKey(const Key('profile_retry_btn')));
      await tester.tap(find.byKey(const Key('profile_retry_btn')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_conflict_banner')), findsNothing);
      final nameField = tester.widget<TextFormField>(
        find.byKey(const Key('profile_full_name_field')),
      );
      expect(nameField.controller?.text, 'Nguyễn Văn A (Synthetic)');

      // Navigating to missing job detail shows loading scaffold on Frame 1 (never error flash) then error scaffold
      api.forceNotFoundOnDetail = true;
      router.go('/jobs/detail/job_missing');
      await tester.pump();
      expect(find.byKey(const Key('job_detail_loading_scaffold')), findsOneWidget);
      expect(find.byKey(const Key('job_detail_error_scaffold')), findsNothing);
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('job_detail_error_scaffold')), findsOneWidget);
      expect(find.byKey(const Key('job_detail_retry_btn')), findsOneWidget);

      api.forceNotFoundOnDetail = false;
      await tester.tap(find.byKey(const Key('job_detail_retry_btn')));
      await tester.pumpAndSettle();
    });
  });
}
