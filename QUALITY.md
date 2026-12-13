# Quality bar — nothing below this is ever published

The owner wants EVERY video high quality. A video that fails this bar is never posted Public.
Reference sheets of the bar: `quality/reference_doorbell.jpg` (best), `quality/reference_kitchen-text.jpg`.

## A. Script gate (before any voice/render)
Score each 1-10; all must be >= 8 or rewrite:
1. Hook: first line is a precise time + an impossible/creepy fact that makes you NEED the next line ("my doorbell camera caught me ringing my own doorbell").
2. Escalation: every line raises stakes; no filler, no explaining what we see.
3. Twist: the last story line reframes everything; ideally makes people replay.
4. Clarity: a 12-year-old understands it on one listen. 100-140 words.
5. Visual: every line can be SHOWN with sets/props/characters the engine can build (camera footage, phones, rooms, streets, people).
Write the scores and one-line reasons into LOG.md under the IN PROGRESS line.

## B. Picture gate (contact sheet of 2 stills per shot BEFORE the full render)
Every still must pass ALL of these, or fix and re-render the stills:
- The subject is obvious in under 1 second; faces/eyes/phone text are fully in frame and readable.
- No camera inside walls/furniture, no giant cut-off blobs in the foreground, nobody cut in half by the frame edge unless it is a deliberate close-up.
- Nothing floating or clipping (feet on floors, phones in hands or on surfaces, cards not inside furniture).
- Lighting readable: night is blue but faces are visible; no all-black or blown-out frames.
- Text on screens/UI is sharp, large (>= 40 px at 1080 wide) and never overlaps captions.
- Characters show the right emotion for the line; other people are around where the story allows.
- It looks as good as the reference sheets.

## C. Independent review (mandatory)
Spawn a fresh agent (Agent tool) that has NOT seen your work. Give it: QUALITY.md, the reference sheets, your script, and your contact sheet.
Ask for a score out of 10 for hook, story, visuals, readability, polish, and a numbered fix list. Publish only if every score is >= 8.
Fix what it lists and re-review (max 3 rounds).

## D. Final file gate
finish.sh: no freezes >= 0.4 s, no black frames, ~-14 to -15 LUFS, < 90 MB. Extract 12 frames from the final MP4 and look at them.

## If it still fails after 3 review rounds
Do NOT publish. Save it as a Metricool draft (not public) and write `NEEDS REVIEW <date> <slug>` in LOG.md with the reviewer's scores
and fix list. The next run should start a NEW idea (do not retry the same failing video forever).
