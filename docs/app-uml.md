# Deep Ocean App Architecture

Updated: 2026-07-29

Deep Ocean is a free-access Expo/React Native app. RevenueCat, payment
repositories, entitlement state, paywalls, trials, promo codes, and purchase
restoration are not part of the runtime.

## Layer Map

```mermaid
flowchart LR
  Routes["app/<br/>Expo Router"] --> Screens["src/screens/<br/>UI orchestration"]
  Screens --> Features["src/features/<br/>policies, hooks, engines"]
  Screens --> Stores["src/stores/<br/>reactive app state"]
  Features --> Data["src/data/<br/>repositories and AI gateways"]
  Stores --> Data
  Data --> Domain["src/domain/<br/>pure entities and interfaces"]
  Data --> Core["src/core/<br/>storage, audio, notifications, i18n"]
  Screens --> Design["src/design-system/<br/>themes, atoms, scenes"]
  Core --> Native["OS/native services"]
```

Dependency rules:

- `app/` contains routes only and may import from `src/`.
- `src/` never imports from `app/`.
- Screens call feature hooks or stores, not repositories directly.
- Domain code contains no React, I/O, storage, or native dependencies.
- Repository instances are wired only in `src/data/container.ts`.

## Launch And Navigation

```mermaid
flowchart TD
  Launch["RootLayout"] --> Bootstrap["Fonts, splash, updates, audio,<br/>notifications, widget sync"]
  Bootstrap --> Index["Index route"]
  Index -->|first launch| Onboarding["Onboarding"]
  Index -->|ready| Tabs["Tab navigator / OceanTabBar"]
  Onboarding --> Tabs
  Tabs --> Home
  Tabs --> Collection
  Tabs --> Stats
  Tabs --> AI
  Tabs --> Profile
  Home -->|start session| Dive
  Stats --> SessionDetail
  WidgetURL["Widget / Live Activity / notification URL"] --> Router["External action router"]
  Router --> Tabs
  Router --> Dive
```

All themes and product surfaces are available to every user. There is no
entitlement hydration during root startup and no paywall navigation.

## Dive Session Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Diving: start
  Diving --> Paused: pause
  Paused --> Diving: resume
  Diving --> Surfaced: surface / target complete
  Paused --> Surfaced: surface
  Diving --> Cancelled: cancel
  Paused --> Cancelled: cancel
  Surfaced --> Idle: clear
  Cancelled --> Idle: clear
```

`src/stores/diveSessionStore.ts` owns this lifecycle. Route files and native
widgets must not duplicate it. `DiveScreen` may apply its direct-route fallback
once per mount only.

## Data And Persistence

React Query provides async access to MMKV-backed repositories. Zustand owns
live UI and session state.

Main persisted keys:

- `onboarding.complete`
- `diver.profile`
- `discovery.collection`
- `sessions.history`
- `app.settings`
- `app.theme`
- `app.achievements`
- `app.notifications.schedule`
- `app.mood`
- `app.ai.cache`
- `app.widget.snapshot`
- `dive.active_session`

No payment, subscription, trial, promo, or entitlement keys are active.

## External Systems

- AI providers are optional and fall back to cached/offline responses.
- Notifications and reminder reconciliation are idempotent.
- Widget and Live Activity actions use the same URL/action pipeline.
- Native widget source-of-truth lives in `plugins/focus-widget/native/`.
- The widget snapshot keeps `isPremium: false` only as a legacy native-schema
  compatibility field; it has no product or billing meaning.

## Change Map

| Change | Source of truth |
|---|---|
| Dive lifecycle | `src/stores/diveSessionStore.ts` |
| Zone/depth rules | `src/features/ocean/zones.ts` |
| Discovery rules | `src/features/ocean/discoveryEngine.ts` |
| Themes and UI tokens | `src/design-system/` |
| App tabs | `app/(tabs)/_layout.tsx`, `OceanTabBar.tsx` |
| AI providers | `src/data/gateways/aiProviderFactory.ts` |
| Notifications | `src/features/notifications/`, `src/core/notifications/` |
| Widget actions | `src/features/widget/` |
| Native widget templates | `plugins/focus-widget/native/` |
| Translations | `src/core/i18n/translations/` |
