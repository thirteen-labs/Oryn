# UI material guidance (glass)

This note records where the iOS glass (frosted blur) look can be used in ORYN, and where it should not be used.

## Goal

Use glass only as a light material effect. Keep reading, contrast, and accessibility first.

## Where to use it

- **Navigation bars and headers**: subtle blur behind a top bar when content scrolls under it.
- **Tab bar or floating bottom surfaces**: if a floating bar is used later, a light blur can help it sit over content.
- **Modal sheets and overlays**: date of birth edit sheet, confirmation dialogs presented as custom sheets, and other temporary overlays.
- **Small temporary surfaces**: success or info banners that sit above content for a short time.

## Where not to use it

- **Main reading content**: daily reading cards, combined insight text, and energy detail explanations should stay on solid theme surfaces for readability.
- **Long lists and history rows**: avoid blur behind scrolling lists because it can hurt performance and clarity.
- **Forms and text entry areas**: inputs, pickers, and editable rows should use solid surfaces.
- **Body text blocks**: methodology, privacy, and calculation breakdown text should stay on solid backgrounds.
- **Everywhere by default**: do not make glass the main app background or the default surface for all cards.

## Rules

- Use semantic theme tokens for text and borders. Do not hardcode colors.
- Respect Reduce Transparency: when transparency is reduced, use solid `surface` or `surfaceElevated` instead of blur.
- Respect Reduce Motion and existing accessibility rules from the theme spec.
- Check contrast in both light and dark themes before using a blurred surface behind text.
- Prefer `expo-blur`/native blur materials on iOS first; confirm Android behavior before shipping the same effect.
- Keep blur to a few layers at a time for performance.

## Suggested ORYN use

- Good candidates: Settings DOB edit sheet, delete/clear confirmation sheet (if custom), top header blur.
- Keep solid: Dashboard reading cards, history list, settings content sections, onboarding text content.
