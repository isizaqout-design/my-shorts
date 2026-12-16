# Automated cartoon Shorts — run book

**Read QUALITY.md first. Run its gates (script, stills, independent review, final file) and fix what they find — but every run ends with the video published Public (after 3 review rounds, publish the best version anyway; the owner never wants a run wasted).**

Every scheduled run makes ONE new short from scratch and uploads it Public to the owner's YouTube channel.
Work alone: never ask the owner anything. If a step truly cannot be done, write why in LOG.md, push, and stop.

## 0. Setup (fresh cloud workspace)
```bash
git clone --depth 1 https://github.com/isizaqout-design/my-shorts ~/my-shorts   # (attach with add_repo, access "push")
cd ~/my-shorts/engine && npm i three@0.160.0 playwright-core && cp node_modules/three/build/three.module.js web/
pip install -q kokoro-onnx soundfile scipy
mkdir -p ~/tts/voices && cd ~/tts && B=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
curl -sSL -o model.onnx $B/onnx/model.onnx && curl -sSL -o voices/am_michael.bin $B/voices/am_michael.bin
python3 ~/my-shorts/engine/audio/mkvoices.py   # run inside ~/tts: builds voices.npz
```
Browser: `/usr/bin/google-chrome` (SwiftShader WebGL). ~1.3–1.6 s per 1080x1920 frame on 2 cores.

## 1. Learn from the channel (Windsor.ai connector, `youtube`)
get_fields then get_data for the last 30 days per video: views, average view percentage/duration, likes, subscribers gained.
Write 2-4 lines of findings at the top of LOG.md (what hooks/premises hold viewers). Bias the next idea toward winners.

## 2. Pick the idea (never repeat a premise already in LOG.md)
Owner's rules (all required):
- Made-up FIRST-PERSON suspense story, everyday relatable premise ("I", phone, home, school, work, car, elevator, neighbours…).
- First line = a precise-time hook: "At exactly 2:13 AM, …" — hooky, never a title-style opener.
- ~28-35 s of voice (~95-120 words) — see QUALITY.md 0d retention rules. Tight, mysterious, a twist on the last story line.
- Ends with a subscribe line tied to the story ("Subscribe, so next time you're the one who gets the warning.").
- No religion or religious symbols. No stories involving the narrator's mom. Doesn't need to be kid-friendly, but nothing graphic.
- Lived-in places WITH people around (neighbours, coworkers, strangers), expressive characters, action acted out in the scene.
- No series badge, no translated text, no claims of being a big/viral channel.
Claim the idea: append `IN PROGRESS <date> <slug> <title>` to LOG.md, commit, push (avoids two runs doing the same story).

## 3. Voice (Voice 2 only = Kokoro `am_michael`, speed 1.12)
Write `stories/<slug>/script.txt`, one spoken line per line, numbers as words, "AM" not "a.m.". A line `~0.5` inserts a 0.5 s dramatic pause (use one before the scariest line).
`python3 engine/audio/voiceover.py stories/<slug>/script.txt <work> am_michael 1.12` → voice.wav + phrases.json (exact phrase times).
Copy phrases.json into `engine/web/stories/<slug>/phrases.js` as `export default {...};`.

## 4. Story file (`engine/web/stories/<slug>/story.js`)
Start from `engine/web/stories/doorbell/story.js` (best reference: night-vision camera footage look via `camfx: {ir, fish, zoom, cx, cy}`, camera UI overlay, hooded figure with `hood`, `faceShadow`, `eyeGlow`, lying-down card with `rx`) or `kitchen-text/story.js`. Exports TOTAL, build(E), frame(E,f) → {cam, light, dof, grade, flash, shot}, place(E,f,st).
- Sets from `props.js` (room, window_, door, bed, blanket, nightstand, lamp, clock, phone, glass, mug, plant, shelf, posterOn, rug, counter, upperCabs, fridge, table, chair, ceilingLamp, rbox) + painted textures in `paint.js`. Add new props there in the same style when needed.
- People from `people.js`: person({outfit, pose, expr, held, …}); outfits pajamas/robe/hoodie/worker (add more); poses phone/phoneHigh/phoneOut/throat/blanket/shrug/mouth/glass/mugHold/point/cheeks; expressions neutral stern grin laugh whistle nervous shock relief relief_open dazed pained smile smile_closed lick. Every person blinks (blinkAt). Seated people: `mode: "sit", seat: SEAT.chair` (or couch/bed/bench or the seat-top height) — never a hand-guessed y.
- One shot per phrase or two; vary sizes; every hold creeps; reactions land 0-3 frames before their word; a 6-frame white flash on time jumps; kicks on impacts.
- Framing: card people are 1.75-1.8 m tall with big heads — keep cameras 1.5-2.2 m from a person (never closer than 1.3 m). The vertical frame is narrow (half-width ≈ 0.28 × distance at fov 40).
- Phone screen inserts: camera along the screen normal ~0.3 m away; draw UI on the 720x1546 screen canvas (540-unit design width, text ≥ 40 px).
- Captions ALWAYS on (captionsAt/drawCaption), and the white subscribe pill bar (subscribeBar) on the subscribe line: thumbs-up, red SUBSCRIBE! clicked to grey SUBSCRIBED, bell.
- Look check before the full render: `node engine/render.mjs <slug> /tmp/stills "f1,f2,…"` then `python3 engine/sheet.py /tmp/stills /tmp/sheet.jpg 6` and LOOK at it; fix framing/blocking until every shot reads.

