# Marquis Estate — Release v1.5 (2026-12-28)

Live: https://sciganec.github.io/baroque-cat/estate-live/

Spatial-logic release on top of v1.3, strictly per
`docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md` and `estate/HOUSE_PROGRAM.md`.
The dynamic live-broadcast regime is unchanged; the cancelled
real-clock schedule and the removed Delirium idea stay removed.

## Highlights since v1.3

- **Spatial plan and roadmap** (`estate/SPATIAL_PLAN.md`): zoning
  public to private plus service, room adjacency, enfilade
  circulation, library rules from interior-design applications.
- **Plan minimap** in the HUD with the current room highlighted.
- **Library** reading table at centre with open book and a pair
  of armchairs; **enfilade thresholds** on one axis through doors.
- Outdoor camera never crushes close; fountain, winter garden,
  Christmas salon, dining and music salon verified spacious;
  kitchen stove hood identifiable; chess cat clear in front.

## Earlier highlights

- **Sims-style cutaway replaces glass walls.** Studying leading
  dollhouse applications showed glass gave sky and ghosts instead
  of a room. Indoors, front walls, roof, ceilings, stairs,
  curtains and house arms are hidden, partitions are cut away,
  and back walls stay solid so furniture and the Marquis read
  against them. From the avenue the facade stays solid.
- **Room space and layout.** Furniture moved to back walls with
  clear centres (library ladder/globe/book cart/tea trolley,
  grand piano, Christmas tree, armchairs); room-anchored camera,
  balanced distance and lens, softer room lights. Verified
  spacious on the live deploy: grand salon, chess cabinet, music
  salon, kitchen, dining room, diamond room, gallery, guest room.
- **Living portrait.** The armillary micro-scene hangs in a
  gilded frame on the grand salon back wall, upright, waking
  while the broadcast is in the salon or library and resting as
  a still poster otherwise. Embedded as data URIs because the
  GitHub integration cannot push binary files.
- **Route grows to 19 scenes:** wardrobe, cabinet and guest room
  join the day route upstairs.
- **Marquis at normal size** (scale 0.85); space is made by the
  rooms and camera, not by shrinking the cat. Looser colliders
  and faster unstuck recovery against sticking.

## Known limits

- Upper-floor framing is still imperfect: neighbouring furniture
  and exterior trees can bleed into wardrobe/bedroom/cabinet
  shots, and the cat can be partly hidden there.
- Living-portrait poster is verified visible and upright; video
  motion in the live broadcast is not yet verified.
- Floor can still read bright/white in wing rooms; kitchen stove
  is not clearly identifiable in broadcast frames.
- Marquis is a procedural placeholder, not a bespoke glTF model;
  no salon guests yet (google/GNM remains a possible offline
  pipeline for human guests only, never the Marquis).
- Collision is hand-rolled 2D; Havok is present but is not a
  full character controller. Upstairs manual movement can float
  off the slab.
- Live Pages build loads Babylon/Havok from the esm.sh CDN; the
  default local build is self-contained.
