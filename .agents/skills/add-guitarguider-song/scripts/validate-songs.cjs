const path = require('path');
const vm = require('vm');
const esbuild = require('esbuild');

function loadTsModule(entryRelPath) {
  const absPath = path.resolve(process.cwd(), entryRelPath);
  const res = esbuild.buildSync({
    entryPoints: [absPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
  });
  const mod = { exports: {} };
  vm.runInNewContext(res.outputFiles[0].text, { module: mod, exports: mod.exports, require });
  return mod.exports;
}

function getSectionIntensity(section, measureIdx, totalMeasures) {
  if (typeof section.intensity === 'number' && Number.isFinite(section.intensity)) {
    return Math.min(1.3, Math.max(0.3, section.intensity));
  }
  const id = section.id;
  if (id === 'intro' || id === 'interlude') return 0.72;
  if (id.startsWith('pre-chorus')) return 0.92;
  if (id.startsWith('verse')) return 0.82;
  if (id === 'chorus-3') return 1.14;
  if (id.startsWith('chorus') || id === 'post-chorus') return 1.08;
  if (id === 'bridge') return 1.04;
  if (id === 'outro') {
    if (totalMeasures <= 1) return 0.62;
    const fadeWindow = Math.min(4, totalMeasures);
    const fadeStart = Math.max(0, totalMeasures - fadeWindow);
    if (measureIdx < fadeStart) return 0.70;
    const progress = fadeWindow <= 1 ? 1 : (measureIdx - fadeStart) / (fadeWindow - 1);
    return 0.70 - progress * 0.18;
  }
  return 0.88;
}

function formatMmSs(totalSec) {
  const sec = Math.floor(totalSec);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

const args = process.argv.slice(2);
const songArg = args.find((a) => a.startsWith('--song='))?.slice('--song='.length);
const mp3SecArg = Number(args.find((a) => a.startsWith('--mp3-sec='))?.slice('--mp3-sec='.length) || 0);

const { CHORDS, CHORD_ORDER } = loadTsModule('src/data/chords.ts');
const { SONGS } = loadTsModule('src/data/songs.ts');

const chordIds = new Set(Object.keys(CHORDS));
const orderSet = new Set(CHORD_ORDER || []);
const validTicks = {
  '4/4': new Set([4, 8]),
  '3/4': new Set([6]),
  '6/8': new Set([6, 12]),
};

const errors = [];

for (const id of chordIds) {
  if (!orderSet.has(id)) errors.push(`CHORDS['${id}'] is missing from CHORD_ORDER`);
}
for (const id of orderSet) {
  if (!chordIds.has(id)) errors.push(`CHORD_ORDER references unknown chord '${id}'`);
}

let totalMeasures = 0;

for (const s of SONGS) {
  const usedSet = new Set(s.chordsUsed);
  for (const cid of usedSet) {
    if (!chordIds.has(cid)) errors.push(`${s.id}: unknown chordsUsed '${cid}'`);
  }

  const allowedTicks = validTicks[s.timeSignature];
  if (!allowedTicks) {
    errors.push(`${s.id}: unsupported timeSignature '${s.timeSignature}'`);
  } else {
    const patTicks = s.pattern.reduce((sum, b) => sum + b.ticks, 0);
    if (!allowedTicks.has(patTicks)) {
      errors.push(`${s.id}: pattern ticks=${patTicks} invalid for ${s.timeSignature}`);
    }
  }

  const secMap = new Map();
  for (const sec of s.sections) {
    if (secMap.has(sec.id)) errors.push(`${s.id}: duplicate section '${sec.id}'`);
    secMap.set(sec.id, sec);

    if (sec.intensity !== undefined && !(sec.intensity >= 0.3 && sec.intensity <= 1.3)) {
      errors.push(`${s.id}/${sec.id}: out-of-range intensity ${sec.intensity}`);
    }
    if (sec.patternOverride && allowedTicks) {
      const ovTicks = sec.patternOverride.reduce((sum, b) => sum + b.ticks, 0);
      if (!allowedTicks.has(ovTicks)) {
        errors.push(`${s.id}/${sec.id}: patternOverride ticks=${ovTicks} invalid for ${s.timeSignature}`);
      }
    }
    if (!sec.measures.length) errors.push(`${s.id}/${sec.id}: empty measures`);

    for (let i = 0; i < sec.measures.length; i++) {
      totalMeasures++;
      const m = sec.measures[i];
      if (!(m.beats > 0)) errors.push(`${s.id}/${sec.id}[${i}]: beats=${m.beats} <= 0`);
      if (m.chordId !== 'N.C.') {
        if (!chordIds.has(m.chordId)) errors.push(`${s.id}/${sec.id}[${i}]: unknown chord '${m.chordId}'`);
        else if (!usedSet.has(m.chordId)) errors.push(`${s.id}/${sec.id}[${i}]: '${m.chordId}' missing from chordsUsed`);
      }
      const eff = getSectionIntensity(sec, i, sec.measures.length);
      if (!(eff >= 0.5 && eff <= 1.3)) {
        errors.push(`${s.id}/${sec.id}[${i}]: unexpected effective intensity ${eff}`);
      }
    }
  }

  for (const sid of s.fullSongOrder) {
    if (!secMap.has(sid)) errors.push(`${s.id}: missing section '${sid}' listed in fullSongOrder`);
  }
  for (const sid of secMap.keys()) {
    if (!s.fullSongOrder.includes(sid)) errors.push(`${s.id}: orphan section '${sid}' not in fullSongOrder`);
  }
}

if (songArg) {
  const target = SONGS.find((s) => s.id === songArg);
  if (!target) {
    console.error(`Song '${songArg}' not found in src/data/songs.ts`);
    process.exit(1);
  }
  const unitSec = target.timeSignature === '6/8' ? 60 / (target.bpm * 3) : 60 / target.bpm;
  const secById = new Map(target.sections.map((sec) => [sec.id, sec]));
  let cumBeats = 0;
  let maxDrift = 0;

  console.log(`\n--- SONG TIMELINE: ${target.id} (${target.title} · ${target.timeSignature} @ ${target.bpm} BPM) ---`);
  for (const sid of target.fullSongOrder) {
    const sec = secById.get(sid);
    const startSec = cumBeats * unitSec;
    const secBeats = sec.measures.reduce((acc, m) => acc + m.beats, 0);
    for (const m of sec.measures) {
      const mSec = cumBeats * unitSec;
      const match = m.lyricCue && m.lyricCue.match(/^(\d+):(\d{2})/);
      if (match) {
        const cueSec = Number(match[1]) * 60 + Number(match[2]);
        const drift = Math.abs(mSec - cueSec);
        if (drift > maxDrift) maxDrift = drift;
        if (drift >= 1.5) {
          errors.push(`${target.id}/${sid}: cue drift ${drift.toFixed(2)}s on "${m.lyricCue}" (calc ${formatMmSs(mSec)} = ${mSec.toFixed(2)}s)`);
        }
      } else {
        errors.push(`${target.id}/${sid}: missing m:ss timestamp prefix on "${m.lyricCue || ''}"`);
      }
      cumBeats += m.beats;
    }
    const endSec = cumBeats * unitSec;
    const baseInt = getSectionIntensity(sec, 0, sec.measures.length).toFixed(2);
    console.log(`  ${sid.padEnd(14)} ${formatMmSs(startSec)} -> ${formatMmSs(endSec)} (${secBeats} beats, intensity=${baseInt})`);
  }

  const totalSec = cumBeats * unitSec;
  const mp3Info = mp3SecArg > 0 ? ` | MP3=${mp3SecArg.toFixed(2)}s delta=${(mp3SecArg - totalSec).toFixed(2)}s` : '';
  console.log(`Total beats: ${cumBeats} | Calc duration: ${totalSec.toFixed(2)}s (${formatMmSs(totalSec)})${mp3Info} | maxCueDrift: ${maxDrift.toFixed(2)}s`);
}

console.log(`Total CHORDS: ${chordIds.size} | Total SONGS: ${SONGS.length} | Total Measures: ${totalMeasures}`);
if (errors.length) {
  console.error('ERRORS:', errors);
  process.exit(1);
}
console.log('ALL VALIDATION CHECKS PASSED');
