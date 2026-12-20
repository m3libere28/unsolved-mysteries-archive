# Site soundtrack

The owner supplied `2026-12-20 14-18-35.mkv` and explicitly instructed us to use its audio as the site soundtrack. Its sampled video frames were black; the audio was extracted locally into `assets/audio/site-atmosphere.mp3` (MP3, 160 kb/s, approximately 67.43 seconds). The original Desktop recording remains untouched. This project does not independently establish ownership or a third-party music license; publication use relies on the owner's authorization and should retain an appropriate rights record.

The site uses one native HTML audio element, looping at a default volume of 18%. It attempts audible playback on arrival. Browsers can reject that attempt: one natural Enter the archive/folder click or Enable sound starts it without a separate player. Mute and Stop are immediate; Stop resets to the beginning. An explicit mute and volume are saved locally. Background tabs pause. No system volume changes, provider embeds, synthetic hum, or Suno card remain.

Verified in Chromium desktop and phone layouts: audio decodes (duration 67.434667), playback time advances after entering, mute pauses, resume plays, volume changes, Stop resets to zero, and mute persists on reload. These are functional playback checks; they do not represent a human listening or music-rights assessment.

`audio-config.json` supplies the filename, title and starting volume. Replace that asset/config when the owner supplies a different authorized track. Do not fetch a provider's restricted media or restore the rejected Suno player.
