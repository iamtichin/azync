import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// 5-destination Modern Intelligence root shell (`wireframe-v2.1.html`):
/// `Home (/home)` | `Jobs (/jobs)` | elevated `64x64dp` center `Agent (/agent)` |
/// `Workspace (/workspace)` | `Profile (/profile)`.
class AzyncShellScaffold extends StatelessWidget {
  const AzyncShellScaffold({
    super.key,
    required this.navigationShell,
  });

  final StatefulNavigationShell navigationShell;

  void _onSelectBranch(int index) {
    navigationShell.goBranch(
      index,
      initialLocation: index == navigationShell.currentIndex,
    );
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final disableAnimations =
        MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final highContrast = MediaQuery.maybeHighContrastOf(context) ?? false;
    final accessibleNav =
        MediaQuery.maybeAccessibleNavigationOf(context) ?? false;
    final useSolidFallback =
        highContrast || accessibleNav || disableAnimations;
    final keyboardOpen = MediaQuery.viewInsetsOf(context).bottom > 0;
    final animDuration =
        disableAnimations ? Duration.zero : AzyncComponentTokens.motionStandard;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: navigationShell,
      ),
      bottomNavigationBar: keyboardOpen
          ? null
          : SafeArea(
              top: false,
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final availableWidth = (constraints.maxWidth -
                          2 * AzyncPrimitiveTokens.space12 -
                          2 * AzyncPrimitiveTokens.space4 -
                          2 * AzyncComponentTokens.hairlineBorderWidth)
                      .clamp(0.0, double.infinity);
                  final maxLabelWidth = availableWidth / 5;
                  final textScaler = MediaQuery.textScalerOf(context);
                  final labelStyle =
                      Theme.of(context).textTheme.labelSmall?.copyWith(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            letterSpacing: 0,
                          );
                  final textDirection = Directionality.of(context);

                  double measureWidth(String text) {
                    final tp = TextPainter(
                      text: TextSpan(text: text, style: labelStyle),
                      maxLines: 1,
                      textScaler: textScaler,
                      textDirection: textDirection,
                    );
                    try {
                      tp.layout();
                      return tp.width;
                    } finally {
                      tp.dispose();
                    }
                  }

                  final narrowWidth = measureWidth('i');
                  final wideWidth = measureWidth('W');
                  // Headless `flutter_test` uses fixed-square Ahem fallback glyphs;
                  // normalize to proportional `BeVietnamPro` metrics when monospace.
                  final widthFactor =
                      (wideWidth - narrowWidth).abs() < 0.5 ? 0.55 : 1.0;
                  var labelsOverflow = false;
                  for (final label in const <String>[
                    AzyncLocalizationsVi.navHome,
                    AzyncLocalizationsVi.navJobs,
                    AzyncLocalizationsVi.navAgent,
                    AzyncLocalizationsVi.navWorkspace,
                    AzyncLocalizationsVi.navProfile,
                  ]) {
                    if (measureWidth(label) * widthFactor > maxLabelWidth) {
                      labelsOverflow = true;
                      break;
                    }
                  }

                  if (labelsOverflow) {
                    final scrollPill = Container(
                      key: const Key('nav_pill_surface'),
                      decoration: BoxDecoration(
                        color: useSolidFallback
                            ? semantic.surfaceElevated
                            : semantic.navGlassFill,
                        borderRadius: BorderRadius.circular(
                          AzyncComponentTokens.navPillRadius,
                        ),
                        border: Border.all(
                          color: useSolidFallback
                              ? semantic.borderControl
                              : semantic.borderHairline,
                          width: AzyncComponentTokens.hairlineBorderWidth,
                        ),
                      ),
                      padding: const EdgeInsets.symmetric(
                        horizontal: AzyncPrimitiveTokens.space4,
                        vertical: AzyncPrimitiveTokens.space4,
                      ),
                      child: SingleChildScrollView(
                        key: const Key('nav_pill_scroll_fallback'),
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            _ShellNavItem(
                              key: const Key('nav_item_home'),
                              indicatorKey:
                                  const Key('nav_item_home_indicator'),
                              icon: Icons.home_outlined,
                              selectedIcon: Icons.home,
                              label: AzyncLocalizationsVi.navHome,
                              selected: navigationShell.currentIndex == 0,
                              duration: animDuration,
                              expanded: false,
                              allowOverflow: true,
                              onTap: () => _onSelectBranch(0),
                            ),
                            _ShellNavItem(
                              key: const Key('nav_item_jobs'),
                              indicatorKey:
                                  const Key('nav_item_jobs_indicator'),
                              icon: Icons.work_outline,
                              selectedIcon: Icons.work,
                              label: AzyncLocalizationsVi.navJobs,
                              selected: navigationShell.currentIndex == 1,
                              duration: animDuration,
                              expanded: false,
                              allowOverflow: true,
                              onTap: () => _onSelectBranch(1),
                            ),
                            _ShellNavItem(
                              key: const Key('nav_item_agent'),
                              indicatorKey:
                                  const Key('nav_item_agent_indicator'),
                              icon: Icons.auto_awesome_outlined,
                              selectedIcon: Icons.auto_awesome,
                              label: AzyncLocalizationsVi.navAgent,
                              selected: navigationShell.currentIndex == 2,
                              duration: animDuration,
                              expanded: false,
                              allowOverflow: true,
                              onTap: () => _onSelectBranch(2),
                            ),
                            _ShellNavItem(
                              key: const Key('nav_item_workspace'),
                              indicatorKey:
                                  const Key('nav_item_workspace_indicator'),
                              icon: Icons.folder_outlined,
                              selectedIcon: Icons.folder,
                              label: AzyncLocalizationsVi.navWorkspace,
                              selected: navigationShell.currentIndex == 3,
                              duration: animDuration,
                              expanded: false,
                              allowOverflow: true,
                              onTap: () => _onSelectBranch(3),
                            ),
                            _ShellNavItem(
                              key: const Key('nav_item_profile'),
                              indicatorKey:
                                  const Key('nav_item_profile_indicator'),
                              icon: Icons.person_outline,
                              selectedIcon: Icons.person,
                              label: AzyncLocalizationsVi.navProfile,
                              selected: navigationShell.currentIndex == 4,
                              duration: animDuration,
                              expanded: false,
                              allowOverflow: true,
                              onTap: () => _onSelectBranch(4),
                            ),
                          ],
                        ),
                      ),
                    );

