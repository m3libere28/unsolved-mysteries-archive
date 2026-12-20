# Site soundtrack

The active soundtrack is now the owner-supplied `Unsolved Mysteries - Original Theme.mp3`, copied without conversion from Downloads to `assets/audio/original-theme-user.mp3`. Duration:113.737125 seconds. The original Downloads file remains untouched. `audio-config.json` points to this new filename so it cannot reuse a cached copy of the previous soundtrack. This supersedes the earlier67-second recording-derived track.

One native HTML audio element loops at18% default volume, attempts playback on arrival, and respects saved mute/volume preferences. Browser rejection falls back to one natural archive-entry interaction or Enable sound. Mute pauses; Stop resets to zero. No Suno embed/card or synthesized hum is used. No system volume changes.

Actual Chromium verification loaded the new filename, decoded its duration, advanced playback time, muted successfully and stopped/reset to zero. This is functional verification, not an independent rights or listening assessment. Publication use follows the owner's supplied-asset authorization.
