# Store Readiness and Free Access

Deep Ocean ships as a free app. There are no subscriptions, in-app purchases,
trials, promo codes, purchase restoration flows, or paid feature entitlements.

## Product Access

Every user can use:

- The complete dive timer and session history.
- All themes, collection stories, insights, rituals, and personalization.
- Widgets, Live Activities, reminders, and the offline AI companion.
- Live AI providers when the app has a configured public provider key.

The gold `premium` color token is a visual accent for rewards and highlights. It
does not represent an account tier or a paid entitlement.

## Implementation Rules

- Do not add payment SDKs, product identifiers, purchase buttons, or feature
  gates without an explicit product decision.
- Missing AI provider keys must continue to use offline/cached behavior.
- The widget snapshot retains `isPremium: false` only for compatibility with
  the current native snapshot schema. It is not an entitlement check.
- App Store and Play Console listings must not declare in-app purchases or
  subscriptions for this build.

## Store QA Checklist

- Run `yarn lint`, `yarn test`, `yarn check:widget-native`, and
  `yarn check:audio-assets`.
- Build production iOS and Android through EAS.
- Verify all themes, collection stories, AI insights, and session history are
  accessible on a clean install.
- Verify notification permission, foreground audio, widget actions, Live
  Activities, and offline AI fallback.
- Confirm there are no payment screens, purchase products, subscriptions, or
  restore-purchase controls in the binaries or store metadata.
- Prepare privacy policy, support URL, screenshots, and localized app metadata.
