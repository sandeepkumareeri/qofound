# Short 01 — "Your first ₹5 lakh" (30s, 9:16)

Production kit: paste each prompt into your image / video / voice tool, then assemble in CapCut.

## 1. Voiceover (one take, ~80 words, ~30 seconds)

Voice: warm, fast-talking Indian-English narrator (male or female), curious — not salesy.

```
Why is the first five lakh the hardest money a founder will ever raise?
Investors write one-crore cheques… but only after you have traction.
But traction needs money. So most founders get stuck right here.
What if the first believers weren't VCs… but ten people who believe in you?
On Qofound, founders open a Circle of 10. Believers request a seat. The founder picks their circle.
Believe first. Own first. Qofound.
```

## 2. Style line (append to EVERY image prompt so scenes match)

```
Style: 2D cartoon explainer, simple round-head characters with thin black stick limbs and minimal facial features, placed in a detailed, softly lit semi-3D background, clean vector look, warm paper and deep forest-green palette with gold accents (#0E3B2C, #FAF8F3, #B8862F), vertical 9:16 composition, no text, no logos.
```

## 3. Character sheet (generate first; reuse as reference for every scene)

```
Character sheet of "Ravi", a young Indian startup founder: round white head, short black hair, small dot eyes, thin black stick body, wearing a forest-green hoodie and holding a laptop. Front view, side view and three expressions (curious, frustrated, happy) on a plain off-white background. [STYLE LINE]
```

## 4. Scenes (image prompt → motion prompt)

| # | Time | Image prompt | Motion prompt (image-to-video, 3–6s) |
|---|---|---|---|
| 1 | 0–3s | Close-up of Ravi at a small desk staring at his laptop at night, a large glowing rupee symbol with a question mark floating above his head. [STYLE LINE] | Slow push-in on Ravi's face; the ₹? symbol bobs gently; Ravi blinks and tilts his head. |
| 2 | 3–8s | A sleek glass venture-capital office. A suited investor character holds a giant oversized cheque reading ₹1 CRORE and a big rubber stamp; Ravi stands small in front of the desk. [STYLE LINE] | The investor raises the stamp and slams it down on a paper; Ravi flinches; camera does a quick small shake. |
| 3 | 8–13s | Ravi running inside a giant hamster wheel shaped like a circular arrow loop, two signs on the loop: "money" and "traction" drawn as icons (coin and rising chart). [STYLE LINE] | The wheel spins faster and faster; Ravi runs in place, sweating; camera slowly pulls out. |
| 4 | 13–19s | Ravi standing in the centre of a warm circle, ten friendly diverse believer characters (a teacher, an engineer, an auntie in a saree, a student, a shopkeeper and others) appear around him in a ring, each next to a glowing seat. [STYLE LINE] | Believers pop in one by one around Ravi; each seat lights up gold as they arrive; Ravi smiles. |
| 5 | 19–25s | Over-the-shoulder view of Ravi holding a phone showing a clean app screen with a profile card and a row of ten circle dots, several filled in forest green. [STYLE LINE] | The dots on the phone fill in one after another; slight parallax on the background. |
| 6 | 25–30s | Simple end card: deep forest-green background with a soft paper texture and a small gold seed sprouting in the centre. [STYLE LINE] | The seed sprouts and grows a small leaf; gentle glow. (Add text in CapCut.) |

## 5. Captions (CapCut, big bold word-by-word, white with dark outline)

| Time | Caption |
|---|---|
| 0–3s | ₹5 LAKH? |
| 3–8s | TRACTION FIRST |
| 8–13s | STUCK |
| 13–19s | 10 BELIEVERS |
| 19–25s | CIRCLE OF 10 |
| 25–30s | BELIEVE FIRST. OWN FIRST. |

End card text (add in CapCut over scene 6):
- **Qofound** (logo)
- **Believe First. Own First.** (gold)
- qofound.teacherdox.com
- Small print: *Non-binding. Not an offer of securities. Qofound does not collect money.*

Also turn on CapCut auto-captions for the full voiceover (top or bottom, small) for sound-off viewers.

## 6. Assembly (CapCut)

1. New project, 9:16, 30s.
2. Drop clips 1–6 in order; trim each to the voiceover lines.
3. Add the voiceover track; nudge clip cuts to land on each sentence.
4. Add big captions (section 5) and auto-captions.
5. Music: light curious plucks, low volume (−18 dB under voice), rising in scene 4–6.
6. Sound effects: "pop" for the ₹? (1), stamp thud (2), whoosh loop (3), soft chimes per believer (4), gentle swell (6).
7. Export 1080×1920, 30fps.

## 7. Post copy (LinkedIn)

> VCs write ₹1 crore cheques — after traction.
> But traction costs ₹5 lakh. And almost nobody writes that cheque.
>
> So we built Qofound: founders open a Circle of 10, believers request a seat, the founder picks their circle.
>
> Believe First. Own First. → qofound.teacherdox.com
>
> Tell me your #First5Lakhs story 👇

## 8. Free version (rendered in code) — final

**Final file:** `video/out/qofound-short-01.mp4`: 1080×1920, 30fps, 34.2s, with voiceover, music, sound effects, captions and subtitles. Ready to post.

All free, nothing licensed:
- **Voice:** `edge-tts` (free, open source), using Microsoft's en-IN-PrabhatNeural voice at +8% speed.
- **Music and sound effects:** composed in code by `video/audio/build_audio.py`. It's an original A minor → C major pluck theme that gets brighter at "What if the first believers…", with pops, a stamp thud, loop whooshes, 10 rising chimes and seat-fill pops. The music ducks under the voice, and the mix is about −14 dB loudness.
- Scene lengths follow the voice clips (`BEATS` in `video/src/Short01.tsx`).

To rebuild after changing a line:
1. Regenerate that clip:
   `edge-tts --voice en-IN-PrabhatNeural --rate=+8% --text "…" --write-media video/audio/voN.mp3`
2. Decode it to wav: `npx remotion ffmpeg -i audio/voN.mp3 -ac 1 -ar 48000 audio/voN.wav`
3. Update `speak`/`dur`/`from` in `BEATS` and the frame numbers in `build_audio.py`.
4. Run `python audio/build_audio.py && npm run render` in `video/`.

| Start | Scene | Line |
|---|---|---|
| 0:00.2 | ₹5 LAKH? | Why is the first five lakh the hardest money a founder will ever raise? |
| 0:04.7 | TRACTION FIRST | Investors write one-crore cheques… but only after you have traction. |
| 0:09.6 | STUCK | But traction needs money. So most founders get stuck right here. |
| 0:14.8 | 10 BELIEVERS | What if the first believers weren't VCs… but ten people who believe in you? |
| 0:20.7 | CIRCLE OF 10 | On Qofound, founders open a Circle of 10. Believers request a seat. The founder picks their circle. |
| 0:28.9 | End card | Believe first. Own first. Qofound. |

To use your own voice instead: mute the track in CapCut, record over it at these times, and add music from CapCut's free library.
