# Marquis Estate — Release v1.0 (2026-12-26)

Live: https://sciganec.github.io/baroque-cat/estate-live/

## What this release is

A live broadcast of Marquis Kotsky's life at Maison de Kotsky,
built strictly per `docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md`.
Babylon.js 9.40 + Havok 1.3.14 + TypeScript + Vite.

## Highlights

- Default observer/broadcast mode: «НАЖИВО» badge, estate clock,
  13-scene autonomous day route, Ukrainian captions in dossier tone,
  estate travel panel, dayline timeline.
- All eight dossier rooms: Grand Salon, Library, Chess Cabinet,
  Winter Garden, Music Salon, Kitchen (copper pots, baguette, aged
  cheese, strawberries, peaches), Diamond Room (grand rotating
  diamond, vitrines, velvet rope), Christmas Salon.
- Giant lawn chess: 18 garden-scale pieces in a mid-game position
  on a contrast board.
- Canon Marquis: tuxedo cat, burgundy kamzol, lace jabot, gold
  epaulettes, emerald sash, monocle, family ring, living face
  (blink, ear twitch, tail wave).
- Grounds: topiary avenue, rose beds, royal-blue banners, fountains,
  orangery, autumn leaves, day/evening cycle.
- Engine: safe-corridor navigation with steering and broadcast-cut
  recovery, camera collision safeguards, substepped simulation,
  adaptive quality, automatic mobile/tablet profile.
- Optional WASD takeover, interactions (armillary sphere, chess
  knight move, clepsydra flip, Earl Grey — spoon in cup from the
  first frame), overview camera, local save.

## Known limits

- Marquis is a procedural placeholder until a bespoke canonical
  glTF model replaces him.
- Wings/orangery/stables are shells; the salon interior is the
  enterable space, with kitchen and diamond room as its zones.
- Pages build loads Babylon/Havok from CDN; local build is
  self-contained.
