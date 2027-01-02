"""Produce only the small factual Atlas 1.0.1 delta. Never save upstream exports.

The two official public passive-tree exports are documented at
https://www.pathofexile.com/developer/docs/data. See the developer policies and
GGG terms before distributing a fan application. This script uses game-rule facts
and canonical identifiers only; it does not copy images or publish source data.
Run from the exact Atlas eb8b8c41 checkout: python tools/prepare_passive101_delta.py
"""
import gzip
import hashlib
import json
import math
import re
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
BASE = "73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18"
CURRENT = "1a72b08b75823aae3110523a81f164a99511e7e7"
ORIGIN = "https://raw.githubusercontent.com/grindinggear/poe2-skilltree-export/"
BASE_ASSET_SHA = {
    "tree": "257e81819e54b8de95d75cea9bed836d221156525d60c682655ad42aee2573a5",
    "visual-v15": "c0cd5ccf17f524101ba9554dda4cbca940552065127ec543c56d5d678525aa6b",
    "passive-rules-v19": "97ba788952117b7d1d61bce98878d8ab4fefa64bcf3aa5c8ef48e6920f2b5068",
}
NEW_REAL = {8618, 9609, 16395, 21486, 22031, 26821, 36499, 39192, 39696,
            49751, 52548, 54612, 55540, 59154, 64037}
NEW_DECORATIVE = {21855, 61529}
RETIRED = {18849}
SOURCE_ONLY = {13254}


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def fetch(ref):
    url = ORIGIN + ref + "/data.json"
    with urllib.request.urlopen(url, timeout=65) as response:
        if response.geturl() != url:
            raise ValueError("Source redirect")
        raw = response.read(60_000_001)
    if not raw or len(raw) > 60_000_000:
        raise ValueError("Source size outside bound")
    return json.loads(raw), sha(raw)


def plain(text):
    text = re.sub(r"\[([^\]|]+)\|([^\]]+)\]", r"\2", text)
    return re.sub(r"\[([^\]]+)\]", r"\1", text)


def norm(text):
    return re.sub(r"[^\w%+.\-]+", " ", plain(text), flags=re.UNICODE).strip().lower()


def fact_lines(node, i):
    lines = [line.lstrip("• ").strip() for stat in node["stats"]
             for line in plain(stat).splitlines() if line.strip()]
    # Retain exact game-rule meaning without reusing longer expressive prose.
    if i == 9609:
        lines = [
            "When breaking Stealth triggers Traps, the skills they trigger receive Hit Damage bonuses in trigger order:",
            "First Trap: 11% chance for Hit Damage to be Lucky",
            "Second Trap: 33% chance for Hit Damage to be Lucky",
            "Third Trap: 66% chance for Hit Damage to be Lucky",
        ]
    if i == 15622:
        lines[0] = "Runeforging passive:"
    return lines


