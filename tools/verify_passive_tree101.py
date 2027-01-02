"""Browser regression for the reviewed, atomic passive-tree delta.

Uses disposable Chromium and local static checkout only. No saved user builds or
external author exports. Optional --live-catalogue uses the actual public Atlas
compressed snapshot as an in-memory fixture, never overwriting project files.
"""
import argparse
import functools
import gzip
import hashlib
import http.server
import json
import os
import subprocess
import threading
import urllib.request
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "eb8b8c41ad57ef1548752c3281d324f849a6f40d"
REAL = [8618,9609,16395,21486,22031,26821,36499,39192,39696,49751,52548,54612,55540,59154,64037]
PUB = "https://lenthangtai.github.io/poe2-atlas/guides28.bin"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(b, url, width, lang, raw, baseline=False):
    ctx = b.new_context(viewport={"width":width,"height":844}, has_touch=width<600)
    page = ctx.new_page()
    page.set_default_timeout(25000)
    errors, bad, posts = [], [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: bad.append((r.status,r.url)) if r.status>=400 else None)
    page.on("request", lambda r: posts.append(r.url) if r.method=="POST" else None)
    page.route("**/guides28.bin*",lambda route:route.fulfill(body=raw,content_type="application/octet-stream"))
    if baseline:
        for filename,path,mime in [
            ("index.html",url,"text/html"),
            ("pages-runtime.js","**/pages-runtime.js*","application/javascript"),
            ("atlas_passive_rules.js","**/atlas_passive_rules.js*","application/javascript"),
        ]:
            old=subprocess.check_output(["git","show",BASE+":"+filename],cwd=ROOT)
            def make_handler(body,content_type):
                def handle(route):
                    route.fulfill(body=body,content_type=content_type)
                return handle
            page.route(path,make_handler(old,mime))
    L=page.locator
    try:
        page.goto(url+"#tree",wait_until="domcontentloaded")
        L("#nodeList button").first.wait_for()
        L("#buildLang17").select_option(lang)
        page.wait_for_function("()=>visual15&&rules19&&dbtree&&nodeBy.size")
        q=L("#nodeQ")
        peek=L("#nodeInfo")
        def focus(i,require=True):
            q.fill("#"+str(i))
            hits=L("#nodeList [data-passive-id]")
            if not require:
                expect(hits).to_have_count(0)
                return
            expect(hits).to_have_count(1)
            expect(hits.first).to_have_attribute("data-passive-id",str(i))
            hits.first.click()
            assert page.evaluate("current") == i
            expect(peek).to_contain_text("#"+str(i))
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        def pick(c,branch=""):
            L("#klass").select_option(c)
            L("#asc").select_option(branch)
        pick("Witch")
        metrics=page.evaluate("()=>({count:nodeBy.size,missing:"+json.dumps(REAL)+".filter(i=>!nodeBy.has(i)),oldName:nodeName19(nodeBy.get(27417)),oldCold:nodeStats19(nodeBy.get(1700))})")
        pick("Witch","Abyssal Lich")
        alias=page.evaluate("()=>({branch:branch19(nodeBy.get(23352)),name:nodeName19(nodeBy.get(23352)),effect:nodeStats19(nodeBy.get(23352))})")
        assert alias["branch"]=="Abyssal Lich" and alias["name"]=="Rupture the Flesh" and "Physical Damage" in alias["effect"], alias
        pick("Druid","Oracle")
        oracle=page.evaluate("nodeStats19(nodeBy.get(32905))")
        assert "Very Large" in oracle
        if baseline:
            assert metrics=={"count":5443,"missing":REAL,"oldName":"Prospero's Pact","oldCold":"10% increased Cold Damage"}
            pick("Witch")
            focus(16395,require=False)
            pick("Sorceress","Stormweaver")
            focus(18849)
            assert page.evaluate("nodeAllowed19(nodeBy.get(18849))")
        else:
            assert page.evaluate("AtlasPassive101.applied()"),page.evaluate("AtlasPassive101.status()")
            assert metrics=={"count":5460,"missing":[],"oldName":"Explosives Expert","oldCold":"12% increased Cold Damage"}
            # Actual search, detail and camera for all missing ordinary IDs. No synthetic game art.
            pick("Witch")
            expect(L("#passiveSource19")).to_contain_text("1.0.1")
            expect(L("#passiveSource19 a")).to_have_attribute("href","https://github.com/grindinggear/poe2-skilltree-export/blob/1a72b08b75823aae3110523a81f164a99511e7e7/data.json")
            for i in REAL:
                focus(i)
                assert page.evaluate("i=>Math.abs(ox+s*pos13(nodeBy.get(i))[0]-W/2)<1&&Math.abs(oy+s*pos13(nodeBy.get(i))[1]-H/2)<1",i)
                assert page.evaluate("i=>route19(i).length>1 && nodeAllowed19(nodeBy.get(i))",i)
            focus(16395)
            expect(peek).to_contain_text("Hòa hợp nguyên tố" if lang=="vi" else "Harmony of Elements")
            expect(peek).to_contain_text("Tăng 25% hiệu lực Exposure" if lang=="vi" else "25% increased Exposure Effect")
            page.wait_for_function("()=>{let c=document.querySelector('#nodeInfo .artlead canvas');return !!c && [...c.getContext('2d').getImageData(20,20,40,40).data].some((v,i)=>i%4===3&&v>0)}",timeout=50000)
            if lang=="vi":
                q.fill("hoa hop nguyen to")
                expect(L("#nodeList [data-passive-id='16395']")).to_have_count(1)
            focus(9609)
            expect(peek).to_contain_text("66%")
            focus(27417)
            expect(peek).to_contain_text("Explosives Expert" if lang=="en" else "Chuyên gia chất nổ")
            expect(peek.locator(".passivePatch101")).to_contain_text("Prospero's Pact")
            # Explicit path allocation and removal in each weapon scope, without Save.
            def active():
                return page.evaluate("()=>({c:[...selected],w:structuredClone(build.weaponNodes||{}),phase:active16().id})")
            def add_remove(i,scope):
                L("#passiveWeapon19").select_option(scope)
                focus(i)
                before=active()
                peek.locator(".actions button").nth(1).click()
                assert before==active()
                assert page.evaluate("i=>path.length>1&&target===i",i)
                peek.locator("button").last.click()
                after=active()
                assert after["c"]==before["c"] and i in after["w"][scope]
                assert all(after["w"].get(k,[])==before["w"].get(k,[]) for k in ("1","2","3") if k!=scope)
                # Remove only the newly selected point, preserve all other paid nodes/sets.
                peek.locator(".actions button").first.click()
                undo=active()
                assert i not in undo["w"].get(scope,[])
                assert undo["c"]==before["c"]
                assert all(undo["w"].get(k,[])==after["w"].get(k,[]) for k in ("1","2","3") if k!=scope)
                assert set(undo["w"].get(scope,[]))==set(after["w"][scope])-{i}
            add_remove(26821,"1")
            add_remove(16395,"2")
            page.evaluate("()=>switchBuild({...blank(),class:'Duelist',branch:'Master at Arms',nodes:[50042],weaponNodes:{1:[1700],2:[25763]},title:'QA Set3 fixture'})")
            expect(L("#passiveWeapon19 option[value='3']")).not_to_be_disabled()
            add_remove(9609,"3")
            assert page.evaluate("selected.has(50042)&&build.weaponNodes['1'].includes(1700)&&build.weaponNodes['2'].includes(25763)")
            # No Save: reload discards temporary allocations and retains an empty initial draft.
            page.reload(wait_until="domcontentloaded")
            L("#nodeList button").first.wait_for()
            page.wait_for_function("()=>visual15&&rules19&&AtlasPassive101.applied()")
            assert page.evaluate("!selected.has(50042)&&![1,2,3].some(k=>weapons19(String(k)).length)")
            # Seed a disposable browser only. This is not a user profile or an actual saved build.
            stored=page.evaluate("""()=>{const b=blank(),p1={id:'qa101old',label:'Legacy phase 1.0.0',kind:'custom',day:'',data:snap16({...b,class:'Sorceress',branch:'Stormweaver',nodes:[18849,27417],weaponNodes:{1:[1700],2:[25763]}})},p2={id:'qa101new',label:'Alternative phase 1.0.1',kind:'custom',day:'',data:snap16({...b,class:'Sorceress',branch:'Stormweaver',nodes:[39640,9609]})};
                const row={...b,...p1.data,id:900101,title:'QA saved phases',activePhase:p1.id,phases:[p1,p2]};const s=JSON.stringify([row]);localStorage.setItem('poe2-atlas-v1:builds',s);return s}""")
            def load_saved():
                page.goto(url+"#build")
                expect(L("#savedBuild option[value='900101']")).to_have_count(1)
                L("#savedBuild").select_option("900101")
                assert page.evaluate("build.activePhase==='qa101old'&&JSON.stringify([...selected])===JSON.stringify([18849,27417])")
                assert page.evaluate("JSON.stringify(build.weaponNodes)===JSON.stringify({1:[1700],2:[25763]})")
            def stored_unchanged():
                assert page.evaluate("localStorage.getItem('poe2-atlas-v1:builds')")==stored
                assert page.evaluate("JSON.stringify(build.phases[0].data.nodes)===JSON.stringify([18849,27417])")
                assert page.evaluate("JSON.stringify(build.phases[1].data.nodes)===JSON.stringify([39640,9609])")
            load_saved()
            page.goto(url+"#tree")
            L("#treeScope").select_option("common")
            focus(18849)
            expect(peek.locator(".passivePatch101")).to_contain_text("đã bỏ trong 1.0.1" if lang=="vi" else "Removed in 1.0.1")
            assert page.evaluate("!nodeAllowed19(nodeBy.get(18849))&&route19(18849).length===0&&selected.has(18849)")
            focus(27417)
            expect(peek.locator(".passivePatch101")).to_contain_text("Prospero's Pact")
            assert page.evaluate("selected.has(27417)&&!selected.has(9609)&&!selected.has(39640)")
            focus(39640)
            assert page.evaluate("nodeStats19(nodeBy.get(39640)).includes('Chill Magnitude')&&nodeStats19(nodeBy.get(39640)).includes('Shock Chance')")
            stored_unchanged()
            # Read both real stage chips without ever pressing Save.
            page.goto(url+"#build")
            page.wait_for_function("view==='build'")
            expect(L("#phaseStrip [data-phase='qa101new']")).to_be_visible()
            L("#phaseStrip [data-phase='qa101new']").click()
            page.wait_for_function("build.activePhase==='qa101new'")
            assert page.evaluate("JSON.stringify([...selected])===JSON.stringify([39640,9609])")
            stored_unchanged()
            L("#phaseStrip [data-phase='qa101old']").click()
            page.wait_for_function("build.activePhase==='qa101old'")
            assert page.evaluate("build.activePhase==='qa101old'&&JSON.stringify([...selected])===JSON.stringify([18849,27417])")
            stored_unchanged()
            page.reload(wait_until="domcontentloaded")
            load_saved()
            stored_unchanged()
            page.goto(url+"#tree")
            # A fresh branch without a legacy selection cannot allocate it.
            page.evaluate("()=>switchBuild({...blank(),class:'Sorceress',branch:'Stormweaver'})")
            L("#treeScope").select_option("branch")
            focus(18849)
            expect(peek.locator(".actions button")).to_have_count(0)
            # All four old choice identifiers and Abyssal effects still resolve through the real rules.
            assert page.evaluate("rules19.by[15622].options.length===4&&rules19.by[15622].options.every(x=>x.stats.some(s=>s.endsWith('and no base Reservation')))")
            pick("Witch","Abyssal Lich")
            L("#treeScope").select_option("branch")
            focus(23352)
            assert page.evaluate("branch19(nodeBy.get(23352))==='Abyssal Lich'&&nodeName19(nodeBy.get(23352))==='Rupture the Flesh'")
            # Existing Set3 gate unchanged (ordinary Witch cannot use it).
            assert L("#passiveWeapon19 option[value='3']").evaluate("o=>o.disabled")
        # The same actual public guide snapshot must keep its existing total; no new catalogue entries.
        page.goto(url+"#guides")
        expect(L("#count28")).to_be_visible()
        total=len(json.loads(gzip.decompress(raw))["items"])
        assert L("#count28").inner_text()==f"{total} / {total} build"
        coverage=L("#guides [data-coverage]").evaluate_all("els=>Object.fromEntries(els.map(x=>[x.dataset.coverage,x.textContent.split('·').at(-1).trim()]))")
        # Compare the complete guide payload the reader receives, independently of any visible count.
        digest=page.evaluate("""async()=>{let j=await(await fetch('/api/guides28')).json();let raw=new TextEncoder().encode(JSON.stringify(j.items));return [...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(v=>v.toString(16).padStart(2,'0')).join('')}""")
        assert not posts and not errors and not bad,(posts,errors,bad)
        print("PASS",width,lang,"baseline" if baseline else "candidate",metrics,coverage,digest,flush=True)
        return coverage,digest
    finally:
        ctx.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--live-catalogue",action="store_true")
    args=parser.parse_args()
    if args.live_catalogue:
        with urllib.request.urlopen(PUB, timeout=35) as r:
            assert r.geturl()==PUB
            raw=r.read(8_000_001)
        assert len(raw)<=8_000_000
    else:
        raw=(ROOT/"guides28.bin").read_bytes()
    print("catalogue",len(json.loads(gzip.decompress(raw))["items"]),hashlib.sha256(raw).hexdigest(),flush=True)
    handler=functools.partial(Quiet,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                b=p.chromium.launch(executable_path=os.environ.get("ATLAS_CHROME") or None)
                try:
                    url=f"http://127.0.0.1:{server.server_port}/"
                    for width in (390,1440):
                        for lang in ("vi","en"):
                            print("START",width,lang,flush=True)
                            before=exercise(b,url,width,lang,raw,baseline=True)
                            after=exercise(b,url,width,lang,raw)
                            # Do not alter import/completeness counts.
                            assert before==after,(before,after)
                finally:
                    b.close()
        finally:
            server.shutdown()
