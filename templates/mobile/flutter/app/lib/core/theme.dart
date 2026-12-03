import 'package:flutter/cupertino.dart' show CupertinoPageTransitionsBuilder;
import 'package:flutter/material.dart';

// ─── Design system: placeholder palette, to be rebranded per project ─────────
// All the brand lives in THIS file: colors, type, spacing, radii, shadows,
// buttons. Rebranding an app = editing this file, nothing else.
// Screens consume AppColors/AppText/..., never a hardcoded Color(0x...).
//
// Font: system by default. For a brand font (variable preferred), declare it
// in pubspec `fonts:` and drive the wght axis via
// FontVariation('wght', ...).

abstract final class AppColors {
  // ── Ground (3 levels: base, raised, sunken) ──
  static const Color background = Color(0xFFF6F6F4); // app background
  static const Color surface = Color(0xFFFFFFFF); // cards, sheets, inputs
  static const Color surfaceAlt = Color(0xFFEDEDE9); // badges, muted rows

  // ── Ink: text + dark surfaces (brand moments) ──
  static const Color ink = Color(0xFF181818);
  static const Color inkSoft = Color(0xFF2A2A2A);

  // ── Lines ──
  static const Color border = Color(0xFFE0E0DB);
  static const Color divider = border;

  // ── Text ──
  static const Color textPrimary = ink;
  static const Color textSecondary = Color(0xFF4C4C48);
  static const Color textMuted = Color(0xFF7E7E76);
  static const Color onInk = Color(0xFFF6F6F4); // text on dark surfaces
  static const Color onInkMuted = Color(0xFF9A9A92);

  // ── Primary: THE brand color (placeholder, replace it) ──
  static const Color primary = Color(0xFF2F5AF0);
  static const Color primaryDeep = Color(0xFF2447C4); // pressed
  static const Color primarySoft = Color(0xFFE3E9FE); // tint fill
  static const Color onPrimary = Colors.white;

  // ── Semantic: never color alone; always icon + label ──
  static const Color success = Color(0xFF16A85C);
  static const Color successSoft = Color(0xFFD9F5E5);
  static const Color error = Color(0xFFE8305A);
  static const Color errorSoft = Color(0xFFFBE0E6);
  static const Color warn = Color(0xFFC7A24E);
  static const Color warnSoft = Color(0xFFF1E7C9);
}

abstract final class AppSpacing {
  static const double xs = 4,
      sm = 8,
      md = 12,
      lg = 16,
      xl = 18,
      xxl = 22,
      x3l = 28;
  static const EdgeInsets screenH = EdgeInsets.symmetric(horizontal: 18);
}

abstract final class AppRadius {
  static const double sm = 10, md = 14, lg = 16, xl = 20, card = 22, full = 999;
  static const BorderRadius card_ = BorderRadius.all(Radius.circular(22));
  static const BorderRadius tile = BorderRadius.all(Radius.circular(16));
  static const BorderRadius pill = BorderRadius.all(Radius.circular(999));
}

abstract final class AppShadows {
  static List<BoxShadow> get soft => const [
    BoxShadow(color: Color(0x14181818), blurRadius: 22, offset: Offset(0, 8)),
  ];
  static List<BoxShadow> get card => const [
    BoxShadow(color: Color(0x33181818), blurRadius: 38, offset: Offset(0, 22)),
  ];
}

// ─── Typography ──────────────────────────────────────────────────────────────
abstract final class AppText {
  static const List<FontFeature> _tab = [FontFeature.tabularFigures()];

  /// Ad-hoc style when no named style fits. If the same call shows up three
  /// times, promote it to a named style below.
  static TextStyle style(
    double size,
    FontWeight weight, {
    Color? color,
    double? height,
    double? letterSpacing,
    bool tabular = false,
  }) => TextStyle(
    fontSize: size,
    fontWeight: weight,
    color: color,
    height: height,
    letterSpacing: letterSpacing,
    fontFeatures: tabular ? _tab : null,
  );

  static const TextStyle headline = TextStyle(
    fontSize: 26,
    fontWeight: FontWeight.w800,
    color: AppColors.textPrimary,
    height: 1.08,
    letterSpacing: -0.4,
  );
  static const TextStyle title = TextStyle(
    fontSize: 22,
    fontWeight: FontWeight.w800,
    color: AppColors.textPrimary,
    height: 1.15,
    letterSpacing: -0.3,
  );
  static const TextStyle sectionTitle = TextStyle(
    fontSize: 15,
    fontWeight: FontWeight.w800,
    color: AppColors.textPrimary,
    letterSpacing: -0.2,
  );
  static const TextStyle body = TextStyle(
    fontSize: 14,
    fontWeight: FontWeight.w400,
    color: AppColors.textPrimary,
    height: 1.5,
  );
  static const TextStyle bodySm = TextStyle(
    fontSize: 13.5,
    fontWeight: FontWeight.w500,
    color: AppColors.textSecondary,
    height: 1.45,
  );
  static const TextStyle label = TextStyle(
    fontSize: 11.5,
    fontWeight: FontWeight.w600,
    color: AppColors.textPrimary,
  );
  static const TextStyle caption = TextStyle(
    fontSize: 11.5,
    fontWeight: FontWeight.w500,
    color: AppColors.textMuted,
    height: 1.4,
  );
  /// Amounts / aligned numbers: tabular figures are mandatory.
  static const TextStyle amount = TextStyle(
    fontSize: 14,
    fontWeight: FontWeight.w700,
    fontFeatures: _tab,
    color: AppColors.textPrimary,
  );
  static const TextStyle button = TextStyle(
    fontSize: 15.5,
    fontWeight: FontWeight.w700,
  );
}

// ─── Named buttons ───────────────────────────────────────────────────────────
abstract final class AppButtons {
  static ButtonStyle _base(Color bg, Color fg) => ElevatedButton.styleFrom(
    backgroundColor: bg,
    foregroundColor: fg,
    elevation: 0,
    minimumSize: const Size.fromHeight(54),
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(AppRadius.lg),
    ),
    textStyle: AppText.button,
  );

  /// Primary CTA.
  static ButtonStyle get primary =>
      _base(AppColors.primary, AppColors.onPrimary);

  /// Light button on Ink/dark surfaces.
  static ButtonStyle get onDark => _base(AppColors.surface, AppColors.ink);
}

class AppTheme {
  static ThemeData get light {
    final base = ThemeData.light(useMaterial3: true);
    return base.copyWith(
      colorScheme:
          ColorScheme.fromSeed(
            seedColor: AppColors.primary,
            brightness: Brightness.light,
          ).copyWith(
            primary: AppColors.primary,
            onPrimary: AppColors.onPrimary,
            surface: AppColors.surface,
            onSurface: AppColors.textPrimary,
            error: AppColors.error,
            outline: AppColors.border,
          ),
      scaffoldBackgroundColor: AppColors.background,
      textTheme: base.textTheme.apply(
        bodyColor: AppColors.textPrimary,
        displayColor: AppColors.textPrimary,
      ),
      dividerColor: AppColors.divider,
      dividerTheme: const DividerThemeData(
        color: AppColors.divider,
        thickness: 1,
        space: 0,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(style: AppButtons.primary),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
          TargetPlatform.android: CupertinoPageTransitionsBuilder(),
        },
      ),
    );
  }
}
