# Selected splash montage

Replaces Muse footage with the user-supplied Desktop file Unsolved_Mysteries_30_Second_Montage.mp4. The original remains untouched. Runtime asset: assets/video/selected-montage.mp4, 30 seconds, 960x720, 30fps, silent H.264. Existing separate soundtrack remains active and controlled by mute/unmute.

Mixed framing is handled without stretching: uniform encoded side bars are removed on the 4:3 shots (636 frames); full-width footage is letterboxed with its picture intact (264 frames). All 900 frames retained, with no added re-edit of content or duration. Reproducible preparation: scripts/fit_selected_montage.py.

Native CRT distortion, scene glass mask, loop flag and video-driven RGB room bounce remain active. Desktop 1440 and phone 390 playback checked: no script errors or horizontal overflow. New footage is not labeled AI-generated Muse media. Original prior assets retained for rollback.
