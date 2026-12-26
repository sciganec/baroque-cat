# Marquis Estate — Release v1.2 (2026-12-26)

Live: https://sciganec.github.io/baroque-cat/estate-live/

Architecture and seasons release on top of v1.1, strictly per
`docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md`, supplemented where the
dossier is silent by `estate/HOUSE_PROGRAM.md` (the dossier itself
is not rewritten). The dynamic live-broadcast regime is unchanged.

## Highlights since v1.1

- **Two-storey house with two wings.** The main block and both
  wings are hollow and divided into separate rooms. Ground floor:
  music salon, chess cabinet, double-height grand salon, library,
  Christmas salon; west wing kitchen and dining room, east wing
  diamond room and gallery. Upstairs: bedroom and wardrobe (west),
  cabinet and guest room (east), library gallery balcony over the
  grand salon. Supplemented rooms (dining room, gallery, bedroom,
  wardrobe, cabinet, guest room, vestibule) are documented in
  `estate/HOUSE_PROGRAM.md`. Day route grows to 16 scenes,
  including dining room, gallery and the upstairs bedroom.
- **Glass dollhouse walls.** When the Marquis is inside the house
  (or in overview), walls, partitions, inner skins and slabs fade
  to glass so the rooms can actually be seen; from the avenue the
  facade stays solid limestone. Indoor broadcast framing widened.
- **Seasons in the broadcast.** Spring petals, summer green,
  autumn leaves (the Marquis's favourite), winter snow with snow
  caps on hedges, lamps and roofs; the season advances as the day
  route wraps and starts from the real month.
- **Room dressing:** Christmas tree candle garland and presents;
  tea trolley with porcelain service; harp and violin; chess
  trophy cabinet and demo board; jeweler's bench with balance
  scale and loupe; kitchen copper pans, bread oven and the
  Marquis's milk bowl; writing desk with wax seal and telescope;
  marble statue of the Marquis and royal-blue carriage; canary
  cage and orchids in the winter garden; book cart and manuscript
  case; vestibule mirror, console and coat stand with top hat;
  gallery paintings (mountains, sea nocturne, still life), bench
  and candelabra; bedroom rug, slippers, screen, nightstand book
  and tea; dining chandelier, silver epergne, decanter and tureen.
- **Facade framing:** the avenue camera now shows the whole
  two-storey facade with both wings, portico and pediment.

## Known limits

- Marquis is a procedural placeholder until a bespoke canonical
  glTF model replaces him; no salon guests yet.
- Orangery and stables are still shells (orangery interior visible
  through glass, not enterable).
- Collision is hand-rolled 2D; upstairs manual movement can float
  off a slab. Havok runs the service-yard crate, not a full
  character controller.
- Seasons are recolors and particles, not full weather geometry.
- Pages build loads Babylon/Havok from CDN; local build is
  self-contained.
