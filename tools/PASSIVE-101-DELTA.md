# Reviewed Atlas passive-tree delta, 1.0.1

Candidate base: `eb8b8c41ad57ef1548752c3281d324f849a6f40d`.
This is a noncommercial, independent fan-tool candidate, not an official GGG
product, and not a complete re-export of the game data.

## Primary sources and boundaries

- Official [data export documentation](https://www.pathofexile.com/developer/docs/data).
- GGG preview [1.0.0](https://github.com/grindinggear/poe2-skilltree-export/tree/73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18),
  dated 11 Dec 2026; primary `data.json` SHA256
  `765bcfa6f95d7361d8f0dbd820a38b32fe0a02ecf616bfbac75eba4b8e0f5966`.
- GGG [1.0.1](https://github.com/grindinggear/poe2-skilltree-export/tree/1a72b08b75823aae3110523a81f164a99511e7e7),
  dated 23 Dec 2026; primary `data.json` SHA256
  `568b170cc9eccdefd9a83aef051d8e047eafca1badd6016e0e77e22a839e4e9b`.
- Read [GGG Developer Policy](https://www.pathofexile.com/developer/docs/index)
  and [Terms of Use](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy).
  The repository is the supported passive export, not a blanket grant of
  redistribution rights. No complete export, game art, third-party author
  payload, personal user data or private database is part of this delta.
  Existing sprite indices are reused only when the original game icon keys
  match exactly. No new image bytes are introduced. Release is a separately
  reviewed step; do not deploy commercially or claim GGG endorsement.

## Narrow changes

1. Retain every existing ID. Add 15 real connected normal passive nodes and 2
   decorative, nonallocatable mastery map markers. Numeric and source-native IDs
   are recorded in the small reviewed delta. Old unnamed placeholders and the
   unlabelled mastery are not introduced.
2. Update 39 outdated base stat records, including 17 names. Preserve the already
   corrected Oracle limitation and all unaffected branch overrides. Preserve all
   four Cadigan choice identifiers, icons and gates; update the shared base-reservation
   wording only. Keep the reused ID `27417` with its new verified name, warning
   that its previous name was Prospero's Pact; `9609` is now that notable.
3. Apply only changed official graph edges with known endpoints, preserving the
   unrelated PoB paths and branch exceptions. Update 19 visual records (17 new
   plus 2 moved). Only existing exact matching sprite references may be reused.
4. The removed `18849` remains readable for older saved phases but isolated
   and unallocatable in the current tree. No automatic migration to `39640`.
   `13254` is retained and marked as a PoB-derived ID not verified by this GGG
   export, not presumed invalid. Drafts and serialized saved phase IDs remain
   untouched. Explicit removal in the editor remains available.
5. The overlay checks the decompressed SHA256 of the exact three baseline
   snapshots together. On mismatch or partial network failure it uses the
   original snapshots and says the delta was not applied. No partial migration,
   writes to snapshots or writes to user storage. No data migration in SQLite.

The coverage is a factual delta over the existing Atlas PoB 1.0 representation
and GGG geometry. It is not a claim that all source/export formats are now
fully supported. The separate build catalogue and guide serialization remain
unchanged.

## Reproduce and verify

```sh
python tools/prepare_passive101_delta.py
node tools/verify_passive_tree101.cjs
ATLAS_CHROME=/path/to/chromium python tools/verify_passive_tree101.py --live-catalogue
```

The prepare script reads the official, pinned public data in memory and emits
only the factual delta. It expects the three compressed baseline hashes and
asserts all expected row counts. No raw official file is written. Browser QA
uses disposable storage and the genuine public catalogue only as an in-memory
fixture. Do not use a user's real saved build as the QA fixture.

Rollback: remove the overlay script tags and the three-asset wrapper in
`pages-runtime.js`, the corresponding conditional UI notes/translations and
retired-allocation guard in `atlas_passive_rules.js`. The three underlying
snapshots remain byte-identical; no storage migration is required.
