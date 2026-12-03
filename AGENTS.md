# GuitarGuider Workspace Rules

## Auto Build, Verify, Commit & Push Workflow
1. After making any code or data changes in this repository, always run `npm.cmd run build` (using `npm.cmd` / `npx.cmd` in Windows PowerShell) and verify UI/audio behavior in `/browser` first.
2. Once build and verification pass without errors, **automatically stage, commit, and push changes to `origin main`** (`git push origin main`) without waiting for an extra prompt.
3. **NEVER** stage, commit, or push `.music source/`, `.chords source/`, or `.draft/`. Always stage changed source/config files explicitly and inspect `git status -s` / `git diff --cached --name-only` before committing.

## Adding or Standardizing Songs (`.agents/skills/add-guitarguider-song`)
Whenever adding or auditing songs in `src/data/songs.ts` and `src/data/chords.ts`, activate `.agents/skills/add-guitarguider-song/SKILL.md` and enforce:
1. Work on **1 song per turn** (max 2 short songs); read every UG screenshot and listen to the `.mp3` directly via `read_file` — never invoke `ffprobe`/`ffmpeg` or scan disk for external media tools.
2. Insert leading `N.C.` measures for spoken/beatless intros (`0:00` until groove entry), match `timeSignature` (`6/8` in eighth-note beats; `4/4` & `3/4` in quarter-note beats), verify `bpm`/`capo`/`originalKey`/`shapeKey` across Intro→Verse 1, Chorus 1, and Bridge/Outro in `.mp3`, include actual MP3 repeats/extended outros in `sections`/`fullSongOrder`, and tune `SongSection.intensity` for dynamic contrasts.
3. Register any new chord (`frets`, `fingers`, optional `barre`, `pitchClasses`, `rootPc`) in both `CHORDS` and `CHORD_ORDER` in `src/data/chords.ts`, matching `chordsUsed` 100%, and bump `build<N>` in `src/components/layout/Navbar.tsx`.
4. Validate via `node .agents/skills/add-guitarguider-song/scripts/validate-songs.cjs` (never run interactive `npx tsx` without `--yes`), then run `npm.cmd run build` and `/browser` verification (unless skipped by user) before committing and pushing.
