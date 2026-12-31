# Trap rules in Atlas (Path of Exile 2, 1.0.1)

Open Skills → All classes → Weaver's Trap for the meta gem's cooldown and trigger ordering. MyBuild shows a short note before selecting a gem and a longer explanation beside an observed source group containing the exact matching gem. The notes do not modify a build, infer which child is supported in a nested group, estimate damage or mark that combination as playable.

- [GGG patch notes](https://pathofexile2.com/community/post/24252): ordinary multiple-trap throws use one available cooldown use and spread out. Weaver's Trap remains clustered and consumes the participating trap skills' individual uses. Multitrap grants two extra traps per throw with 20% less damage and one fewer maximum cooldown use. A resulting limit of zero prevents using that skill.
- [Weaver's Trap](https://poe2db.tw/us/Weavers_Trap): skip an unavailable socketed skill. The socket order determines the sequence for traps that trigger immediately on arming; it is not a universal detonation order.
- [Multitrap](https://poe2db.tw/us/Multitrap): check actual maximum uses before equipping. The source's skills and supports being worn together does not establish how many traps hit a boss.

UI smoke test (Windows, Node 22+ and Chrome): run `node tools/verify-trap-rules.cjs http://127.0.0.1:8765/` or pass a deployed Atlas base URL including its trailing slash. The test creates a disposable browser profile, selects but does not save a draft, and checks that no POST occurs. At 1365 px and 390 px it checks the Skills page, gem picker and actual matching source groups; datasets may legitimately lack a match.
