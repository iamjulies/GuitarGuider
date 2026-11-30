# GuitarGuider — 3D Interactive Acoustic Guitar Studio

A non-commercial, educational 3D web application designed to help beginners learn acoustic guitar through US-UK open-chord songs (Olivia Rodrigo, Billie Eilish, Gracie Abrams, and more).

## Features

- **Interactive 3D Guitar Fretboard (`Three.js` + `@react-three/fiber`)**: Procedural wood & brass materials, 6 physically vibrating strings, movable 3D Capo, color-coded 3D finger markers, and 4 camera views (`Studio 3D`, `Player POV`, `Front Chart`, `Close-Up Frets`).
- **Real-Time Mic Tuner (Web Audio API — YIN Pitch Detection)**: Precision cents gauge (`E2 A2 D3 G3 B3 E4`), live frequency readout, and Karplus-Strong acoustic reference tones.
- **US-UK Song Practice Studio**: Guided strumming & fingerpicking arpeggio timelines with adjustable tempo (`50%–115%`), Capo indicators, acoustic synth guide, metronome, and **Wait Mode (Live Mic Chromagram Chord Detection)**.
- **Dual Themes & Bilingual UI**: Seamless toggle between **Studio Dark** & **Acoustic Light**, plus **English / Vietnamese** localization.

## Development

```bash
npm install
npm run dev
```

## Educational & Copyright Disclaimer

GuitarGuider is a strictly non-commercial, educational project. All referenced artist names and song titles belong to their respective copyright holders. No copyrighted master recordings or full lyrics are hosted or redistributed; all guide audio is synthesized locally in the browser using Web Audio API.
