# Marquis Estate — Release v1.1 (2026-12-26)

Live: https://sciganec.github.io/baroque-cat/estate-live/

Design release on top of v1.0, strictly per
`docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md`. The dynamic live-broadcast
regime is unchanged (a clock-synchronized schedule was tried and
cancelled the same day: it killed the dynamics).

## Highlights since v1.0

- Cabinet chess rebuilt: 64 individual ivory/ebony squares, turned
  mid-game pieces (kings with gold crosses, crowned queens,
  crenellated rooks, mitred bishops), captured pieces, scoresheet,
  animated ivory knight.
- Grand piano detailed: individual black keys, sheet music, gold
  pedals, velvet bench; music-salon framing verified.
- Facade: columned portico, entablature with gold frieze,
  triangular pediment with crest, terrace balustrade, rose urns,
  red runner.
- Fountains: gold rims, eight jets, lily pads with blooms.
- Salon: rug with gold border and medallion, wall panels with gilt
  trim, library ladder, globe with gold meridian, velvet curtains,
  mantel clock.
- Grounds: wrought-iron entrance gates with spear finials, garden
  benches, orangery palms, rose pergola, sundial, palace terrace
  with balustrade, dovecote with doves, well, cart, potager
  kitchen garden (tomatoes, strawberries, basil) with beehives.
- Winter-garden scene camera fixed frontally on the orangery glass.
- Broadcast HUD: Maison de Kotsky gold/serif styling, dayline clear
  of the help bar, overview radius adapts to portrait screens.
- Engine: walls-only camera occlusion, minimum camera distance,
  safeguard lifts angle instead of crushing distance, static-matrix
  freezing, mobile shadow refresh halved, hidden-tab pause.

## Known limits

- Marquis is a procedural placeholder until a bespoke canonical
  glTF model replaces him.
- Wings/orangery/stables are shells; the salon interior is the
  enterable space, with kitchen and diamond room as its zones.
- Curtains and mantel clock sit outside the broadcast frame;
  visible on manual inspection.
- Pages build loads Babylon/Havok from CDN; local build is
  self-contained.
