"""Fast, deterministic CI smoke test for DeskPet 5.2.

Verifies:
1. app/world-sim.html boots cleanly with zero page errors.
2. Simulation ticks run cleanly across all four seasons (spring, summer, autumn, winter).
3. Save/load round-trip and corrupted-save fallback work without errors.
4. app/world-view.html boots cleanly and renders frames from world-sim with zero page errors.
"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SIM_URL = (ROOT / "app" / "world-sim.html").as_uri()
VIEW_URL = (ROOT / "app" / "world-view.html").as_uri()
PANEL_URL = (ROOT / "app" / "panel.html").as_uri()

MOCK_IO = (
    "window.__q={};window.__out=[];"
    "window.deskIO={on:(c,f)=>{__q[c]=f},send:(c,...a)=>{__out.push([c,...a])}};"
)

SCREENS = [
    {
        "id": 1,
        "b": {"x": 0, "y": 0, "width": 1512, "height": 982},
        "x0": 0,
        "x1": 1512,
        "y0": 38,
        "y1": 982,
        "top": 38,
        "fl": 982,
        "cm": 50,
        "primary": True,
    },
    {
        "id": 2,
        "b": {"x": 1512, "y": 0, "width": 1920, "height": 1080},
        "x0": 1512,
        "x1": 3432,
        "y0": 25,
        "y1": 1080,
        "top": 25,
        "fl": 1080,
        "cm": 40,
        "primary": False,
    },
]

ODDS = {
    "wP": 35,
    "wT": 12,
    "wB": 25,
    "wO": 18,
    "wS": 10,
    "pj": 60,
    "pc": 40,
    "pt": 15,
    "pb": 50,
    "pm": 85,
    "wk": 3.5,
    "ch": 70,
}


def main() -> int:
    errors: list[str] = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            # 1. Boot world-sim and exercise all 4 seasons + save/load
            sim = browser.new_page()
            sim.on("pageerror", lambda e: errors.append(f"sim pageerror: {e}"))
            sim.goto(SIM_URL)

            result = sim.evaluate(
                """([screens, odds]) => {
                    const w = __w;
                    w.OC.set(odds);
                    w.screens(screens);
                    w.reset('none');
                    w.plantOne('cabbage');
                    w.arrive(0, 500);

                    const frameSamples = {};
                    for (const season of ['spring', 'summer', 'autumn', 'winter']) {
                        w.Se.call(season);
                        for (let i = 0; i < 60; i++) w.tick(1 / 30);
                        const f = w.frame();
                        frameSamples[season] = f;
                    }

                    const saved = JSON.parse(JSON.stringify(w.save()));
                    const seasonBefore = JSON.stringify(w.Se.save());
                    w.Se.load(JSON.parse(seasonBefore));
                    const seasonAfter = JSON.stringify(w.Se.save());

                    // Corrupted season payloads should recover cleanly
                    let badRecovered = true;
                    for (const bad of [null, 5, {k: 'x'}, {k: 'winter', ph: 'zz', t: 1, T: 2}, {k: 'winter', ph: 'on', t: NaN, T: 9}]) {
                        w.Se.load(bad);
                        if (w.Se.k || w.Se.ph !== 'calm') badRecovered = false;
                    }

                    return {
                        clk: w.get().clk,
                        plants: w.get().plants.length,
                        seasonRoundTrip: seasonBefore === seasonAfter,
                        badRecovered,
                        savedKeys: Object.keys(saved),
                        sampleFrame1: frameSamples.winter['1'] || frameSamples.winter[1],
                    };
                }""",
                [SCREENS, ODDS],
            )

            assert result["clk"] > 0, f"Simulation clock did not advance: {result}"
            assert result["plants"] >= 1, f"Expected planted cabbage: {result}"
            assert result["seasonRoundTrip"], "Season save/load round-trip mismatch"
            assert result["badRecovered"], "Corrupted season payload did not recover cleanly"
            assert result["sampleFrame1"], "Missing frame payload for screen 1"

            # 2. Boot world-sim with IPC mock + corrupted save fallback
            sim_io = browser.new_page()
            sim_io.on("pageerror", lambda e: errors.append(f"sim_io pageerror: {e}"))
            sim_io.add_init_script(MOCK_IO)
            sim_io.goto(SIM_URL)
            io_res = sim_io.evaluate(
                """async ([screens, odds]) => {
                    __q.init({
                        screens,
                        rm: {},
                        rule: {},
                        odds,
                        pace: 1,
                        lively: 1,
                        text: '',
                        season: true,
                        snow: 'mid',
                        allday: false,
                        world: { v: 999, plants: 'corrupted' },
                        baks: [null, null],
                    });
                    for (let i = 0; i < 15; i++) {
                        __q.tick(700, 500);
                        await new Promise(r => setTimeout(r, 4));
                    }
                    const frames = __out.filter(x => x[0] === 'frame');
                    const errs = __out.filter(x => x[0] === 'err');
                    return { frames: frames.length, errs };
                }""",
                [SCREENS, ODDS],
            )
            assert io_res["frames"] > 0, f"No frames emitted via IPC: {io_res}"
            assert not io_res["errs"], f"IPC errors emitted: {io_res['errs']}"

            # 3. Boot world-view and feed a frame from world-sim
            view = browser.new_page(viewport={"width": 1512, "height": 944})
            view.on("pageerror", lambda e: errors.append(f"view pageerror: {e}"))
            view.add_init_script(MOCK_IO)
            view.goto(VIEW_URL)
            view.evaluate(
                """([origin, frame]) => {
                    __q.origin(origin);
                    __q.frame(frame);
                }""",
                [
                    {"x": 0, "y": 38, "w": 1512, "h": 944, "z": 1},
                    result["sampleFrame1"],
                ],
            )
            view.wait_for_timeout(150)

            # 4. Boot control panel and verify all 6 tabs render with zero page errors
            panel = browser.new_page(viewport={"width": 880, "height": 640})
            panel.on("pageerror", lambda e: errors.append(f"panel pageerror: {e}"))
            panel.add_init_script(
                """
                window.__pnCalls = [];
                window.pn = {
                    get: async () => ({
                        page: 'now',
                        rest: false,
                        hidden: false,
                        season: true,
                        size: 1,
                        pace: 1,
                        lively: 1,
                        snow: 'mid',
                        allday: false,
                        login: false,
                        text: 'test',
                        rm: { fe: 60, hive: 300, veg: 60, shell: 60 },
                        rule: { spring: 25, summer: 25, autumn: 25, winter: 25 },
                        odds: { wP: 35, wT: 12, wB: 25, wO: 18, wS: 10 },
                        draws: {},
                        w3: {},
                        screens: [{ id: 1, name: '屏幕 1', on: true, last: true }],
                        info: { E: { veg: 1, snail: 1, crow: 1, pool: 1, sun: 1, worm: 1, bee: 1, rain: 1, frog: 1, hop: 1, snd: 0 }, can: {}, now: [], se: { k: 'winter', ph: 'on', left: 300, len: 600, w: true } },
                        def: { rule: { spring: 25, summer: 25, autumn: 25, winter: 25 }, odds: { wP: 35, wT: 12, wB: 25, wO: 18, wS: 10 } }
                    }),
                    set: (...a) => window.__pnCalls.push(['set', ...a]),
                    act: (...a) => window.__pnCalls.push(['act', ...a]),
                    on: () => {}
                };
                """
            )
            panel.goto(PANEL_URL)
            panel.wait_for_selector("#nv button")
            for tab in ["now", "who", "do", "odd", "luck", "etc"]:
                panel.click(f'#nv button[data-pg="{tab}"]')
                panel.wait_for_selector("#ct h1")

        finally:
            browser.close()

    if errors:
        print("SMOKE TEST FAILED with page errors:", file=sys.stderr)
        for err in errors:
            print(" -", err, file=sys.stderr)
        return 1

    print("SMOKE TEST PASSED:", json.dumps({
        "clk": round(result["clk"], 2),
        "plants": result["plants"],
        "ipc_frames": io_res["frames"],
    }))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
