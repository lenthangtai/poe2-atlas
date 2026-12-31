"""Validate level-specific authored skill tables against their original native template.
Read-only; no source data is bundled with this module. Level intervals are player
progression targets, not observed character levels or gem ranks.
"""

def _span(value):
    if (not isinstance(value,list) or len(value)!=2
            or any(type(v) is not int for v in value)
            or not 1 <= value[0] <= value[1] <= 100):
        raise ValueError("Invalid source target level interval")
    return tuple(value)


def _entry(group):
    return (group.get("sourceId"), _span(group.get("levelInterval156")),
            tuple(zip(group.get("supportIds147", []),
                      map(_span,group.get("supportIntervals156", [])), strict=True)))


def verify(raw,record,mapping):
    """Exact ordered route plus complete 1..100 comparison, including mid-range changes."""
    stages=record["stages"]
    # This source family publishes unpaired all-level routes, not character snapshots.
    if any(s.get("template156") not in ("route-only","skill-interval") for s in stages):
        raise ValueError("Missing route or skill interval provenance")
    routes=[p for p in stages if p["template156"]=="route-only"]
    if len(routes)!=int(bool(raw.get("passives"))):
        raise ValueError("Missing or duplicate authored passive route")
    if routes:
        route=routes[0]; expected={}
        for row in raw["passives"]:
            p={"id":row} if isinstance(row,str) else row
            key=p["id"]
            if p.get("level_interval") or p.get("weapon_set") not in (None,0,1,2,3,"1","2","3"):
                raise ValueError("Unrecognized route allocation semantics")
            if key.startswith("QuestFlagRewardPassive"):continue
            match=mapping.get(key,[])
            if len(match)==1 and match[0][1] in (None,raw["ascendancy"]):
                expected.setdefault(str(p.get("weapon_set") or "main"),[]).append(match[0][0])
        actual={"main":route.get("nodes",[]),**route.get("weaponNodes",{})}
        if {k:v for k,v in actual.items() if v}!=expected:
            raise ValueError("Order of authored passive route changed")
    expected=[]
    for skill in raw.get("skills",[]):
        supports=tuple((s["id"],_span(s.get("level_interval"))) for s in skill.get("support_skills",[]))
        expected.append((skill["id"],_span(skill.get("level_interval")),supports))
    by_level={};last=0
    for stage in stages:
        if stage["template156"]=="route-only":continue
        lo,hi=_span(stage.get("sourceLevelRange"))
        if stage.get("level")!=lo or lo<=last:
            raise ValueError("Out-of-order or overlapping authored skill intervals")
        last=hi
        table=tuple(map(_entry,stage.get("groups",[])))
        if not table:
            raise ValueError("Empty authored skill interval")
        for level in range(lo,hi+1):by_level[level]=table
    for level in range(1,101):
        want=tuple((i,span,tuple((s,sr) for s,sr in supports if sr[0]<=level<=sr[1]))
                   for i,span,supports in expected if span[0]<=level<=span[1])
        if want!=by_level.get(level,()):
            raise ValueError(f"Native skill/support table differs at target level {level}")
    return len(by_level)