NAMES_VI = {
    "Elemental Damage": "Sát thương nguyên tố",
    "Prospero's Pact": "Giao ước Prospero",
    "Harmony of Elements": "Hòa hợp nguyên tố",
    "Trap Damage": "Sát thương bẫy",
    "Trap Cooldown Recovery Rate": "Tốc độ hồi chiêu bẫy",
    "Cast Speed": "Tốc độ thi triển",
    "Exposure Effect": "Hiệu lực Exposure",
    "Echoed Spell Area of Effect": "Phạm vi phép lặp",
    "Infinite Incantation": "Niệm chú vô tận",
    "Cold Damage": "Sát thương lạnh",
    "Lightning Penetration and Lightning Damage": "Xuyên kháng sét và sát thương sét",
    "Flammability Magnitude and Fire Damage": "Độ lớn Flammability và sát thương lửa",
    "Volcanic Skin": "Da núi lửa",
    "Stormwalker": "Bước giữa giông bão",
    "Target: Cadigan's Forge": "Mục tiêu: Lò rèn Cadigan",
    "Lightning Damage": "Sát thương sét",
    "Cold and Lightning Damage": "Sát thương lạnh và sét",
    "Breath of Ice": "Hơi thở băng",
    "Potent Incantation": "Niệm chú mạnh mẽ",
    "Breath of Fire": "Hơi thở lửa",
    "Fire Damage": "Sát thương lửa",
    "Explosives Expert": "Chuyên gia chất nổ",
    "Cold Penetration and Cold Damage": "Xuyên kháng lạnh và sát thương lạnh",
    "Entwined Realities": "Thực tại đan xen",
    "Trap Detonation Time": "Thời gian kích nổ bẫy",
    "Burnout": "Thiêu đốt kiệt cùng",
    "Flammability Magnitude and Ignite Magnitude": "Độ lớn Flammability và Ignite",
    "Fire Penetration and Fire Damage": "Xuyên kháng lửa và sát thương lửa",
    "Shaper of Storms": "Kẻ tạo bão",
    "Adaptive Skin": "Da thích nghi",
    "Frostwalker": "Bước trên băng",
    "Firestarter": "Kẻ nhóm lửa",
    "Breath of Lightning": "Hơi thở sét",
    "Flamewalker": "Bước trong lửa",
}
STATS_VI = {
    "When breaking Stealth triggers Traps, the skills they trigger receive Hit Damage bonuses in trigger order:": "Khi thoát Stealth kích hoạt bẫy, kỹ năng do bẫy kích hoạt nhận hiệu ứng sát thương Hit theo thứ tự:",
    "First Trap: 11% chance for Hit Damage to be Lucky": "Bẫy thứ nhất: 11% cơ hội sát thương Hit được Lucky",
    "Second Trap: 33% chance for Hit Damage to be Lucky": "Bẫy thứ hai: 33% cơ hội sát thương Hit được Lucky",
    "Third Trap: 66% chance for Hit Damage to be Lucky": "Bẫy thứ ba: 66% cơ hội sát thương Hit được Lucky",
    "+1% to all Maximum Elemental Resistances": "+1% giới hạn tất cả kháng nguyên tố",
    "25% increased Exposure Effect": "Tăng 25% hiệu lực Exposure",
    "15% increased Exposure Effect": "Tăng 15% hiệu lực Exposure",
    "10% increased Cooldown Recovery Rate for throwing Traps": "Tăng 10% tốc độ hồi chiêu khi ném bẫy",
    "3% increased Cast Speed": "Tăng 3% tốc độ thi triển",
    "Echoed Spells have 8% increased Area of Effect": "Phép được lặp tăng 8% phạm vi tác dụng",
    "6% increased Cast Speed per Spell Echoed Recently, up to 30%": "Tăng 6% tốc độ thi triển mỗi phép được lặp gần đây, tối đa 30%",
    "30% increased Flammability Magnitude": "Tăng 30% độ lớn Flammability",
    "Gain 10% of Damage as Extra Fire Damage": "Nhận thêm 10% sát thương dưới dạng sát thương lửa",
    "+20% to Fire Resistance": "+20% kháng lửa",
    "Gain 15% of Damage as Extra Lightning Damage while on Shocked Ground": "Nhận thêm 15% sát thương dưới dạng sát thương sét khi đứng trên đất Shock",
    "5% reduced Movement Speed Penalty from using Lightning Skills while moving": "Giảm 5% mức phạt tốc độ di chuyển khi dùng kỹ năng sét trong lúc di chuyển",
    "40% reduced effect of Shock on you": "Giảm 40% hiệu lực Shock tác động lên bạn",
    "Runeforging passive:": "Nội tại khắc rune:",
    "+1 to maximum Runic Ward per 5 Armour and Evasion on Equipped Body Armour": "+1 Runic Ward tối đa cho mỗi 5 Armour và Evasion trên giáp thân đang mặc",
    "+2 to maximum Runic Ward per 5 Energy Shield on Equipped Body Armour": "+2 Runic Ward tối đa cho mỗi 5 Energy Shield trên giáp thân đang mặc",
    "Chosen Skill has 100% increased Runic Ward Cost Efficiency and no base Reservation": "Kỹ năng được chọn tăng 100% hiệu quả chi phí Runic Ward và không có mức Reservation cơ bản",
    "25% increased Mana Cost Efficiency while on Low Mana": "Tăng 25% hiệu quả chi phí Mana khi Low Mana",
    "+10 to Intelligence": "+10 Trí tuệ",
    "+10 to Strength": "+10 Sức mạnh",
    "+10 to Dexterity": "+10 Khéo léo",
    "15% reduced Trap Detonation Time": "Giảm 15% thời gian kích nổ bẫy",
    "40% increased Critical Damage Bonus with Traps": "Tăng 40% thưởng sát thương chí mạng với bẫy",
    "Non-Keystone Passive Skills in Very Large Radius of allocated Keystone Passive Skills can be allocated without being connected to your tree": "Có thể phân bổ điểm nội tại không phải Keystone trong bán kính Rất lớn quanh Keystone đã phân bổ mà không cần nối với cây",
    "10% reduced Trap Detonation Time": "Giảm 10% thời gian kích nổ bẫy",
    "+1 to Level of all Fire Skills": "+1 cấp tất cả kỹ năng lửa",
    "Ignites you inflict deal Damage 15% faster": "Ignite do bạn gây ra gây sát thương nhanh hơn 15%",
    "10% increased Ignite Magnitude": "Tăng 10% độ lớn Ignite",
    "All Damage from Hits Contributes to Chill Magnitude": "Mọi loại sát thương Hit đều đóng góp vào độ lớn Chill",
    "All Damage from Hits Contributes to Shock Chance": "Mọi loại sát thương Hit đều đóng góp vào cơ hội Shock",
    "+2% to Maximum Resistances of each Elemental Damage Type you have been Hit with Recently": "+2% giới hạn kháng của từng loại nguyên tố đã đánh trúng bạn gần đây",
    "Gain 15% of Damage as Extra Cold Damage while on Chilled Ground": "Nhận thêm 15% sát thương dưới dạng sát thương lạnh khi đứng trên đất Chill",
    "40% reduced Effect of Chill on you": "Giảm 40% hiệu lực Chill tác động lên bạn",
    "5% reduced Movement Speed Penalty from using Cold Skills while moving": "Giảm 5% mức phạt tốc độ di chuyển khi dùng kỹ năng lạnh trong lúc di chuyển",
    "80% increased Flammability Magnitude": "Tăng 80% độ lớn Flammability",
    "Enemies Ignited by you have -15% to Fire Resistance": "Kẻ địch chịu Ignite do bạn gây ra có -15% kháng lửa",
    "Gain 15% of Damage as Extra Fire Damage while on Ignited Ground": "Nhận thêm 15% sát thương dưới dạng sát thương lửa khi đứng trên đất Ignite",
    "40% reduced Magnitude of Ignite on you": "Giảm 40% độ lớn Ignite tác động lên bạn",
    "5% reduced Movement Speed Penalty from using Fire Skills while moving": "Giảm 5% mức phạt tốc độ di chuyển khi dùng kỹ năng lửa trong lúc di chuyển",
}
DAMAGE_VI = {"Elemental": "nguyên tố", "Cold": "lạnh", "Fire": "lửa", "Lightning": "sét",
             "Trap": "bẫy", "Spell": "phép"}