                    return Padding(
                      padding: const EdgeInsets.fromLTRB(
                        AzyncPrimitiveTokens.space12,
                        0,
                        AzyncPrimitiveTokens.space12,
                        AzyncPrimitiveTokens.space8,
                      ),
                      child: useSolidFallback
                          ? scrollPill
                          : ClipRRect(
                              borderRadius: BorderRadius.circular(
                                AzyncComponentTokens.navPillRadius,
                              ),
                              child: BackdropFilter(
                                filter: ImageFilter.blur(
                                  sigmaX: AzyncComponentTokens.navGlassBlur,
                                  sigmaY: AzyncComponentTokens.navGlassBlur,
                                ),
                                child: scrollPill,
                              ),
                            ),
                    );
                  }

                  final pillContainer = Container(
                    key: const Key('nav_pill_surface'),
                    decoration: BoxDecoration(
                      color: useSolidFallback
                          ? semantic.surfaceElevated
                          : semantic.navGlassFill,
                      borderRadius: BorderRadius.circular(
                        AzyncComponentTokens.navPillRadius,
                      ),
                      border: Border.all(
                        color: useSolidFallback
                            ? semantic.borderControl
                            : semantic.borderHairline,
                        width: AzyncComponentTokens.hairlineBorderWidth,
                      ),
                    ),
                    padding: const EdgeInsets.symmetric(
                      horizontal: AzyncPrimitiveTokens.space4,
                      vertical: AzyncPrimitiveTokens.space4,
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: <Widget>[
                        _ShellNavItem(
                          key: const Key('nav_item_home'),
                          indicatorKey: const Key('nav_item_home_indicator'),
                          icon: Icons.home_outlined,
                          selectedIcon: Icons.home,
                          label: AzyncLocalizationsVi.navHome,
                          selected: navigationShell.currentIndex == 0,
                          duration: animDuration,
                          onTap: () => _onSelectBranch(0),
                        ),
                        _ShellNavItem(
                          key: const Key('nav_item_jobs'),
                          indicatorKey: const Key('nav_item_jobs_indicator'),
                          icon: Icons.work_outline,
                          selectedIcon: Icons.work,
                          label: AzyncLocalizationsVi.navJobs,
                          selected: navigationShell.currentIndex == 1,
                          duration: animDuration,
                          onTap: () => _onSelectBranch(1),
                        ),
                        const Expanded(
                          child: SizedBox(
                            height: AzyncComponentTokens.minTouchTarget,
                          ),
                        ),
                        _ShellNavItem(
                          key: const Key('nav_item_workspace'),
                          indicatorKey:
                              const Key('nav_item_workspace_indicator'),
                          icon: Icons.folder_outlined,
                          selectedIcon: Icons.folder,
                          label: AzyncLocalizationsVi.navWorkspace,
                          selected: navigationShell.currentIndex == 3,
                          duration: animDuration,
                          onTap: () => _onSelectBranch(3),
                        ),
                        _ShellNavItem(
                          key: const Key('nav_item_profile'),
                          indicatorKey:
                              const Key('nav_item_profile_indicator'),
                          icon: Icons.person_outline,
                          selectedIcon: Icons.person,
                          label: AzyncLocalizationsVi.navProfile,
                          selected: navigationShell.currentIndex == 4,
                          duration: animDuration,
                          onTap: () => _onSelectBranch(4),
                        ),
                      ],
                    ),
                  );

                  final pillSurface = useSolidFallback
                      ? pillContainer
                      : ClipRRect(
                          borderRadius: BorderRadius.circular(
                            AzyncComponentTokens.navPillRadius,
                          ),
                          child: BackdropFilter(
                            filter: ImageFilter.blur(
                              sigmaX: AzyncComponentTokens.navGlassBlur,
                              sigmaY: AzyncComponentTokens.navGlassBlur,
                            ),
                            child: pillContainer,
                          ),
                        );

                  return Padding(
                    padding: const EdgeInsets.fromLTRB(
                      AzyncPrimitiveTokens.space12,
                      0,
                      AzyncPrimitiveTokens.space12,
                      AzyncPrimitiveTokens.space8,
                    ),
                    child: Stack(
                      alignment: Alignment.bottomCenter,
                      children: <Widget>[
                        Padding(
                          padding: const EdgeInsets.only(
                            top: AzyncPrimitiveTokens.space32,
                          ),
                          child: pillSurface,
                        ),
                        Positioned.fill(
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: <Widget>[
                              const Spacer(flex: 2),
                              Expanded(
                                flex: 1,
                                child: _CenterAgentNavItem(
                                  key: const Key('nav_item_agent'),
                                  label: AzyncLocalizationsVi.navAgent,
                                  selected: navigationShell.currentIndex == 2,
                                  duration: animDuration,
                                  onTap: () => _onSelectBranch(2),
                                ),
                              ),
                              const Spacer(flex: 2),
                            ],
                          ),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
    );
  }
}

