# Orthopaedic video series — @imran.a.arain

Vertical 1080x1920 Instagram reels, 3D cartoon style, 60–120 s, English + Roman Urdu voice.
Episode 1 is done: "Orthopaedic Surgeons, the Real Heroes of War" (`src/videos/ortho/`, composition `OrthoReel`).

## Workflow per episode
1. **Topic and script.** Either Dr Imran sends the script, or Claude drafts one (hook → story → twist → lesson → CTA) for approval.
   Every fact gets a source at the top of `<ep>/SCRIPT.md`.
2. **Voice.** ElevenLabs MP3 → `<ep>/voice/` → silencedetect + `align.py` for phrase timings.
3. **Build.** Copy `src/videos/ortho/` to `src/videos/<ep>/` and reuse everything:
   - `toon.ts` / `cast.ts`: surgeon, nurse, assistant, patients, mother, son, soldiers, historical figures.
   - `sets.ts`: OT, ward, X-ray, home, tent, trench, window; props leg, cast, splint, fixator, stretcher, bed.
   - Only `story.ts` (shots, cameras, text cues), new sets/props and the end card change.
4. **Preview.** Low-res still sheets of every shot before the full render.
5. **Sound.** Copy `ortho/audio/score.py` and edit its cue table; mix to −16 LUFS, peak −1 dBFS.
6. **Render, split (option 2).** About 3.6 s per frame on one machine, so split across 3–4 cloud sessions:
   `bash scripts/part.sh <Comp> <from-to> out/<ep>/part<N>.mp4` in each,
   then `bash scripts/join.sh out/<ep>/final.mp4 public/<ep>/mix.wav out/<ep>/part*.mp4`.
7. **QA and delivery.** Black, frozen and loudness checks, then the final mp4 + copiable Instagram SEO.

## End card (fixed for every episode)
Picture, "Dr Imran Ali Arain", "@imran.a.arain", "Follow @imran.a.arain" button. No other branding.

## Topic backlog
- **Andry's crooked tree (1741).** Nicolas Andry coined "orthopaedia" (straight + child); a bent sapling tied to a stake became the specialty's symbol.
- **Röntgen's X-ray (1895).** The first X-ray image, his wife's hand with her ring; within months it was used to find bullets and fractures.
- **Lister and the compound fracture (1865).** Carbolic acid on James Greenlees' open leg fracture: the boy kept his leg.
- **Küntscher's nail (1939–40).** A metal rod inside the femur; soldiers walking in weeks instead of months in traction.
- **Ilizarov (Kurgan, USSR).** Rings and wires that grow bone; he healed the Italian climber Carlo Mauri's leg.
- **Charnley's hip (1962).** Low-friction hip replacement at Wrightington, one of the most successful operations ever.
- **Ponseti and clubfoot.** Gentle weekly casts instead of big surgery; very relevant to Pakistan.
- **How a fracture heals.** Haematoma → soft callus → hard callus → remodelling (Wolff's law).
- **Why a cast itches / when to worry.** Compartment syndrome warning signs (pain out of proportion).
- **ACL tear.** The "pop" on the football or cricket field, and why some need surgery.
- **Osteoporosis.** The silent thief; the hip fracture after a small fall in an elderly mother.
- **2005 Kashmir earthquake.** Thousands of crush and limb injuries; how orthopaedic teams responded.
- **Bone-setters vs orthopaedic surgeons.** Traditional "pehlwan" bone-setting complications seen in Pakistan.
