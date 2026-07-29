# Background Dive Notifications

Deep Ocean keeps an active timed dive accurate while the app is backgrounded by
deriving elapsed time from wall-clock timestamps instead of relying on JS timer
ticks. When the app returns to the foreground, the dive session catches up,
rolls missed minute-boundary discoveries, and auto-surfaces if the target was
reached.

## Current Behavior

- Timed dives schedule a completion notification at the target finish time.
- Android also shows an ongoing silent "Active dive" notification while a dive
  is running.
- Pause, cancel, and manual surface cancel the scheduled completion and dismiss
  the Android ongoing notification.
- Auto-complete near the foreground target moment triggers the completion sound
  immediately; if the user returns much later, the already-delivered background
  notification is treated as the completion alert.

## Completion Sound

The app currently ships `assets/audio/completion.wav` as the default completion
sound for both the in-app completion cue and scheduled notifications. Audio
playback remains foreground-only on iOS; the app intentionally does not declare
the `audio` background mode.

To replace the cue later:

- Add the file under `assets/audio/`.
- Add the same path to the `expo-notifications` config plugin in `app.json`.
- Set `expo.extra.diveNotifications.completionSound` to the file name.
- Update the static completion cue import in `useDiveAudio`.
- Run `yarn check:audio-assets`.

`EXPO_PUBLIC_DIVE_COMPLETE_SOUND` may select another notification sound at
runtime, but that file must already be bundled by `app.json`; environment
configuration alone cannot add a native sound asset. For example, using
`dive_complete.wav` requires bundling that file first and then setting the
environment variable to `dive_complete.wav`.

On Android 8+, the sound is attached to a dedicated notification channel whose
id includes the sound name. If the sound changes during development, reinstall
the app or clear app notification channels to avoid stale Android channel
settings.

## iPhone Live Activity

The generated iOS project includes an ActivityKit bridge and Live Activity
widget. It reads the same session entity and pause-adjusted start time as the
in-app engine. Start/update is upserted by session id, so foreground recovery
does not create duplicate activities. The primary Live Activity tap action uses
the same `deepocean-widget://widget` command contract as Home Screen widgets.
