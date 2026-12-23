import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// Pure-vector Option C AZ Monogram (`viewBox 371.33 x 242.0`).
/// Zero external SVG dependencies.
class AzyncBrandMark extends StatelessWidget {
  const AzyncBrandMark({
    super.key,
    this.width = 48,
    this.color,
    this.semanticsLabel,
  });

  static const double viewBoxWidth = 371.33;
  static const double viewBoxHeight = 242.0;

  final double width;
  final Color? color;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    final resolvedColor =
        color ?? AzyncSemanticColors.of(context).brandAccent;
    final height = width * (viewBoxHeight / viewBoxWidth);
    return Semantics(
      label: semanticsLabel ?? AzyncLocalizationsVi.brandMarkSemantics,
      image: true,
      child: CustomPaint(
        size: Size(width, height),
        painter: _AzyncBrandMarkPainter(color: resolvedColor),
      ),
    );
  }
}

class _AzyncBrandMarkPainter extends CustomPainter {
  const _AzyncBrandMarkPainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final scaleX = size.width / AzyncBrandMark.viewBoxWidth;
    final scaleY = size.height / AzyncBrandMark.viewBoxHeight;
    canvas.save();
    canvas.scale(scaleX, scaleY);

    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill
      ..isAntiAlias = true;

    // az-pillar-a
    final pillarA = Path()
      ..moveTo(114.69, 4.16)
      ..quadraticBezierTo(116.20, 1.00, 119.70, 1.00)
      ..lineTo(182.70, 1.00)
      ..quadraticBezierTo(184.20, 1.00, 183.55, 2.35)
      ..lineTo(70.51, 237.84)
      ..quadraticBezierTo(69.00, 241.00, 65.50, 241.00)
      ..lineTo(2.50, 241.00)
      ..quadraticBezierTo(1.00, 241.00, 1.65, 239.65)
      ..close();

    // az-cap-z
    final capZ = Path()
      ..moveTo(199.08, 2.35)
      ..quadraticBezierTo(199.73, 1.00, 201.23, 1.00)
      ..lineTo(368.83, 1.00)
      ..quadraticBezierTo(370.33, 1.00, 369.68, 2.35)
      ..lineTo(345.92, 51.84)
      ..quadraticBezierTo(344.41, 55.00, 340.91, 55.00)
      ..lineTo(175.31, 55.00)
      ..quadraticBezierTo(173.81, 55.00, 174.46, 53.65)
      ..close();

    // az-body-z
    final bodyZ = Path()
      ..moveTo(245.74, 72.35)
      ..quadraticBezierTo(249.69, 69.00, 254.86, 69.00)
      ..lineTo(322.19, 69.00)
      ..quadraticBezierTo(323.69, 69.00, 322.55, 69.97)
      ..lineTo(185.59, 186.03)
      ..quadraticBezierTo(184.45, 187.00, 185.95, 187.00)
      ..lineTo(332.95, 187.00)
      ..quadraticBezierTo(334.45, 187.00, 333.80, 188.35)
      ..lineTo(310.04, 237.84)
      ..quadraticBezierTo(308.53, 241.00, 305.03, 241.00)
      ..lineTo(86.03, 241.00)
      ..quadraticBezierTo(84.53, 241.00, 85.18, 239.65)
      ..lineTo(108.50, 191.06)
      ..quadraticBezierTo(110.45, 187.00, 113.88, 184.09)
      ..close();

    canvas.drawPath(pillarA, paint);
    canvas.drawPath(capZ, paint);
    canvas.drawPath(bodyZ, paint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _AzyncBrandMarkPainter oldDelegate) {
    return oldDelegate.color != color;
  }
}

enum AzyncBadgeVariant {
  violet,
  light,
  amoled,
  monoDark,
}

/// Option C squircle badge (`512x512` proportion, `rx = 112/512`).
class AzyncSquircleBadge extends StatelessWidget {
  const AzyncSquircleBadge({
    super.key,
    this.size = 44,
    this.variant = AzyncBadgeVariant.violet,
  });

  final double size;
  final AzyncBadgeVariant variant;

  @override
  Widget build(BuildContext context) {
    final Color bg;
    final Color fg;
    final Color? border;
    switch (variant) {
      case AzyncBadgeVariant.violet:
        bg = AzyncPrimitiveTokens.brandViolet;
        fg = AzyncPrimitiveTokens.pureWhite;
        border = null;
      case AzyncBadgeVariant.light:
        bg = AzyncPrimitiveTokens.pureWhite;
        fg = AzyncPrimitiveTokens.brandViolet;
        border = AzyncPrimitiveTokens.borderLight;
      case AzyncBadgeVariant.amoled:
        bg = AzyncPrimitiveTokens.darkCard;
        fg = AzyncPrimitiveTokens.darkSoftViolet;
        border = AzyncPrimitiveTokens.borderDark;
      case AzyncBadgeVariant.monoDark:
        bg = AzyncPrimitiveTokens.visorGraphite;
        fg = AzyncPrimitiveTokens.pureWhite;
        border = null;
    }

    final radius = size * (112 / 512);
    final markWidth = size * 0.62;

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: border == null ? null : Border.all(color: border, width: 1),
      ),
      alignment: Alignment.center,
      child: AzyncBrandMark(width: markWidth, color: fg),
    );
  }
}