def translate_stat(line):
    if line in STATS_VI:
        return STATS_VI[line]
    match = re.fullmatch(r"(\d+)% increased (Elemental|Cold|Fire|Lightning|Trap|Spell) Damage", line)
    if match:
        return f"Tăng {match[1]}% sát thương {DAMAGE_VI[match[2]]}"
    match = re.fullmatch(r"Damage Penetrates (\d+)% (Cold|Fire|Lightning) Resistance", line)
    if match:
        return f"Sát thương xuyên {match[1]}% kháng {DAMAGE_VI[match[2]]}"
    raise AssertionError(f"Missing reviewed Vietnamese fact: {line}")


def load_base():
    raw_sha = {}
    data = {}
    for k, want in BASE_ASSET_SHA.items():
        packed = (ROOT / f"{k}.bin").read_bytes()
        assert sha(packed) == want, (k, sha(packed))
        raw = gzip.decompress(packed)
        raw_sha[k] = sha(raw)
        data[k] = json.loads(raw)
    return data, raw_sha


def numeric_nodes(data):
    return {int(k): v for k, v in data["nodes"].items() if k.isdecimal()}


def canon_edges(nodes):
    return {tuple(sorted((i, int(j)))) for i, n in nodes.items()
            for j in n["in"] + n["out"] if j.isdecimal() and int(j) in nodes and int(j) != i}


