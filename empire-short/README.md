# One Empire. Five Conflicts. (Universal Chronicle short)

Vertical 1080x1920 cartoon short in the "2D characters in a colourful 3D world" style (three.js inside Remotion),
built with the `cartoon-3d-short` skill.

- `src/videos/empire/`: story.ts (timeline, cameras, text cues), world.ts (map dioramas, props, posing), geo.ts
  (Natural Earth maps), cast.ts (characters), Empire.tsx (composition, post chain, text and end card); the look modules
  (toon, ink, lensblur, grade, cardshade, shade, lights) come from the skill templates.
- `voice/`: word timings (words.json) made from measured speech spans + the script (words.py).
- `audio/score.py`: synthesized score + SFX + mix (`python3 audio/score.py`, needs numpy + scipy) -> public/empire/mix.wav.
- Render: `npm i`, then `node scripts/render.mjs out/video.mp4 all 1 1` (software WebGL, ~1-3 s/frame), mux with
  `ffmpeg -i out/video.mp4 -i public/empire/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k final.mp4`.
- Stills: `node scripts/stills.mjs out/x_ 100,400 0.5`.