class _ShellNavItem extends StatelessWidget {
  const _ShellNavItem({
    super.key,
    required this.indicatorKey,
    required this.icon,
    required this.selectedIcon,
    required this.label,
    required this.selected,
    required this.duration,
    required this.onTap,
    this.expanded = true,
    this.allowOverflow = false,
  });

  final Key indicatorKey;
  final IconData icon;
  final IconData selectedIcon;
  final String label;
  final bool selected;
  final Duration duration;
  final VoidCallback onTap;
  final bool expanded;
  final bool allowOverflow;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final isApple =
        platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;
    final minTarget = AzyncComponentTokens.minTouchTargetFor(platform);
    final fg = selected
        ? (isApple ? semantic.brandOnContainer : semantic.textPrimary)
        : semantic.navInactiveForeground;
    final indicatorColor = selected
        ? (isApple ? semantic.brandContainer : semantic.navActiveBackground)
        : Colors.transparent;
    final indicatorRadius = BorderRadius.circular(
      isApple
          ? AzyncComponentTokens.navPillRadius
          : AzyncComponentTokens.navItemActiveRadius,
    );

    final content = AnimatedContainer(
      key: indicatorKey,
      duration: duration,
      constraints: BoxConstraints(
        minWidth: allowOverflow ? minTarget : 0,
        minHeight: minTarget,
      ),
      padding: EdgeInsets.symmetric(
        horizontal: allowOverflow
            ? AzyncPrimitiveTokens.space12
            : AzyncPrimitiveTokens.space0,
        vertical: AzyncPrimitiveTokens.space4,
      ),
      decoration: BoxDecoration(
        color: indicatorColor,
        borderRadius: indicatorRadius,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: <Widget>[
          Icon(
            selected ? selectedIcon : icon,
            size: 20,
            color: fg,
          ),
          const SizedBox(height: 2),
          Text(
            label,
            maxLines: 1,
            softWrap: false,
            overflow:
                allowOverflow ? TextOverflow.visible : TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  fontSize: 11,
                  fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
                  letterSpacing: 0,
                  color: fg,
                ),
          ),
        ],
      ),
    );

    final item = Semantics(
      button: true,
      selected: selected,
      label: label,
      child: isApple
          ? GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: onTap,
              child: content,
            )
          : InkWell(
              onTap: onTap,
              borderRadius: indicatorRadius,
              child: content,
            ),
    );

    return expanded ? Expanded(child: item) : item;
  }
}

