# Tool discovery cache — Expo stack (Expo SDK 58 / RN 0.88 / TS / Expo Router / expo-sqlite / expo-notifications)

- Date: 2026-12-18
- Method: `npx skills list`, `npx skills find <tool>` for expo, expo-notifications, expo-router, expo-sqlite, react-native, react-native-notifications (+ aliases expo-sdk, sqlite), confirmation via `npx skills add <owner/repo> --list`
- Prior cache: none existed before this file.

## Installed (as of 2026-12-18)
- `npx skills list` → "No project skills found." Nothing project-installed.
- Local `.agents/skills/` workflow skills (architect, audit, check, develop, document, scope, sync, test, debug, opencode, report, find-skills, browse, browser) are ours — skipped.
- Declined in AGENTS.md: none recorded (grep for "declined|MCP|skills add" found no matches).

## Skill candidates by tool

### expo
- expo/skills — official Expo org repo, 25 skills (confirmed via --list): expo-router, expo-dev-client, expo-module, expo-upgrade/upgrading-expo, expo-project-structure, expo-deployment, expo-data-fetching, expo-ui, expo-native-ui, expo-tailwind-setup, expo-animation, expo-brownfield, expo-api-routes, expo-examples, expo-web-to-native, expo-app-clip, eas-app-stores, eas-update, eas-update-insights, eas-workflows, eas-simulator, eas-hosting, eas-observe, expo-mascot. Best single source for this stack.
- dralgorhythm/claude-agentic-framework@expo-sdk (56 installs) — generic Expo SDK guidance; low confidence, unconfirmed.
- zakariaf/reactnative-skills@expo-sdk-upgrade (35) — SDK upgrade playbook (part of confirmed 79-skill repo).

### expo-notifications
- agents-inc/skills@mobile-notifications-push (29 installs; repo confirmed) — expo-notifications push + local scheduling, permissions, token mgmt, foreground/background/tap listeners, Android channels, categories/actions, badges.
- zakariaf/reactnative-skills@local-notifications (39; repo confirmed, 79 skills) — local notification scheduling; closest match to the daily-reminder feature.
- zakariaf/reactnative-skills@push-notifications (40) — push notification counterpart in same repo.
- khadinakbarlabs/expo-mobile-app-builder@add-expo-notifications (11) — step-by-step add expo-notifications + FCM wiring to a project.
- alexvlrt/rn-expo-toolkit@expo-notifications (1) — small/unverified; low confidence.
- expo/skills has NO notifications skill (checked full --list).

### expo-router
- expo/skills@expo-router (40.8K installs; confirmed in expo/skills) — official file-based routing skill.
- agents-inc/skills@mobile-navigation-expo-router (26; confirmed) — Expo/React Native file-based navigation patterns.
- dralgorhythm/claude-agentic-framework@expo-router (62), deonmenezes/mobile-app-skill@expo-router (28) — secondary, unconfirmed.

### expo-sqlite
- k61b/skills@expo-sqlite-local-first (4 installs; confirmed via --list) — offline-first Expo + SQLite + Drizzle app: bundled migrations, no backend, EAS Build/Update (written for SDK 57, near-match for 58).
- expo/expo@expo-sqlite (67 installs) — INDEX HIT, NOT CONFIRMED: `npx skills add expo/expo --list` returned only 5 skills (bump-rn, deep-code-review, expo-api-docs, expo-review, updating-expo-config); likely stale index entry or submodule warning ("failed to initialize Git submodules"). Treat as stale.
- zakariaf/reactnative-skills@persistence-and-migrations (42; repo confirmed) — persistence + migration patterns.
- pproenca/dot-skills@drizzle-sqlite (259) — Drizzle+SQLite ORM layer, only if adopting Drizzle.

### react-native
- vercel-labs/agent-skills@vercel-react-native-skills (315.7K installs; confirmed) — RN + Expo performance/best-practice guidance.
- callstackincubator/agent-skills@react-native-best-practices (36.3K) — RN best practices from Callstack; upgrading-react-native (16.2K) sibling skill.
- software-mansion/argent@argent-react-native-optimization / -app-workflow / -profiler (35.1K / 34.9K / 34.8K) — perf optimization, app workflow, profiler.
- callstack/react-native-testing-library@react-native-testing (6K) — if/when a test suite is added.
- wshobson/agents@react-native-architecture (16.4K) / @react-native-design (17.2K) — architecture & design review guidance.

### react-native-notifications (alias check only)
- smithery.ai@react-native-notifications (4), hoangnguyen0403/agent-skills-standard@react-native-notifications (2), li-lance/android-seraphim-framework@react-native-notifications (1) — target the Wix react-native-notifications library, which this project does not use; not relevant (expo-notifications is the dependency).

## MCP candidates
- None confirmed. No expo/notifications MCP connector is connected in this session (only built-in namespaces available).
- The two allowed web searches (`"expo" "MCP server"`, `"expo-notifications" "MCP server"`) FAILED: websearch returned HTTP 402 (payment required). Fallback fetch of mcp.so/search?q=expo returned only unrelated generic results → nothing expo-specific.
- Hint (unverified): expo/skills@eas-observe description references "the Expo MCP `observe_*` tools", implying an official Expo MCP server exists; could not verify offline (402).

## Caveats
- Install counts are from skills.sh index on 2026-12-18; volatile.
- `npx skills find` output can be long; top-of-list ordering favors high install counts, not relevance.
- expo/expo repo --list emitted submodule warning; its skill list may be incomplete.
- websearch provider unavailable (HTTP 402) → MCP web verification incomplete.
