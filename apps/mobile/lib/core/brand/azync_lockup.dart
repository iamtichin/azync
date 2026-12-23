import 'package:flutter/material.dart';
import 'package:mobile/core/brand/azync_brand_mark.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// Horizontal Option C lockup (Squircle badge + `Azync` wordmark + optional tagline).
class AzyncHorizontalLockup extends StatelessWidget {
  const AzyncHorizontalLockup({
    super.key,
    this.compact = false,
    this.showTagline = false,
  });

  final bool compact;
  final bool showTagline;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final badgeSize = compact ? 32.0 : 40.0;

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        AzyncSquircleBadge(
          size: badgeSize,
          variant: isDark
              ? AzyncBadgeVariant.amoled
              : AzyncBadgeVariant.violet,
        ),
        SizedBox(width: compact ? 8 : 12),
        Flexible(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                AzyncLocalizationsVi.appTitle,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
                  fontSize: compact ? 18 : 22,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.4,
                  color: semantic.textPrimary,
                ),
              ),
              if (showTagline)
                Text(
                  AzyncLocalizationsVi.brandTagline,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    color: semantic.textSecondary,
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Stacked hero Option C lockup for Splash & `LS-E03` Welcome screen.
class AzyncStackedHeroLockup extends StatelessWidget {
  const AzyncStackedHeroLockup({
    super.key,
    this.badgeSize = 72,
  });

  final double badgeSize;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        AzyncSquircleBadge(
          size: badgeSize,
          variant: isDark
              ? AzyncBadgeVariant.amoled
              : AzyncBadgeVariant.violet,
        ),
        const SizedBox(height: 16),
        Text(
          AzyncLocalizationsVi.appTitle,
          style: TextStyle(
            fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
            fontSize: 28,
            fontWeight: FontWeight.w700,
            letterSpacing: -0.6,
            color: semantic.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          AzyncLocalizationsVi.brandTagline,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: semantic.textSecondary,
          ),
        ),
      ],
    );
  }
}

/// Approved Page 22 Robot Mascot avatar, reserved exclusively for Agent surfaces
/// (`LS-A01` center nav orb, `E03D` Meet your Agent, Agent chat).
class AzyncAgentMascotAvatar extends StatelessWidget {
  const AzyncAgentMascotAvatar({
    super.key,
    this.size = 40,
    this.semanticsLabel,
  });

  final double size;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: semanticsLabel ?? AzyncLocalizationsVi.agentMascotSemantics,
      image: true,
      child: ClipOval(
        child: Image.asset(
          'assets/brand/agent_robot_mascot.png',
          width: size,
          height: size,
          fit: BoxFit.cover,
          filterQuality: FilterQuality.medium,
          errorBuilder: (context, error, stackTrace) => Container(
            width: size,
            height: size,
            color: AzyncPrimitiveTokens.visorGraphite,
            alignment: Alignment.center,
            child: AzyncBrandMark(
              width: size * 0.56,
              color: AzyncPrimitiveTokens.pureWhite,
            ),
          ),
        ),
      ),
    );
  }
}
