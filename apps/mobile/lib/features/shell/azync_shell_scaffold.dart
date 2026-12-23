import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// 5-destination Modern Intelligence root shell (`wireframe-v2.1.html`):
/// `Home (/home)` | `Jobs (/jobs)` | elevated `54x54dp` center `Agent (/agent)` |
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
    final animDuration =
        disableAnimations ? Duration.zero : AzyncComponentTokens.motionStandard;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: navigationShell,
      ),
      bottomNavigationBar: SafeArea(
        top: false,
        child: Padding(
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
                  top: -AzyncComponentTokens.agentCenterFabOffset,
                ),
                child: Container(
                  decoration: BoxDecoration(
                    color: semantic.navPillBackground,
                    borderRadius: BorderRadius.circular(
                      AzyncComponentTokens.navPillRadius,
                    ),
                    border: Border.all(
                      color: semantic.borderHairline,
                      width: AzyncComponentTokens.hairlineBorderWidth,
                    ),
                  ),
                  padding: const EdgeInsets.symmetric(
                    horizontal: AzyncPrimitiveTokens.space4,
                    vertical: 6,
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: <Widget>[
                      _ShellNavItem(
                        key: const Key('nav_item_home'),
                        icon: Icons.home_outlined,
                        selectedIcon: Icons.home,
                        label: AzyncLocalizationsVi.navHome,
                        selected: navigationShell.currentIndex == 0,
                        duration: animDuration,
                        onTap: () => _onSelectBranch(0),
                      ),
                      _ShellNavItem(
                        key: const Key('nav_item_jobs'),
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
                        icon: Icons.folder_outlined,
                        selectedIcon: Icons.folder,
                        label: AzyncLocalizationsVi.navWorkspace,
                        selected: navigationShell.currentIndex == 3,
                        duration: animDuration,
                        onTap: () => _onSelectBranch(3),
                      ),
                      _ShellNavItem(
                        key: const Key('nav_item_profile'),
                        icon: Icons.person_outline,
                        selectedIcon: Icons.person,
                        label: AzyncLocalizationsVi.navProfile,
                        selected: navigationShell.currentIndex == 4,
                        duration: animDuration,
                        onTap: () => _onSelectBranch(4),
                      ),
                    ],
                  ),
                ),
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
        ),
      ),
    );
  }
}

class _ShellNavItem extends StatelessWidget {
  const _ShellNavItem({
    super.key,
    required this.icon,
    required this.selectedIcon,
    required this.label,
    required this.selected,
    required this.duration,
    required this.onTap,
  });

  final IconData icon;
  final IconData selectedIcon;
  final String label;
  final bool selected;
  final Duration duration;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final fg = selected ? semantic.textPrimary : semantic.navInactiveForeground;

    return Expanded(
      child: Semantics(
        button: true,
        selected: selected,
        label: label,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(
            AzyncComponentTokens.navItemActiveRadius,
          ),
          child: AnimatedContainer(
            duration: duration,
            constraints: const BoxConstraints(
              minHeight: AzyncComponentTokens.minTouchTarget,
            ),
            padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 4),
            decoration: BoxDecoration(
              color: selected ? semantic.navActiveBackground : Colors.transparent,
              borderRadius: BorderRadius.circular(
                AzyncComponentTokens.navItemActiveRadius,
              ),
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
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
                    fontSize: 10,
                    fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                    color: fg,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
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
    final fg = selected ? semantic.brandAccent : semantic.textPrimary;

    return Semantics(
      button: true,
      selected: selected,
      label: label,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(
          AzyncComponentTokens.navItemActiveRadius,
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            minHeight: AzyncComponentTokens.minTouchTarget,
          ),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(2, 0, 2, 6),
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
                    color: AzyncPrimitiveTokens.visorGraphite,
                    border: Border.all(
                      color: selected
                          ? semantic.brandAccent
                          : semantic.borderHairline,
                      width: selected ? 2 : 1,
                    ),
                  ),
                  padding: const EdgeInsets.all(2),
                  child: const AzyncAgentMascotAvatar(size: 48),
                ),
                Text(
                  label,
                  maxLines: 1,
                  softWrap: false,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
                    fontSize: 10,
                    fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
                    color: fg,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
