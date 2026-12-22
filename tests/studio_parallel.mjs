// Run with Node 22+ against a local Flask instance only. Each session has its own JS realm.
import assert from "node:assert/strict";
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from "node:worker_threads";
import { createRequire } from "node:module";
import { parse, rank, build } from "../static/studio/engine.js";

const total = 100;
const url = new URL(process.env.BASE_URL || "http://127.0.0.1:5144/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
if (isMainThread) {
  const gate = new Int32Array(new SharedArrayBuffer(4));
  const sessions = Array.from(
    { length: total },
    (_, id) =>
      new Worker(new URL(import.meta.url), { workerData: { id, gate } }),
  );
  let waiting = 0;
  const reports = await Promise.all(
    sessions.map(
      (worker) =>
        new Promise((resolve, reject) => {
          worker.on("error", reject);
          worker.on("message", (msg) => {
            if (msg === "ready") {
              if (++waiting === total) {
                Atomics.store(gate, 0, 1);
                Atomics.notify(gate, 0);
              }
            } else resolve(msg);
          });
          worker.on("exit", (code) => {
            if (code) reject(Error("Exit " + code));
          });
        }),
    ),
  );
  assert.equal(new Set(reports.map(r=>r.id)).size, total);
  const errors = reports.filter((r) => r.error);
  console.log({
    waiting,
    passed: total - errors.length,
    site: reports.filter((r) => r.site).length,
    generated: reports.reduce((n, r) => n + (r.n || 0), 0),
  });
  if (errors.length) {
    console.error(errors.slice(0, 4));
    process.exitCode = 1;
  }
} else {
  const { id, gate } = workerData;
  const require = createRequire(import.meta.url);
  const prod =
    (globalThis.VibeProductionPrompts = require("../static/production-prompts.js"));
  const site = id % 2 === 0,
    langs = ["kk", "ru", "en"],
    profile = ["short", "medium", "full"];
  const topics = site
    ? [
        "Жеке портфолио сайты",
        "Интернет дүкен сайты",
        "Wedding invitation website",
        "Coffee shop website",
        "Course landing page",
        "SaaS website",
        "Сайт путешествий",
      ]
    : [
        "Қазақстан тарихы",
        "IT әлемі",
        "AI startup pitch deck",
        "Климат және экология",
        "Экономика",
      ];
  const nSlide = [1, 2, 5, 8, 9, 12, 30, 80, 150][Math.floor(id / 2) % 9];
  const topic = topics[Math.floor(id / 2) % topics.length];
  const raw =
    topic +
    (site ? "" : " " + nSlide + "-слайд презентация") +
    " <A&B> #case-" +
    id +
    " ӘҒҚҢӨҰҮҺІ";
  const password = process.env.VIBEAUDIT_PASSWORD;
  const headers = password
    ? {
        authorization:
          "Basic " + Buffer.from("vibeaudit:" + password).toString("base64"),
      }
    : {};
  parentPort.postMessage("ready");
  assert.notEqual(Atomics.wait(gate, 0, 0, 90000), "timed-out");
  url.searchParams.set("session_test",String(id));
  try {
    const res = await fetch(url, {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    });
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /prompt-skills\.js/);
    if (password) assert.ok(res.headers.get("set-cookie"));
    let n = 0;
    for (const tier of profile) {
      const x = parse(raw, {
        prompt: langs[id % 3],
        output: langs[(id + 1) % 3],
        tier,
        source: Math.floor(id / 6) % 2 ? "ai" : "web",
        format: id % 4 === 1 ? "PPTX" : "PDF",
      });
      assert.equal(x.mode, site ? "site" : "presentation");
      if (!site) assert.equal(x.count, nSlide);
      const outputs = new Set();
      for (const t of rank(x)) {
        const text = build(x, t);
        assert.ok(
          text.includes(t.id === "claude" ? "&lt;A&amp;B&gt;" : "<A&B>"),
        );
        assert.ok(text.includes("#case-" + id + " ӘҒҚҢӨҰҮҺІ"));
        assert.ok(!/undefined|NaN|false|true|\[object Object\]/.test(text));
        assert.ok(text.match(/#[a-f0-9]{6}\b/gi)?.length === 5);
        if (!site) assert.ok(text.includes(x.format));
        if (tier === "short" || x.source === "ai")
          assert.ok(!text.includes("Unsplash"));
        else assert.ok(text.includes("Unsplash"));
        if (!site && tier === "medium")
          assert.ok(
            text.includes(
              Array.from(
                { length: Math.ceil(x.count / 2) },
                (_, i) => i * 2 + 1,
              ).join(", "),
            ),
          );
        if (site && tier === "full") assert.ok(text.includes("1440"));
        if (t.id === "claude")
          assert.match(text, /^<project>[\s\S]*<\/project>$/);
        outputs.add(text);
        n++;
      }
      assert.equal(outputs.size, site ? 4 : 3);
    }
    const audit = site
      ? {
          source_url: "https://example.org",
          site_pages: {
            pages: [
              {
                title: topic,
                excerpt: "Sample case",
                url: "https://example.org/work",
              },
            ],
          },
        }
      : {
          pages: 8,
          evidence: {
            editorial: {
              title: topic,
              pages: [{ heading: "Sample case", facts: ["2026"] }],
            },
          },
        };
    for (const model of ["claude", "gemini", "chatgpt"]) {
      const response = prod.build({
        audit,
        kind: site ? "site" : "presentation",
        model,
        tier: "full",
        language: langs[id % 3],
        source: id % 4 < 2 ? "web" : "ai",
      });
      assert.ok(response.includes("Sample case"));
      assert.ok(!response.includes("undefined"));
      n++;
    }
    parentPort.postMessage({ id, site, n });
  } catch (e) {
    parentPort.postMessage({ id, error: e.stack.slice(0, 500) });
  }
}
