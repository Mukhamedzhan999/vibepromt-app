import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { parse, rank, build, segments } from "../static/studio/engine.js";
import {
  fresh,
  ideas,
  search,
  tools,
  modes,
} from "../static/studio/catalog.js";
const require = createRequire(import.meta.url);
globalThis.VibeDesignPresets = require("../static/design-presets.js");
globalThis.VibeProductionPrompts = require("../static/production-prompts.js");
for (const [s, k, m] of [
  [
    "Менде ақ кроссовканың фотосы бар. Камера айналып өтетін 8 секундтық 9:16 жарнама керек. Логотип өзгермесін",
    "video",
    "image",
  ],
  ["создай ролик из фото", "video", "image"],
  ["Reels үшін mountain video", "video", "text"],
  ["Астана суретін жаса", "photo", "text"],
  ["фотоны өңде", "photo", "image"],
  ["edit the video", "video", "video"],
  ["make a cinematic video", "video", "text"],
  ["Қазақстан тарихы, 8 слайд", "presentation", "text"],
  ["сайт жаса", "site", "text"],
  ["8 секундтық дыбыс", "sound", "text"],
]) {
  const x = parse(s);
  assert.equal(x.mode, k, s);
  assert.equal(x.material, m, s);
  assert.ok(rank(x).length, s);
}
const shoe = parse(
  "Менде кроссовканың фотосы бар. Камера айналып өтетін 8 секундтық 9:16 жарнама",
);
const [free, v, r] = rank(shoe);
assert.equal(free.id, "firevideo");
assert.equal(free.price, "free");
assert.equal(v.price, "paid");
assert.equal(v.id, "veo");
assert.equal(shoe.ratio, "9:16");
assert.match(build(shoe, v), /2–6/);
assert.notEqual(build(shoe, v), build(shoe, r));
assert.ok(
  rank({ ...shoe, ratio: "1:1" }).every((t) => t.formats.includes("1:1")),
);
assert.ok(rank({ ...shoe, budget: "free" }).every((t) => t.price !== "paid"));
assert.equal(parse("фото жаса", { mode: "site" }).mode, "site");
assert.deepEqual(segments(17, r), [10, 7]);
assert.equal(search("камера көзге жақындап, басқа қалаға ауысады")[0].id, 12);
for (const idea of ideas)
  assert.ok(
    existsSync(
      new URL("../static/studio/" + idea.id + ".jpg", import.meta.url),
    ),
  );
const trends = JSON.parse(
  readFileSync(new URL("../static/studio/trends.json", import.meta.url)),
);
assert.equal(
  fresh(trends).length,
  trends.length,
  "Check trend dates and metadata",
);
const row = {
  title: "Test",
  source: "https://example.com",
  material: "test",
  platform: "test",
  period: "test",
  region: "test",
  description: "test",
  signal: "test",
  license: "test",
  template: 0,
  checked: "2026-01-01",
};
assert.equal(fresh([row], Date.parse("2026-01-03")).length, 1);
assert.equal(fresh([row], Date.parse("2026-02-01")).length, 0);
let total = 0;
for (const mode of Object.keys(modes).slice(1))
  for (const prompt of ["kk", "ru", "en"])
    for (const tier of ["short", "medium", "full"]) {
      const x = parse("«ӘҒҚҢӨҰҮҺІ»", { mode, prompt, tier });
      assert.ok(rank(x).length, mode);
      for (const t of rank(x)) {
        const s = build(x, t);
        assert.ok(
          s.includes("ӘҒҚҢӨҰҮҺІ") && !s.includes("undefined"),
          mode + " " + t.id,
        );
        total++;
      }
    }
for (const t of tools)
  assert.ok(
    t.url.startsWith("https://") &&
      t.source.startsWith("https://") &&
      t.checked,
  );
console.log(total, "prompt combinations passed");
assert.deepEqual(segments(Infinity, v), []);
assert.equal(rank(parse("100000000 секунд видео")).length, 0);
assert.equal(parse("I want a PPTX presentation").format, "PPTX");
assert.equal(parse("19 секундтық музыка").mode, "music");
assert.ok(build(parse("17 секундтық видео"), r).includes("2 / 2"));

const sample = (raw, opts = {}, model = "gpt") =>
  build(parse(raw, opts), { id: model });
assert.match(
  sample("Қазақстандағы IT стартап туралы 8 слайд презентация"),
  /Клиент пен ұсыныс/,
);
assert.match(
  sample("IT in Kazakhstan 6 pages PPTX", { prompt: "en" }),
  /Practical problem/,
);
assert.match(sample("Coffee shop website", { prompt: "en" }), /menu/);
assert.match(sample("Жеке портфолио сайты"), /автор үлесі/);
assert.match(
  sample("Қазақстан тарихы 8 бет презентация", { tier: "medium" }),
  /1, 3, 5, 7/,
);
assert.match(sample("AI 8 бет PDF", { visual: "short" }), /Фотосыз/);
assert.doesNotMatch(
  sample("AI 8 бет PDF", { visual: "short" }),
  /Unsplash|35–50%/,
);
assert.match(
  sample("Portfolio website", { source: "ai", prompt: "en" }),
  /Generate original AI/,
);
assert.equal(parse("12-slide presentation about the environment").count, 12);
assert.equal(parse("PowerPoint, слайд саны: 17").count, 17);
assert.equal(parse("100 pages PDF", { count: "7" }).count, 7);
assert.match(
  sample("A&B <speaker> PPTX", {}, "claude"),
  /A&amp;B &lt;speaker&gt;/,
);
for (const tier of ["short", "medium", "full"]) {
  for (const format of ["PDF", "PPTX"]) {
    const deck = sample("AI 14 slides", { tier, format, prompt: "en" });
    assert.ok(deck.includes("exactly 14 slides"));
    assert.doesNotMatch(deck, /false|undefined|NaN|true/);
    assert.ok(deck.includes(format));
  }
}