def visual_key(n):
    if n.get("isMastery"):
        return ("mastery", n.get("activeEffectImage"))
    kind = "notable" if n.get("isNotable") else "keystone" if n.get("isKeystone") else "small"
    return (kind, n.get("icon"))


def arc_for(nodes, geo, a, b):
    n, other = nodes[a], nodes[b]
    e = next((e for e in n.get("connections", []) if str(e["to"]) == str(b)), None)
    if e is None:
        e = next((e for e in other.get("connections", []) if str(e["to"]) == str(a)), None)
    if e and e.get("orbit") and "orbitX" in e:
        x, y = e["orbitX"], e["orbitY"]
    elif not e and n["orbit"] and n["orbit"] == other["orbit"] and n["group"] == other["group"]:
        group = geo[str(n["group"])]
        x, y = group["x"], group["y"]
    else:
        return None
    ra = math.hypot(n["x"] - x, n["y"] - y)
    rb = math.hypot(other["x"] - x, other["y"] - y)
    if ra > 10 and abs(ra-rb) < max(4, ra*.015):
        return [round(x, 2), round(y, 2)]
    return None


def main():
    data, raw_sha = load_base()
    old, old_hash = fetch(BASE)
    official, official_hash = fetch(CURRENT)
    prev, now = numeric_nodes(old), numeric_nodes(official)
    pub = {n[0]: n for n in data["tree"]["nodes"]}
    visual = data["visual-v15"]
    rules = data["passive-rules-v19"]
    assert (len(prev), len(now), len(pub)) == (5592, 5629, 5443)
    absent = set(now) - pub.keys()
    real = {i for i in absent if now[i]["stats"]}
    assert real == NEW_REAL
    assert {i for i in absent if i not in prev and now[i].get("isMastery")} == NEW_DECORATIVE
    assert set(pub)-now.keys() == RETIRED | SOURCE_ONLY
    changed = {i for i in set(now) & prev.keys() & pub.keys()
               if now[i]["stats"] != prev[i]["stats"]}
    stat = lambda n: norm(" ".join(n["stats"]))
    stale = {i for i in changed if stat(now[i]) != stat(prev[i])
             and norm(pub[i][2]) == stat(prev[i])}
    renamed = {i for i in set(now) & prev.keys() & pub.keys() if now[i]["name"] != prev[i]["name"]}
    assert len(changed) == 49 and len(stale) == 39 and len(renamed) == 17 and renamed <= stale
    updated = []
    all_facts = set(real) | stale
    vi_names = {}
    vi_stats = {}
    for i in sorted(all_facts):
        node = now[i]
        name = node["name"]
        lines = fact_lines(node, i)
        vi_names[name] = NAMES_VI[name]
        vi_stats.update({s: translate_stat(s) for s in lines})
        if i in stale:
            updated.append({"id": i, "name": name, "stats": " • ".join(lines),
                            "former": pub[i][1] if i in renamed else None})
    add_rows = []
    for i in sorted(real | NEW_DECORATIVE):
        node = now[i]
        kind = "Image" if node.get("isMastery") else "Notable" if node.get("isNotable") else "Small"
        add_rows.append([i, node["name"], " • ".join(fact_lines(node, i)), kind,
                         round(node["x"], 2), round(node["y"], 2), [], None, None])
    known = set(pub) | real | NEW_DECORATIVE
    old_edges, new_edges = canon_edges(prev), canon_edges(now)
    edge_add = sorted([list(e) for e in new_edges-old_edges if set(e) <= known])
    edge_remove = sorted([list(e) for e in old_edges-new_edges if set(e) <= known])
    # Retain the ID, but never give a removed game node a live route.
    for i in RETIRED:
        for j in pub[i][6]:
            if sorted([i,j]) not in edge_remove:
                edge_remove.append(sorted([i,j]))
    # Reuse only art indices already present and with exactly matching official key.
    existing_art = {}
    for i, node in prev.items():
        metadata = visual["n"].get(str(i))
        if metadata and (metadata[2] >= 0 or metadata[3] >= 0):
            existing_art.setdefault(visual_key(node), metadata[2:4])
    moved = {i for i in set(pub) & now.keys() & prev.keys()
             if abs(now[i]["x"]-prev[i]["x"]) > .05 or abs(now[i]["y"]-prev[i]["y"]) > .05}
    assert moved == {27779,39640}, moved
    icon_changes = {i for i in set(pub) & now.keys() & prev.keys()
                    if now[i]["id"] and visual_key(now[i]) != visual_key(prev[i])}
    visual_nodes = {}
    reset_icon = []
    for i in sorted(real | NEW_DECORATIVE | moved | icon_changes):
        node = now[i]
        original = visual["n"].get(str(i))
        if original and i not in icon_changes:
            indices = original[2:4]
        else:
            indices = existing_art.get(visual_key(node), [-1,-1])
        extras = original[4:] if original else ["", "", False]
        visual_nodes[str(i)] = [round(node["x"], 2),round(node["y"],2),*indices,*extras]
        if i in icon_changes:
            reset_icon.append(i)
    touched = {tuple(e) for e in edge_add + edge_remove}
    touched |= {e for e in new_edges if moved.intersection(e) and set(e) <= known}
    arcs = {}
    for a,b in sorted(touched):
        arc = arc_for(now, official["groups"], a,b) if (a,b) in new_edges and a in now and b in now else None
        arcs[f"{a}:{b}"] = arc
    rule_ids = [o["id"] for o in rules["by"]["15622"]["options"]]
    assert set(rule_ids) == {o["effect"] for o in now[15622]["variantEffects"]}
    assert all(any(s.endswith("and no Reservation") for s in o["stats"])
               for o in rules["by"]["15622"]["options"])
    payload = {
        "official": CURRENT, "preview": BASE, "sourceHashes": {"preview": old_hash, "current": official_hash},
        "expected": raw_sha, "nativeIds": {str(i): now[i]["id"] for i in sorted(real | NEW_DECORATIVE)}, "newRows": add_rows, "statRows": updated, "retired": sorted(RETIRED),
        "sourceOnly": sorted(SOURCE_ONLY), "edgeAdd": edge_add, "edgeRemove": edge_remove,
        "visualNodes": visual_nodes, "arcs": arcs, "resetIcon": reset_icon, "choiceIds": rule_ids,
        "namesVi": vi_names, "statsVi": vi_stats,
    }
    output = ROOT / "atlas_tree_patch101_data.js"
    output.write_text("// Small, reviewed factual delta; official data source and exact input digests in object. No art or raw exports.\n"
                      "const atlasTreePatchData101=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
                      encoding="utf8")
    print("delta", len(real), "allocatable,", len(NEW_DECORATIVE), "decorative,", len(updated), "stats,", len(renamed), "renames;",
          len(edge_add), "add edges", len(edge_remove), "remove edges", len(visual_nodes), "visual rows",
          "source SHA", payload["sourceHashes"], "base raw SHA", raw_sha, "data SHA", sha(output.read_bytes()))


if __name__ == "__main__":
    main()