## 5. Sound
Copy `stories/kitchen-text/audio.py`, rewrite its cue table for the new story (synth kit: engine/audio/synth.py).
`python3 engine/audio/mix.py voice.wav music.wav sfx.wav mix.wav` — must print music -6.0 dB vs voice and sfx ≤ -6 dB.

## 6. Render + finish
`node engine/render.mjs <slug> <frames> "0-<TOTAL-1>"` (RESUME=1 to continue). Keep it in the foreground in ≤9-minute chunks if needed
(e.g. "0-399", "400-799", …) so nothing is killed. Then `bash engine/finish.sh <frames> mix.wav <slug>.mp4` — check no freezes ≥0.4 s, no black frames, ≈ -14 LUFS.

## 7. Upload (Public, right away)
1. Host the file on the single `upload` branch, replacing whatever is there (branch deletes are blocked; force-push works):
   in a scratch clone: `git checkout --orphan tmp && git rm -rq --cached . && mkdir -p videos && cp <mp4> videos/<slug>.mp4 && git add videos && git commit -m <slug> && git push -f origin tmp:upload`.
   URL: `https://raw.githubusercontent.com/isizaqout-design/my-shorts/upload/videos/<slug>.mp4` (must be < 100 MB).
**METRICOOL IS OFF (owner, 2026-12-16): never call any Metricool tool for anything (no uploads, drafts, analytics) until the owner writes in LOG.md
that he reconnected it. Uploads = Windsor only. If Windsor refuses (free plan 1/day used, error, YouTube needs reconnecting) use step 3b-paid
(`pending` branch + PENDING entry with the raw GitHub download link) — never step 3b.**
0. Check the Windsor plan first: `get_current_user` on the Windsor connector. If `is_paid` is true, the owner's rule is: DO NOT USE METRICOOL AT ALL
   (no uploads, no drafts) — Windsor only. If is_paid is false/unknown, Metricool may still be used as the fallback below.
2. Upload with **Windsor** FIRST (owner is paying for Windsor Basic: up to 100 YouTube uploads/day):
   Windsor `execute_action` connector `youtube`, account from get_connectors (194709), action `upload_video`:
   video_url = the raw `upload` branch URL, title, description, made_for_kids false, privacy_status "public", category_id "24",
   tags ["shorts","viral","fyp","foryou","foryoupage","trending","viral video","youtube shorts","trending shorts","viral shorts"].
   If Windsor refuses (plan/daily limit or error), fall back to **Metricool** `createScheduledPost` blogId 8837559, date = now + 5 min
   (timezone Indian/Mayotte), info: `{"autoPublish": true, "draft": false, "descendants": [], "firstCommentText": "", "hasNotReadNotes": false,
     "shortener": false, "mediaAltText": [], "media": ["<raw URL>"], "providers": [{"network": "youtube"}],
     "publicationDate": {"dateTime": "<local time>", "timezone": "Indian/Mayotte"}, "text": "<description>",
     "youtubeData": {"title": "<title>", "type": "short", "privacy": "public", "category": "FILM_ANIMATION", "madeForKids": false, "tags": [same tags]}}`
   and poll `getScheduledPosts` until published. If both refuse, go to step 3b.
   Description = 1-2 hook sentences + a subscribe line + the pinned-comment text ("📌 …" a question to viewers) + #shorts #viral #fyp #foryou #trending.
   Title = the hook title (≤ 60 chars, curiosity, no lies) + " #shorts #viral" at the end (exactly these two hashtags in the title, the rest stay in the description). HARD LIMIT: the full title including " #shorts #viral" must be at most 100 characters (YouTube's maximum) — count it with len() before uploading and shorten the hook if needed. The MP4 must be < 90 MB: if finish.sh says TOO BIG, re-run it with the CRF it suggests.
3. Leave the upload branch as is (the next run overwrites it).
3b-paid. IF WINDSOR IS PAID BUT REFUSES (rare: error, outage, YouTube token expired): do NOT use Metricool. Push the MP4 to the single branch `pending`
   (keep at most the 5 newest pending videos; one fresh orphan commit; `git push --force-with-lease origin tmp:pending`) and write a PENDING entry in
   LOG.md with the download link `https://raw.githubusercontent.com/isizaqout-design/my-shorts/pending/videos/<slug>.mp4`, the Windsor error,
   title, description, tags and caption. If the error says YouTube must be reconnected, say so in the push notification.
3b. IF BOTH UPLOADERS REFUSE (plan/daily limit) — never stop making videos, the owner uploads these himself:
   - Create a Metricool DRAFT with everything filled in (same createScheduledPost call, using the `upload` branch raw URL as media, with "draft": true,
     "autoPublish": false). Metricool copies the file to its own storage: the response's `media` holds a static.metricool.com/... .mp4 link.
     That link is the download link — nothing extra is kept on GitHub (the `upload` branch is overwritten by the next run, so the repo never grows).
   - Only if the draft also fails: push the MP4 to the single branch `pending`, keeping at most the 5 newest pending videos (fetch it, add yours,
     drop the oldest, commit as one fresh orphan commit, `git push --force-with-lease origin tmp:pending`; retry once on a race).
   - In LOG.md write `PENDING <date> <slug>` with: the download link, the title, the full description, the tags (comma-separated) and the
     TikTok/Instagram caption — ready to copy-paste. Push main, then send the push notification "New video ready to upload manually: <title>".
4. LOG.md: replace the IN PROGRESS line with `DONE <date> <slug> "<title>" https://youtu.be/<id>` plus the TikTok/Instagram caption (one line + the same hashtags). Commit + push to main.
5. PushNotification / final message: the title and link.
