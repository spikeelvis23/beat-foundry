# Changes
## 4.1.1
- `producer-engine-v4.js` (outside patch): safe fallbacks if a sound layer or saved vocal is missing. All 14 test beats render identically to 4.1.
- `fx-rack.js` (outside patch, corrected): effect sliders glide instead of clicking. The patch as received also glided from full volume at the start of every play and export (peak 2.16 instead of 0.79), so the first setting is now applied at once and only later changes glide.
