# Offline guide-import validation

`author_intervals159.verify(raw, record, mapping)` compares the normalized skill links for every target player level from 1 through 100 with an authorized original guide template. It also compares the order of the passive IDs that the provided official mapping can uniquely identify for that ascendancy. Unresolved or ambiguous passive mappings are not certified. Numbered intervals are not observed character levels or gem ranks. An author may publish a distinct route without assigning levels to its nodes.

This repository supplies only the Python 3.10+ helper and synthetic tests; it does not supply templates, exports, accounts, actual character observations or underlying third-party build data. This checker does not synthesize missing gear, DPS or tree snapshots, and is not an in-browser source importer. Run from the project root: `python -B -m unittest discover -s tools -p test_author_intervals159.py`.