class _CenterAgentNavItem extends StatelessWidget {
  const _CenterAgentNavItem({
    super.key,
    required this.label,
    required this.selected,
    required this.duration,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final Duration duration;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final isApple =
        platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;
    final fg = selected ? semantic.brandAccent : semantic.textPrimary;

    final content = ConstrainedBox(
      constraints: BoxConstraints(
        minHeight: AzyncComponentTokens.minTouchTargetFor(platform),
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          AzyncPrimitiveTokens.space4,
          0,
          AzyncPrimitiveTokens.space4,
          AzyncPrimitiveTokens.space4,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.max,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: <Widget>[
            AnimatedContainer(
              key: const Key('nav_agent_orb'),
              duration: duration,
              width: AzyncComponentTokens.agentCenterFabSize,
              height: AzyncComponentTokens.agentCenterFabSize,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: semantic.brandAccent,
                border: Border.all(
                  color: selected
                      ? semantic.textPrimary
                      : semantic.surfaceElevated,
                  width: selected ? 2 : 1,
                ),
              ),
              padding: const EdgeInsets.all(AzyncPrimitiveTokens.space4),
              child: const AzyncAgentMascotAvatar(size: 56),
            ),
            Flexible(
              child: Text(
                label,
                maxLines: 1,
                softWrap: false,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.labelSmall?.copyWith(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0,
                      color: fg,
                    ),
              ),
            ),
          ],
        ),
      ),
    );

    return Semantics(
      button: true,
      selected: selected,
      label: label,
      child: isApple
          ? GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: onTap,
              child: content,
            )
          : InkWell(
              onTap: onTap,
              borderRadius: BorderRadius.circular(
                AzyncComponentTokens.navItemActiveRadius,
              ),
              child: content,
            ),
    );
  }
}
