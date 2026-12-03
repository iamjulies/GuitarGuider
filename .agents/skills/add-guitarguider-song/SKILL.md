---
name: add-guitarguider-song
description: >-
  Standard operating procedure for adding or standardizing songs in GuitarGuider
  (`src/data/songs.ts`, `src/data/chords.ts`, `src/components/layout/Navbar.tsx`).
  Use whenever the user provides Ultimate Guitar tab screenshots and/or an .mp3
  file to add, sync, or audit a song track.
---

# Adding or Standardizing a Song in GuitarGuider

Follow this 6-step workflow to guarantee 99.99% timing, harmony, dynamics, and UI accuracy.

## 1. Compact Scope & Direct Media Inspection
- Handle **1 song per turn** (or at most **2 short songs**) so context stays sharp and un-compacted.
- Call `read_file` on **every** Ultimate Guitar (UG) tab screenshot supplied (capturing Tuning, Capo, Key, CHORDS diagrams, `STRUMMING PATTERN` box, and every lyric/chord section).
- Listen **directly** to the supplied `.mp3` file using `read_file`.
- **Never** run `ffprobe`, `ffmpeg`, `msedge`, or scan the hard drive for external media binaries. To read exact MP3 duration in Windows PowerShell when verifying total track length, query Shell metadata directly or use Python/Node:
  ```powershell
  $s = New-Object -ComObject Shell.Application; $f = $s.Namespace("D:\.duwchao\Modding\GuitarGuider\.music source"); $raw = $f.ParseName("<file.mp3>").ExtendedProperty("System.Media.Duration"); [math]::Round($raw / 10000000, 2)
  ```

## 2. Beat-Lock & Arrangement Trap Checks
- **Beatless / Spoken Intro (`0:00`)**: If the track starts with speech, ambient noise, birds/chimes, or a beatless synth swell before guitar/drums enter, you **MUST** model that gap as an explicit leading `N.C.` measure with exact beat count (never anchor beat `0` straight onto the first sung vocal).
- **Exact Meter & BPM**:
  - Match `timeSignature` (`'4/4'`, `'3/4'`, or `'6/8'`). In `'6/8'`, `measure.beats` counts **eighth notes** (`3` = half bar, `6` = 1 bar, `12` = 2 bars) and `bpm` is dotted-quarter BPM (`unitSec = 60 / (bpm * 3)`). In `'4/4'` / `'3/4'`, `measure.beats` counts **quarter notes** (`unitSec = 60 / bpm`).
  - Cross-check calculated timestamps against **3 landmarks** heard in the `.mp3`: **Intro → Verse 1**, **Chorus 1**, and **Bridge / Outro**, plus total track duration.
  - Double-check `capo`, `originalKey` (studio pitch), and `shapeKey` (fingered capo shapes).
- **Full MP3 Structure & Dynamics**:
  - UG tabs often abbreviate repeats or cut off before extended Choir/Instrumental outros. Split every real section (`intro`, `verse-1..3`, `pre-chorus*`, `chorus-1..3`, `post-chorus`, `bridge`, `interlude`, `outro`) and list exact repeat order in `fullSongOrder` matching the `.mp3`.
  - Prefix every `lyricCue` with `m:ss` aligned within `< 1.5s` of `cumBeats * unitSec`.
  - Set `intensity?: number` explicitly on `SongSection` whenever contrast defies the default (`intro`/`interlude` `0.72`, `verse*` `0.82`, `pre-chorus*` `0.92`, `chorus*`/`post-chorus` `1.08`, `chorus-3` `1.14`, `bridge` `1.04`, `outro` `0.70 -> 0.52`), e.g. quiet acoustic intros/finales or full-distortion rock outros (`Happier Than Ever`), palm-muted verses vs open rock choruses (`F2F`), or stripped-back bridges (`honeybee`).

## 3. Chords Dictionary (`src/data/chords.ts`)
- Inspect every chord diagram in the UG screenshots.
- For any chord missing from `CHORDS` in [src/data/chords.ts](../../../../src/data/chords.ts):
  - Add its full `ChordDefinition` (`id`, `name`, `fullName`, `difficulty`, `frets`, `fingers`, optional `barre`, `pitchClasses`, `rootPc`, `vibeTag`, `tip`).
  - Append its `id` to `CHORD_ORDER`.
  - Ensure `song.chordsUsed` matches every sounded chord in the song 100% (`N.C.` is excluded from `chordsUsed`).

## 4. Bump Build Version
- Increment the `build<N>` badge in [src/components/layout/Navbar.tsx](../../../../src/components/layout/Navbar.tsx).

## 5. Validate, Build & Verify
- Run the local validator (uses `node` + bundled `esbuild`; **never** invoke bare `npx tsx` without `--yes` which hangs at `[y/N]`):
  ```powershell
  node .agents/skills/add-guitarguider-song/scripts/validate-songs.cjs --song=<song-id> --mp3-sec=<duration>
  ```
  Confirm zero errors and `maxCueDrift < 1.50s`.
- Run `npm.cmd run build` and verify zero TypeScript/Vite errors.
- **Browser Check Rule**: When editing **only song/chord data** (`src/data/songs.ts`, `src/data/chords.ts`, `src/components/layout/Navbar.tsx`) with **no UI/3D/Audio code changes**, **skip `/browser`** and proceed directly to git commit/push once `validate-songs.cjs` + `npm.cmd run build` pass. Run `/browser` verification (serving `dist/` via `npx.cmd vite preview --port 4175 --strictPort --base=/GuitarGuider/`) **only** when UI, 3D, or Audio code changed or when the user explicitly requests `/browser`.

## 6. Explicit Git Stage, Commit & Push
- **NEVER** stage `.music source/`, `.chords source/`, or `.draft/`.
- Explicitly stage only modified source files, verify `git status -s` and `git diff --cached --name-only`, commit, and push to `origin main`.
