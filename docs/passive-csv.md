# Passive CSV

The passive CSV exports only the currently selected progression stage. The JSON export remains a complete, re-importable backup of all stages. CSV is a report, not a tree importer.

The original six fields (Class, Nhánh, ID, Passive, Loại, Chỉ số) retain their order. Three appended fields identify the stage label (Mốc), stable stage key (ID mốc), and allocation scope (Phạm vi): common, set1, set2 or set3. Scope is independent of the branch. Common rows come first, followed by explicitly allocated weapon sets. A node allocated in two sets produces two rows; selecting an equipment tab cannot create passive rows. Unknown IDs retain their memberships with blank metadata. The export retains UTF-8 BOM, quoted fields and CRLF record separators; formula-like prefixes are treated as literal text.
