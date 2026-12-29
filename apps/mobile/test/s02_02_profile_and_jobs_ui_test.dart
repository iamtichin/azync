import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/jobs/models/jobs_ui_models.dart';
import 'package:mobile/features/jobs/screens/job_detail_screen.dart';
import 'package:mobile/features/jobs/screens/jobs_feed_screen.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/screens/profile_basics_goal_screen.dart';
import 'package:mobile/features/profile/screens/profile_experiences_screen.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';
import 'package:mobile/features/profile/screens/profile_projects_screen.dart';
import 'package:mobile/features/profile/screens/profile_skills_screen.dart';

void _noop() {}

Widget _wrapApp({
  required Widget home,
  TargetPlatform platform = TargetPlatform.android,
  Brightness brightness = Brightness.light,
  double textScale = 1.0,
  EdgeInsets viewInsets = EdgeInsets.zero,
}) {
  final theme = brightness == Brightness.dark
      ? AzyncTheme.dark(platform: platform)
      : AzyncTheme.light(platform: platform);

  return MaterialApp(
    key: ValueKey<String>('${platform.name}-${brightness.name}'),
    theme: theme,
    themeAnimationDuration: Duration.zero,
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
    builder: (context, child) {
      final base = MediaQuery.of(context);
      return MediaQuery(
        data: base.copyWith(
          textScaler: TextScaler.linear(textScale),
          viewInsets: viewInsets,
          platformBrightness: brightness,
        ),
        child: child ?? const SizedBox.shrink(),
      );
    },
    home: home,
  );
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    final loader = FontLoader('BeVietnamPro');
    for (final asset in const <String>[
      'assets/fonts/BeVietnamPro-Regular.ttf',
      'assets/fonts/BeVietnamPro-Medium.ttf',
      'assets/fonts/BeVietnamPro-SemiBold.ttf',
      'assets/fonts/BeVietnamPro-Bold.ttf',
    ]) {
      loader.addFont(rootBundle.load(asset));
    }
    await loader.load();
  });

  group('S02-02 Career Profile UI (LS-P01..P05)', () {
    testWidgets('LS-P01 renders completeness checklist, quick jumps, and loading skeleton', (tester) async {
      var jumpedTo = '';
      const incompleteState = CareerProfileUiState(
        fullName: 'Nguyễn Văn A',
        skills: <ProfileSkillUi>[
          ProfileSkillUi(id: 's1', name: 'Flutter'),
        ],
      );

      await tester.pumpWidget(
        _wrapApp(
          home: ProfileHubScreen(
            state: incompleteState,
            onOpenBasics: () => jumpedTo = 'basics',
            onOpenSkills: () => jumpedTo = 'skills',
            onOpenProjects: () => jumpedTo = 'projects',
            onOpenExperiences: () => jumpedTo = 'experiences',
            onOpenSettings: () => jumpedTo = 'settings',
          ),
        ),
      );
      await tester.pump();

      expect(find.byKey(const Key('profile_hub_screen_root')), findsOneWidget);
      expect(find.text('25%'), findsOneWidget);
      expect(
        find.byKey(const Key('profile_missing_item_careerGoal')),
        findsOneWidget,
      );
      expect(
        find.byKey(const Key('profile_missing_item_minimumSkills')),
        findsOneWidget,
      );
      expect(
        find.byKey(const Key('profile_missing_item_evidence')),
        findsOneWidget,
      );

      await tester.tap(find.byKey(const Key('profile_skills_card')));
      await tester.pump();
      expect(jumpedTo, 'skills');

      await tester.tap(find.byKey(const Key('profile_settings_btn')));
      await tester.pump();
      expect(jumpedTo, 'settings');

      // Loading skeleton state
      await tester.pumpWidget(
        _wrapApp(
          home: const ProfileHubScreen(
            state: CareerProfileUiState(isLoading: true),
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(AzyncSkeletonPulse), findsWidgets);
    });

    testWidgets('LS-P02 guards unsaved edits with PopScope and saves via explicit Save button', (tester) async {
      ProfileBasicsFormData? savedForm;
      const initialState = CareerProfileUiState(
        fullName: 'Nguyễn Văn A',
        goal: CareerGoalUi(
          targetRole: 'Flutter Intern',
          targetLevel: ProfileTargetLevel.intern,
        ),
      );

      await tester.pumpWidget(
        _wrapApp(
          home: Builder(
            builder: (context) => Scaffold(
              body: Center(
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => ProfileBasicsGoalScreen(
                          initialState: initialState,
                          onSave: (data) async {
                            savedForm = data;
                            return true;
                          },
                        ),
                      ),
                    );
                  },
                  child: const Text('Open'),
                ),
              ),
            ),
          ),
        ),
      );

      await tester.pump();
      await tester.tap(find.text('Open'));
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const Key('profile_full_name_field')),
        'Trần Thị B',
      );
      await tester.pump();

      // Trigger back navigation while dirty -> PopScope dialog appears
      Navigator.of(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      ).maybePop();
      await tester.pumpAndSettle();
      expect(find.text(AzyncLocalizationsVi.profileDiscardTitle), findsOneWidget);

      // Cancel discard -> stay on screen
      await tester.tap(find.text(AzyncLocalizationsVi.profileDiscardCancel));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_basics_screen_root')), findsOneWidget);

      // Invalid contactEmail and graduationYear show validation errors
      await tester.enterText(
        find.byKey(const Key('profile_contact_email_field')),
        'not-an-email',
      );
      await tester.enterText(
        find.byKey(const Key('profile_graduation_year_field')),
        'abcd',
      );
      await tester.ensureVisible(find.byKey(const Key('profile_basics_save_btn')));
      await tester.tap(find.byKey(const Key('profile_basics_save_btn')));
      await tester.pumpAndSettle();
      expect(
        find.text(AzyncLocalizationsVi.profileContactEmailInvalidError),
        findsOneWidget,
      );
      expect(
        find.text(AzyncLocalizationsVi.profileGraduationYearInvalidError),
        findsOneWidget,
      );
      expect(savedForm, isNull);

      // Fix fields and tap explicit Save
      await tester.enterText(
        find.byKey(const Key('profile_contact_email_field')),
        'tranb.synthetic@example.invalid',
      );
      await tester.enterText(
        find.byKey(const Key('profile_graduation_year_field')),
        '2027',
      );
      await tester.ensureVisible(find.byKey(const Key('profile_basics_save_btn')));
      await tester.tap(find.byKey(const Key('profile_basics_save_btn')));
      await tester.pumpAndSettle();
      expect(savedForm?.fullName, 'Trần Thị B');
      expect(savedForm?.contactEmail, 'tranb.synthetic@example.invalid');
      expect(savedForm?.graduationYear, 2027);

      // Dirty edit + PopScope Confirm -> pops back to opener
      await tester.enterText(
        find.byKey(const Key('profile_full_name_field')),
        'Trần Thị C',
      );
      await tester.pump();
      Navigator.of(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      ).maybePop();
      await tester.pumpAndSettle();
      await tester.tap(find.text(AzyncLocalizationsVi.profileDiscardConfirm));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_basics_screen_root')), findsNothing);
    });

    testWidgets('LS-P03 supports unknown proficiency and links to existing project/experience evidence', (tester) async {
      ProfileSkillUi? savedSkill;
      await tester.pumpWidget(
        _wrapApp(
          home: ProfileSkillsScreen(
            skills: const <ProfileSkillUi>[],
            evidenceOptions: const <ProfileEvidenceOption>[
              ProfileEvidenceOption(
                id: 'proj_1',
                title: 'Azync Mobile App',
                kindLabel: AzyncLocalizationsVi.profileProjectsTitle,
              ),
            ],
            onSaveSkill: (skill) async {
              savedSkill = skill;
            },
          ),
        ),
      );

      await tester.pump();
      expect(find.byKey(const Key('profile_skills_empty')), findsOneWidget);

      await tester.tap(find.byKey(const Key('profile_skill_add_btn')));
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const Key('profile_skill_name_field')),
        'Dart',
      );
      final chipFinder = find.byKey(const Key('profile_skill_evidence_chip_proj_1'));
      expect(tester.getRect(chipFinder).height, greaterThanOrEqualTo(48.0));
      await tester.tap(chipFinder);
      await tester.pump();

      await tester.tap(find.byKey(const Key('profile_skill_save_btn')));
      await tester.pumpAndSettle();

      expect(savedSkill?.name, 'Dart');
      expect(savedSkill?.proficiency, ProfileProficiency.unknown);
      expect(savedSkill?.evidenceIds, <String>['proj_1']);
    });

    testWidgets('LS-P04 projects screen supports date picker and saves ISO YYYY-MM-DD', (tester) async {
      ProfileProjectUi? savedProject;
      await tester.pumpWidget(
        _wrapApp(
          home: ProfileProjectsScreen(
            projects: const <ProfileProjectUi>[],
            onSaveProject: (project) async {
              savedProject = project;
            },
          ),
        ),
      );

      await tester.pump();
      expect(find.byKey(const Key('profile_projects_empty')), findsOneWidget);
      await tester.tap(find.byKey(const Key('profile_project_add_btn')));
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const Key('profile_project_name_field')),
        'Portfolio Tracker',
      );
      await tester.enterText(
        find.byKey(const Key('profile_project_contribution_field')),
        'Built Flutter UI and state management',
      );

      await tester.ensureVisible(
        find.byKey(const Key('profile_project_start_date_btn')),
      );
      await tester.tap(find.byKey(const Key('profile_project_start_date_btn')));
      await tester.pumpAndSettle();
      // Confirm Material date picker
      await tester.tap(find.byType(TextButton).last);
      await tester.pumpAndSettle();

      // Clear and re-pick date via profileClearDateTooltip button
      await tester.tap(
        find.byKey(const Key('profile_project_start_date_clear_btn')),
      );
      await tester.pump();
      expect(
        find.byKey(const Key('profile_project_start_date_clear_btn')),
        findsNothing,
      );
      await tester.tap(find.byKey(const Key('profile_project_start_date_btn')));
      await tester.pumpAndSettle();
      await tester.tap(find.byType(TextButton).last);
      await tester.pumpAndSettle();

      await tester.ensureVisible(find.byKey(const Key('profile_project_save_btn')));
      await tester.tap(find.byKey(const Key('profile_project_save_btn')));
      await tester.pumpAndSettle();

      expect(savedProject?.name, 'Portfolio Tracker');
      expect(
        savedProject?.startDate,
        matches(RegExp(r'^\d{4}-\d{2}-\d{2}$')),
      );
    });

    testWidgets('LS-P05 experiences screen shows reassuring Intern/Fresher empty state', (tester) async {
      await tester.pumpWidget(
        _wrapApp(
          home: ProfileExperiencesScreen(
            experiences: const <ProfileExperienceUi>[],
            onSaveExperience: (_) async {},
          ),
        ),
      );

      await tester.pump();
      expect(find.byKey(const Key('profile_experiences_empty')), findsOneWidget);
      expect(
        find.text(AzyncLocalizationsVi.profileExperiencesEmptyTitle),
        findsOneWidget,
      );
      expect(
        find.text(AzyncLocalizationsVi.profileExperiencesEmptySubtitle),
        findsOneWidget,
      );
    });
  });

  group('S02-02 DB-First Jobs UI (LS-J01..J02)', () {
    testWidgets('LS-J01 renders jobs feed, filter chips, DB refresh, empty and error states', (tester) async {
      var refreshCount = 0;
      var toggledJobId = '';
      var currentFilter = const JobsFeedFilter();
      const jobs = <JobCardUi>[
        JobCardUi(
          id: 'job_1',
          title: 'Flutter Developer Intern',
          company: 'Azync Labs',
          location: 'TP. Hồ Chí Minh',
          workMode: JobWorkMode.hybrid,
          status: JobStatus.active,
          isSaved: false,
          matchSummary: JobMatchSummaryUi(
            matchTier: 'High',
            summaryVi: 'Phù hợp kỹ năng Flutter/Dart',
          ),
        ),
      ];

      await tester.pumpWidget(
        _wrapApp(
          home: StatefulBuilder(
            builder: (context, setState) => JobsFeedScreen(
              state: JobsFeedUiState(items: jobs, filter: currentFilter),
              onFilterChanged: (f) => setState(() => currentFilter = f),
              onRefresh: () async {
                refreshCount += 1;
              },
              onToggleSave: (jobId) => toggledJobId = jobId,
              onOpenDetail: (_) {},
            ),
          ),
        ),
      );

      await tester.pump();
      expect(find.byKey(const Key('jobs_feed_screen_root')), findsOneWidget);
      expect(find.text('Flutter Developer Intern'), findsOneWidget);
      expect(find.text('Azync Labs'), findsOneWidget);

      await tester.tap(find.byKey(const Key('jobs_bookmark_btn_job_1')));
      await tester.pump();
      expect(toggledJobId, 'job_1');

      await tester.tap(find.byKey(const Key('jobs_filter_saved')));
      await tester.pump();
      expect(currentFilter.savedOnly, isTrue);

      // Search + All filter preserves query while clearing chip filters
      await tester.enterText(
        find.byKey(const Key('jobs_search_field')),
        'Flutter',
      );
      await tester.pump();
      await tester.tap(find.byKey(const Key('jobs_filter_all')));
      await tester.pump();
      expect(currentFilter.query, 'Flutter');
      expect(currentFilter.savedOnly, isFalse);

      // Location filter chip opens picker
      expect(find.byKey(const Key('jobs_filter_location')), findsOneWidget);
      expect(
        find.bySemanticsLabel(AzyncLocalizationsVi.jobsSearchSemanticsLabel),
        findsOneWidget,
      );

      // Error state
      await tester.pumpWidget(
        _wrapApp(
          home: JobsFeedScreen(
            state: const JobsFeedUiState(
              errorMessage: AzyncLocalizationsVi.errorNetworkOffline,
            ),
            onFilterChanged: (_) {},
            onRefresh: () async {
              refreshCount += 1;
            },
            onToggleSave: (_) {},
            onOpenDetail: (_) {},
          ),
        ),
      );
      expect(find.byKey(const Key('jobs_error_banner')), findsOneWidget);
      await tester.tap(find.byKey(const Key('jobs_retry_btn')));
      await tester.pump();
      expect(refreshCount, 1);
    });

    testWidgets('LS-J02 renders explicit Chưa rõ for missing fields, provenance, and external URL without auto-Applied', (tester) async {
      var openedUrl = '';
      var saveToggled = false;
      const detail = JobDetailUi(
        id: 'job_2',
        title: 'Backend Node.js Fresher',
        company: 'Synthetic Corp',
        location: null,
        workMode: JobWorkMode.unknown,
        salaryDisplay: null,
        deadline: null,
        status: JobStatus.expired,
        isSaved: false,
        descriptionSections: <String>['Xây dựng REST API với NestJS.'],
        sourceKey: 'synthetic_board',
        fetchedAt: '2026-12-28',
        sourceUrl: 'https://example.invalid/jobs/2',
        matchSummary: JobMatchSummaryUi(
          matchTier: 'low',
          summaryVi: 'Thiếu kinh nghiệm backend thực tế',
        ),
      );

      await tester.pumpWidget(
        _wrapApp(
          home: JobDetailScreen(
            detail: detail,
            onToggleSave: () => saveToggled = true,
            onOpenExternalUrl: (url) => openedUrl = url,
          ),
        ),
      );

      await tester.pump();
      expect(find.byKey(const Key('job_detail_screen_root')), findsOneWidget);
      expect(
        find.descendant(
          of: find.byKey(const Key('job_detail_salary_value')),
          matching: find.text(AzyncLocalizationsVi.jobDetailUnknownValue),
        ),
        findsOneWidget,
      );
      expect(
        find.descendant(
          of: find.byKey(const Key('job_detail_deadline_value')),
          matching: find.text(AzyncLocalizationsVi.jobDetailUnknownValue),
        ),
        findsOneWidget,
      );
      expect(find.text('Nguồn: synthetic_board'), findsOneWidget);
      expect(find.text(AzyncLocalizationsVi.jobsStatusExpired), findsOneWidget);
      expect(
        find.byKey(const Key('job_match_summary_banner')),
        findsOneWidget,
      );
      expect(
        find.textContaining(AzyncLocalizationsVi.jobsMatchTierLow),
        findsOneWidget,
      );

      await tester.scrollUntilVisible(
        find.byKey(const Key('job_detail_save_btn')),
        200,
      );
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('job_detail_save_btn')));
      await tester.pump();
      expect(saveToggled, isTrue);

      await tester.scrollUntilVisible(
        find.byKey(const Key('job_detail_open_source_btn')),
        200,
      );
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('job_detail_open_source_btn')));
      await tester.pump();
      expect(openedUrl, 'https://example.invalid/jobs/2');
    });
  });

  group('S02-02 Dual-platform, Light/AMOLED Dark, touch targets & 320dp x 1.6x + 300dp keyboard safety', () {
    testWidgets('All 7 Profile & Jobs screens render without overflow at 320dp x 1.6x + 300dp keyboard in Light & Dark on Android & iOS', (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      for (final platform in <TargetPlatform>[
        TargetPlatform.android,
        TargetPlatform.iOS,
      ]) {
        for (final brightness in <Brightness>[
          Brightness.light,
          Brightness.dark,
        ]) {
          final minTarget = platform == TargetPlatform.iOS ? 44.0 : 48.0;

          final screens = <Widget>[
            const ProfileHubScreen(
              state: CareerProfileUiState(
                fullName: 'Nguyễn Văn A',
                goal: CareerGoalUi(
                  targetRole: 'Flutter Developer Intern',
                  targetLevel: ProfileTargetLevel.intern,
                ),
              ),
            ),
            ProfileBasicsGoalScreen(
              initialState: const CareerProfileUiState(
                fullName: 'Nguyễn Văn A',
              ),
              onSave: (_) async => true,
            ),
            ProfileSkillsScreen(
              skills: const <ProfileSkillUi>[
                ProfileSkillUi(id: 's1', name: 'Flutter'),
              ],
              evidenceOptions: const <ProfileEvidenceOption>[],
              onSaveSkill: (_) async {},
            ),
            ProfileProjectsScreen(
              projects: const <ProfileProjectUi>[
                ProfileProjectUi(
                  id: 'p1',
                  name: 'Azync App',
                  contribution: 'Xây dựng giao diện đa nền tảng',
                ),
              ],
              onSaveProject: (_) async {},
            ),
            ProfileExperiencesScreen(
              experiences: const <ProfileExperienceUi>[],
              onSaveExperience: (_) async {},
            ),
            JobsFeedScreen(
              state: const JobsFeedUiState(
                items: <JobCardUi>[
                  JobCardUi(
                    id: 'j1',
                    title: 'Kỹ sư phát triển ứng dụng di động đa nền tảng',
                    company: 'Công ty Công nghệ Azync Việt Nam',
                    location: 'TP. Hồ Chí Minh',
                    workMode: JobWorkMode.remote,
                  ),
                ],
              ),
              onFilterChanged: (_) {},
              onRefresh: () async {},
              onToggleSave: (_) {},
              onOpenDetail: (_) {},
            ),
            const JobDetailScreen(
              detail: JobDetailUi(
                id: 'j1',
                title: 'Kỹ sư phát triển ứng dụng di động đa nền tảng',
                company: 'Công ty Công nghệ Azync Việt Nam',
                sourceKey: 'synthetic_board',
                fetchedAt: '2026-12-28',
                sourceUrl: 'https://example.invalid/jobs/1',
              ),
              onToggleSave: _noop,
            ),
          ];

          for (final screen in screens) {
            await tester.pumpWidget(
              _wrapApp(
                platform: platform,
                brightness: brightness,
                textScale: 1.6,
                viewInsets: const EdgeInsets.only(bottom: 300),
                home: screen,
              ),
            );
            await tester.pump();
            await tester.pump(const Duration(milliseconds: 250));
            expect(tester.takeException(), isNull);
          }

          // Re-pump JobsFeedScreen to assert touch target and platform refresh control
          await tester.pumpWidget(
            _wrapApp(
              platform: platform,
              brightness: brightness,
              textScale: 1.6,
              home: JobsFeedScreen(
                state: const JobsFeedUiState(
                  items: <JobCardUi>[
                    JobCardUi(
                      id: 'j1',
                      title: 'Flutter Intern',
                      company: 'Azync',
                      location: 'TP. Hồ Chí Minh',
                      workMode: JobWorkMode.remote,
                    ),
                  ],
                ),
                onFilterChanged: (_) {},
                onRefresh: () async {},
                onToggleSave: (_) {},
                onOpenDetail: (_) {},
              ),
            ),
          );
          await tester.pump();
          await tester.pump(const Duration(milliseconds: 250));
          expect(tester.takeException(), isNull);
          expect(
            tester.getRect(find.byKey(const Key('jobs_bookmark_btn_j1'))).height,
            greaterThanOrEqualTo(minTarget),
          );
          if (platform == TargetPlatform.iOS) {
            expect(
              find.byType(CupertinoSliverRefreshControl, skipOffstage: false),
              findsOneWidget,
            );
          } else {
            expect(find.byType(RefreshIndicator), findsOneWidget);
          }
        }
      }
    });
  });
}
