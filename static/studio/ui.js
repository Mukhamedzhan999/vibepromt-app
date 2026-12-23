import {
  modes,
  ideas,
  tools,
  styles,
  search,
  tr,
  fresh,
  languages,
  texts,
} from "./catalog.js";
import { parse, rank, build, segments } from "./engine.js";
const q = (id) => document.getElementById(id),
  root = q("studio"),
  nav = q("studio-nav"),
  modal = q("studio-modal"),
  L = (s) => tr(s, uiLanguage());
const safe = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icons = {
  settings:
    "M4 7h7m4 0h5M4 17h3m4 0h9M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  folder: "M3 6V4h7l2 3h9v13H3V6Z",
  auto: "M10 4l2.5 7L19 13l-6.5 2-2.5 7-2-7-6-2 6-2zM19 2v6m-3-3h6",
  photo: "M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 7M9 8h.1",
  video: "M3 6h12v12H3zM15 10l6-3v10l-6-3",
  site: "M3 4h18v16H3zM3 9h18M7 6.5h.1",
  presentation: "M2 4h20M4 5v11h16V5M12 16v5m-4 0 4-4 4 4",
  more: "M5 12h.2m6.8 0h.2m6.8 0h.2",
  close: "M6 6l12 12M6 18 18 6",
  play: "M7 4l13 8-13 8z",
  pause: "M8 5v14M16 5v14",
  back: "M20 12H4m7-7-7 7 7 7",
  copy: "M9 9h11v12H9zM5 15H3V3h11v2",
  go: "M5 12h14m-6-6 6 6-6 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
};
const icon = (k) =>
  icons[k]
    ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (k === "more" ? 3 : 1.7) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      icons[k] +
      '"/></svg>'
    : "";
const btn = (a, label, k = "", cls = "", attr = "") =>
  '<button type="button" data-do="' +
  a +
  '" class="' +
  cls +
  '" ' +
  attr +
  ">" +
  icon(k) +
  label +
  "</button>";
const ib = (a, k, label) =>
  btn(
    a,
    "",
    k,
    "square",
    'aria-label="' + L(label) + '" title="' + L(label) + '"',
  );
const opts = (entries, value) =>
  Object.entries(entries)
    .map(
      ([id, name]) =>
        '<option value="' +
        safe(id) +
        '" ' +
        (value === id ? "selected" : "") +
        ">" +
        safe(L(name)) +
        "</option>",
    )
    .join("");
const sel = (key, title, entries, value) =>
  "<label>" +
  L(title) +
  '<select id="vp-' +
  key +
  '" data-key="' +
  key +
  '">' +
  opts(entries, value) +
  "</select></label>";
const lang = { kk: "Қазақша", ru: "Русский", en: "English" },
  auto = "Авто|Авто|Auto",
  none = "Нақтыланбаған|Не уточнено|Unconfirmed",
  projects = "Менің жобаларым|Мои проекты|My projects",
  about = "Жоба туралы|О проекте|About",
  gallery = "Дайын үлгілер|Шаблоны|Templates",
  again = "Қайта жасау|Создать заново|Regenerate",
  copy = "Көшіру|Копировать|Copy";
const reason = {
  firevideo:
    "Мәтіннен немесе фотодан 5 секундтық клиптер жасайды. Күндік лимит бар.|Создаёт пятисекундные клипы из текста или фото. Есть дневной лимит.|Creates five-second clips from text or an image, subject to daily limits.",
  veo: "Фото немесе мәтіннен видео мен дыбысты бірге жасайды.|Создаёт видео со звуком из фото или текста.|Creates video with audio from an image or text.",
  runway:
    "Кадрдағы қозғалыс пен камера бағытын мәтінмен басқаруға болады.|Движение и направление камеры задаются словами.|Direct subject and camera motion in words.",
  edit: "Бастапқы видеодағы бөліктерді өңдейді.|Меняет детали исходного видео.|Edits elements of existing footage.",
  gptimg:
    "Сипаттамадан сурет жасайды және фотоны өңдейді.|Рисует по описанию и редактирует фото.|Generates and edits images from instructions.",
  fire: "Фотодағы бөлшектерді мәтінмен өзгертуге болады.|Позволяет менять детали по описанию.|Adjust image details using text.",
  gpt: "Мазмұн мен құрылымды бірге жоспарлайды.|Помогает собрать структуру и содержание.|Plans structure and content together.",
  claude:
    "Мәтін мен кодты жеке жұмыс аймағында өңдейді.|Позволяет доработать текст и код в отдельной области.|Refine text and code in a dedicated workspace.",
  gemini:
    "Canvas ішінде слайд, құжат пен кодты өңдейді.|В Canvas можно править слайды, текст и код.|Edit slides, documents and code in Canvas.",
  v0: "Интерактивті веб-интерфейс құрастырады.|Создаёт интерактивный веб-интерфейс.|Builds interactive web interfaces.",
  music:
    "Сипаттамадан музыка жасайды.|Пишет музыку по описанию.|Composes music from a description.",
  sound:
    "Дыбыстың ұзақтығын баптауға болады.|Можно задать длительность эффекта.|Set a duration for a sound effect.",
  mesh: "Мәтін не сурет негізінде көлемді модель жасайды.|Строит 3D-модель из текста или картинки.|Builds a 3D model from text or an image.",
};
function badge(t) {
  const label =
    t.price === "free"
      ? "Тегін · лимит бар|Бесплатно · есть лимит|Free · limits apply"
      : t.price === "paid"
        ? "Ақылы|Платно|Paid"
        : none;
  return (
    '<span class="vp-price ' +
    (t.price || "unknown") +
    '">' +
    L(label) +
    "</span>"
  );
}
let continuation;
function confirmPaid(t, run) {
  continuation = run;
  dialog(
    "Бұл ақылы AI құралы|Это платный AI-инструмент|This AI tool is paid",
    "<p><strong>" +
      t.name +
      "</strong></p><p>" +
      L(
        "Промптты көру тегін. Бұл сервисте генерация үшін ақы алынуы мүмкін. Жалғастырасыз ба?|Просмотр промпта бесплатный. Сервис может взимать плату за генерацию. Продолжить?|Viewing the prompt is free. The provider may charge for generation. Continue?",
      ) +
      '</p><div class="vp-row">' +
      btn("close", L("Жоқ, қайту|Нет, вернуться|Go back")) +
      btn(
        "acceptPaid",
        L("Иә, жалғастыру|Да, продолжить|Continue"),
        "",
        "cta",
      ) +
      "</div>",
  );
}
function limits(t) {
  return [
    t.seconds
      ? t.seconds.length < 5
        ? t.seconds.join("/") + " s"
        : t.seconds[0] + "–" + t.seconds.at(-1) + " s"
      : "",
    t.formats?.join(", "),
    t.price === "free"
      ? L("Лимит тарифке байланысты|Лимит зависит от тарифа|Plan limits apply")
      : t.price === "paid"
        ? L("Ақылы|Платно|Paid")
        : L(none),
  ]
    .filter(Boolean)
    .join(" / ");
}
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
}
const drafts = read("vp-drafts-v1", {}),
  state = document.body.dataset;
let modeId = Object.hasOwn(modes, preferences.studioMode)
    ? preferences.studioMode
    : "auto",
  d = drafts[modeId] || {},
  result = null,
  preview = 0,
  rows = [],
  dirty = false;
let reading = false;
function store() {
  if (reading) return;
  drafts[modeId] = d;
  try {
    localStorage.setItem("vp-drafts-v1", JSON.stringify(drafts));
  } catch {
    if (q("vp-status"))
      q("vp-status").textContent = L(
        "Жоба сақталмады|Не удалось сохранить|Not saved",
      );
  }
}
function spec() {
  return parse(d.raw || "", {
    ...d,
    mode: modeId,
    prompt: preferences.promptLang || uiLanguage(),
    output:
      preferences.outputLang ||
      (/ағылшынша|на английском|in english|орысша|на русском|in russian|қазақша|на казахском|in kazakh/i.test(
        d.raw || "",
      )
        ? undefined
        : uiLanguage()),
  });
}
const backLabel = "Артқа|Назад|Back";
function backButton(a = "previous") {
  return btn(
    a,
    "",
    "back",
    "square vp-back",
    'aria-label="' + L(backLabel) + '"',
  );
}
const routes = [
  "home",
  "ideas",
  "tools",
  "audit",
  "academic",
  "result",
  "legacy",
];
const route = () => location.hash.slice(2);
const stack = window.history;
stack.scrollRestoration = "manual";
function record(page) {
  if (route() === page) return;
  stack.replaceState(
    { ...stack.state, y: scrollY, query: q("vp-search")?.value },
    "",
  );
  stack.pushState({ internal: true }, "", "#/" + page);
}
function previous() {
  if (stack.state?.internal) stack.back();
  else {
    stack.replaceState({}, "", "#/home");
    navigate("home");
  }
}
function restore() {
  const page = route();
  if (q("settings-dialog").open) q("settings-dialog").close();
  if (page === "projects" || page === "settings") {
    if (!root.children.length) navigate("home");
    if (page === "projects") history();
    else q("open-settings").click();
    return;
  }
  if (page === "legacy" && q("brief-text").value) {
    if (modal.open) modal.close();
    root.hidden = true;
    showBrief();
    navbar();
  } else if (page === "result" && result && !dirty) {
    navigate("home");
    showResult();
  } else {
    const target = routes.slice(0, 5).includes(page) ? page : "home";
    if (target !== page) stack.replaceState({}, "", "#/home");
    navigate(target);
    if (target === "ideas" && stack.state?.query) {
      q("vp-search").value = stack.state.query;
      grid();
    }
  }
  window.scrollTo({ top: stack.state?.y || 0, behavior: "instant" });
}
function showResult() {
  state.page = "result";
  navbar();
  display();
  window.scrollTo({ top: 0, behavior: "instant" });
}
window.addEventListener("popstate", restore);
q("settings-dialog").addEventListener("close", () => {
  if (route() === "settings") previous();
});
modal.addEventListener("close", () => {
  if (route() === "projects" && !modal.open) previous();
});
function navbar() {
  const page = state.page;
  nav.innerHTML =
    '<div class="vp-bar">' +
    btn(
      "home",
      '<b class="vp-logo"><svg viewBox="0 0 32 32" width="29" height="29" aria-hidden="true"><path fill="currentColor" d="M1 5h8l7 15L23 5h8L20 28h-8zM12 5h8l-4 9z"/></svg></b>VibePrompt',
      "",
      "wordmark",
    ) +
    "<nav>" +
    Object.entries({
      home: "Студия|Студия|Studio",
      ideas: "Үлгілер|Шаблоны|Templates",
      tools: "AI құралдары|AI-инструменты|AI tools",
      audit: "Тексеру|Проверка|Review",
    })
      .map(([k, v]) =>
        btn(
          k,
          L(v),
          "",
          k === page ? "here" : "",
          k === page ? 'aria-current="page"' : "",
        ),
      )
      .join("") +
    '</nav><div class="vp-actions">' +
    btn(
      "projects",
      "<span>" + L("Жобаларым|Мои проекты|My projects") + "</span>",
      "folder",
      "",
      'aria-label="' + L(projects) + '"',
    ) +
    '<select id="vp-lang" aria-label="' +
    L("Тіл|Язык|Language") +
    '">' +
    opts({ kk: "ҚАЗ", ru: "РУС", en: "ENG" }, uiLanguage()) +
    "</select>" +
    ib("settings", "settings", "Баптаулар|Настройки|Settings") +
    "</div></div>";
  const trail = q("vp-trail") || document.createElement("div");
  trail.id = "vp-trail";
  trail.innerHTML =
    page === "home"
      ? ""
      : backButton() +
        "<span>" +
        L(
          {
            ideas: gallery,
            tools: "AI құралдары|AI-инструменты|AI tools",
            academic: about,
            audit: "Тексеру|Проверка|Review",
            result: "Промпт|Промпт|Prompt",
            legacy: projects,
          }[page] || projects,
        ) +
        "</span>";
  if (page !== "home") {
    trail.append(motionButton);
    setMotion();
  }
  if (!trail.isConnected) {
    root.before(trail);
    trail.onclick = action;
  }
}
function navigate(page) {
  state.screen = page;
  if (modal.open) modal.close();
  stop();
  document.body.classList.remove("brief-mode");
  view(page, { scroll: false });
  root.hidden = !["home", "ideas", "tools"].includes(page);
  root.innerHTML = "";
  navbar();
  if (page === "home") home();
  if (page === "audit" && q("audit").classList.contains("chrome-only"))
    chrome.open = true;
  if (page === "ideas") {
    root.innerHTML =
      "<h1>" +
      L(rows.length ? "Трендтер|Тренды|Trends" : gallery) +
      '</h1><input type="search" id="vp-search" placeholder="' +
      L(
        "Мысалы, камера көзге жақындап, қалаға ауысады|Например, переход через глаз в город|Try a transition through an eye into a city",
      ) +
      '" aria-label="' +
      L(gallery) +
      '">' +
      (rows.length
        ? '<select aria-label="Region" id="vp-region">' +
          opts(
            {
              "": "Барлығы|Все|All",
              ...Object.fromEntries(rows.map((r) => [r.region, r.region])),
            },
            "",
          ) +
          "</select>"
        : "") +
      '<div id="vp-grid"></div>';
    grid();
  }
  if (page === "tools")
    root.innerHTML =
      "<h1>" +
      L("AI құралдары|AI-инструменты|AI tools") +
      '</h1><div class="vp-tools">' +
      [...tools]
        .sort((a, b) => Number(b.price === "free") - Number(a.price === "free"))
        .map(
          (t) =>
            "<article><h2>" +
            t.name +
            "</h2>" +
            badge(t) +
            "<p>" +
            L(reason[t.id]) +
            "</p><p>" +
            t.input.map((i) => L(materials[i])).join(", ") +
            " → " +
            t.modes.map((m) => L(modes[m])).join(", ") +
            "</p><p>" +
            limits(t) +
            "</p><small>" +
            L("Баға|Цена|Price") +
            " — " +
            (t.price === "free"
              ? L("Тегін лимит|Бесплатный лимит|Free allowance")
              : t.price
                ? L("Ақылы|Платно|Paid")
                : L(none)) +
            "<br>" +
            L("Өңір|Регион|Region") +
            " — " +
            L(none) +
            "<br>" +
            t.checked +
            (t.pricing
              ? '<br><a href="' +
                t.pricing +
                '" target="_blank" rel="noopener">' +
                L("Тарифтер|Тарифы|Pricing") +
                "</a>"
              : "") +
            '</small><div class="vp-row"><a href="' +
            t.source +
            '" target="_blank" rel="noopener">' +
            L("Дереккөз|Источник|Source") +
            '</a><a href="' +
            t.url +
            '" target="_blank" rel="noopener">' +
            L("Ашу|Открыть|Open") +
            "</a></div></article>",
        )
        .join("") +
      "</div>";
  window.scrollTo(0, 0);
}
const materials = {
  text: "Мәтін|Текст|Text",
  image: "Дайын фото|Готовое фото|Source image",
  video: "Дайын видео|Готовое видео|Existing video",
};
const examples = {
  auto: "Алматыдағы шағын кофеханаға арналған күзгі жарнама. Терезе сыртында жаңбыр, үстелде буы бұрқыраған кофе. Instagram үшін тік видео керек.|Осенняя реклама кофейни в Алматы. За окном дождь, на столе дымится кофе. Нужен вертикальный ролик для Instagram.|Create a vertical Instagram ad for an Almaty café in autumn, with rain on the window and steam rising from a cup.",
  site: "Фотограф портфолиосына галереясы мен брондау формасы бар сайт керек.|Сайт фотографа с галереей и бронированием съёмки.|A photographer’s portfolio with a gallery and a booking form.",
  presentation:
    "Қазақстан тарихы туралы 8 слайд. Негізгі оқиғаларды хронологиямен көрсетіп, тарихи фотолар қос.|8 слайдов об истории Казахстана с хронологией и архивными снимками.|Eight slides on Kazakhstan’s history with a timeline and archival photos.",
  video:
    "Камера ақ кроссовканы айналып өтетін 8 секундтық жарнама. Фон қызыл, жарық жұмсақ.|Реклама на 8 секунд с облётом белых кроссовок на красном фоне. Мягкий свет.|An eight-second orbit shot around white sneakers against red, with soft light.",
  photo:
    "Таңғы тұман арасындағы Көлсай көлі. Көл бетінде тау шағылысады. Кең бұрышпен түсірілген табиғи фото.|Озеро Кольсай в утреннем тумане, горы отражаются в воде. Широкоугольная фотография.|Wide-angle photograph of Lake Kolsai at dawn, mountains reflected in the misty water.",
};
const signal = document.createElement("div");
signal.id = "vp-signal";
signal.setAttribute("aria-hidden", "true");
nav.before(signal);
let paused = read("vp-signal-paused", false) === true;
const motionButton = document.createElement("button");
motionButton.id = "vp-motion";
motionButton.type = "button";
motionButton.dataset.do = "motion";
function setMotion() {
  signal.classList.toggle("still", paused);
  const control = motionButton;
  control.innerHTML = icon(paused ? "play" : "pause");
  control.setAttribute(
    "aria-label",
    L(
      paused
        ? "Фонды қозғалту|Запустить анимацию фона|Play background animation"
        : "Фон қозғалысын тоқтату|Остановить анимацию фона|Pause background animation",
    ),
  );
}
function home() {
  const example = L(
    examples[modeId] ||
      "Алматыдағы кітап жәрмеңкесіне арналған " +
        L(modes[modeId]).toLowerCase() +
        ". Жастарға жаңа кітаптарды таныстыру керек.|Книжная ярмарка в Алматы. Познакомьте молодых читателей с новинками.|An Almaty book fair introducing new releases to young readers.",
  );
  root.innerHTML =
    '<div class="horizon"><div class="vp-create"><h1>' +
    L(
      "Идеядан дайын промптқа|От идеи до готового промпта|From idea to ready-to-use prompt",
    ) +
    "</h1><p>" +
    L(
      "Ойыңызды жазыңыз. Біз AI құралын ұсынып, оған арналған нұсқауды дайындаймыз.|Опишите задумку. Мы подберём AI-инструмент и напишем для него промпт.|Describe your idea. We’ll match it to an AI tool and write the prompt for you.",
    ) +
    '</p><div class="vp-editor"><div class="vp-row vp-modes">' +
    Object.keys(modes)
      .slice(0, 5)
      .map((k) =>
        btn(
          "mode:" + k,
          L(modes[k]),
          k,
          "",
          'aria-pressed="' + (modeId === k) + '"',
        ),
      )
      .join("") +
    btn(
      "more",
      L(
        Object.keys(modes).indexOf(modeId) > 4
          ? modes[modeId]
          : "Тағы|Ещё|More",
      ),
      "more",
      "",
      'aria-pressed="' + (Object.keys(modes).indexOf(modeId) > 4) + '"',
    ) +
    '</div><textarea id="vp-text" maxlength="5000" aria-label="' +
    L("Идея|Идея|Idea") +
    '" placeholder="' +
    safe(
      L("Мысалы, |Например, |For example, ") +
        (modeId === "auto"
          ? L(
              "Алматыдағы кофеханаға күзгі көңіл күй сыйлайтын қысқа видео керек.|Нужен короткий осенний ролик для кофейни в Алматы.|A short autumn video for a café in Almaty.",
            )
          : example),
    ) +
    '">' +
    safe(d.raw) +
    '</textarea><div class="vp-bottom">' +
    '<div class="start-tools">' +
    ib(
      "options",
      "settings",
      "Промпт баптаулары|Настройки промпта|Prompt settings",
    ) +
    btn("example", L("Мысал қосу|Вставить пример|Try an example"), "auto") +
    "</div>" +
    btn(
      "generate",
      L("Промпт жасау|Создать промпт|Create prompt"),
      "go",
      "cta",
    ) +
    '</div></div><div role="status" id="vp-status"></div></div></div><section id="vp-output" hidden></section><div class="vp-between collection"><h2>' +
    L(gallery) +
    "</h2>" +
    btn("ideas", L("Барлық үлгі|Все шаблоны|All templates"), "go") +
    '</div><div id="vp-grid"></div><section class="spotlight"><div><h2>' +
    L(
      "Үлгі қалай жұмыс істейді?|Как работает шаблон?|How does a template work?",
    ) +
    "</h2><p>" +
    L(
      "Көріністі таңдаңыз да, өз өніміңізді сипаттаңыз. Камера қозғалысы мен жарық туралы нұсқаулар промптқа автоматты түрде қосылады.|Выберите сцену и опишите свой продукт. Мы добавим указания по движению камеры и освещению.|Choose a scene and describe your product. We’ll add camera and lighting directions to the prompt.",
    ) +
    '</p></div><div id="vp-stage"></div></section><details><summary>' +
    L("Қалай жұмыс істейді?|Как это работает?|How does it work?") +
    "</summary><p>" +
    L(
      "Идеяны жазыңыз немесе үлгіні бейімдеңіз. Промптты көшіріп, құралға өзіңіз қойыңыз. Файлдар автоматты жіберілмейді. Жобалар осы браузерде сақталады.|Выберите пример или опишите идею. Вставьте промпт в выбранный сервис сами. Файлы не передаются автоматически. Проекты хранятся в браузере.|Write an idea or adapt an example. Paste the prompt into the chosen tool. Files are never sent automatically. Projects stay in this browser.",
    ) +
    "</p></details>";
  root.querySelector(".horizon").prepend(motionButton);
  setMotion();
  q("vp-text").dataset.example = example;
  stage();
  grid();
  root.querySelector(".collection h2").after(q("vp-filters"));
  if (["site", "presentation"].includes(modeId)) {
    const buttons = [
      ...document.querySelectorAll('[data-starter-kind="' + modeId + '"]'),
    ];
    q("vp-text").insertAdjacentHTML(
      "afterend",
      '<div class="vp-row vp-samples">' +
        buttons
          .map((el) =>
            btn("starter:" + el.dataset.starter, safe(el.textContent)),
          )
          .join("") +
        "</div>",
    );
  }
  if (result && !dirty)
    q("vp-status").innerHTML = btn(
      "resume",
      L("Нәтижені ашу|Открыть результат|View result"),
      "go",
    );
  if (dirty) stale();
}
let endFraming;
function stop() {
  endFraming?.();
  endFraming = null;
  document.querySelectorAll("#studio video").forEach((v) => {
    v.pause();
    v.parentElement
      ?.querySelector(".square")
      ?.setAttribute("aria-pressed", "false");
  });
}
function stage() {
  stop();
  const i = ideas[preview];
  q("vp-stage").innerHTML =
    '<div class="vp-media">' +
    (preview
      ? picture(i)
      : '<video muted loop playsinline preload="none" poster="/static/studio/shoe.jpg" aria-label="360°"></video>' +
        ib("play", "play", "Ойнату / тоқтату|Играть / пауза|Play or pause")) +
    '</div><div class="vp-between"><strong>' +
    L(i.title) +
    "</strong>" +
    btn("use:" + i.id, L("Қолдану|Применить|Apply"), "", "secondary") +
    "</div>";
  q("vp-stage").insertAdjacentHTML(
    "beforeend",
    '<div class="vp-cycle">' +
      ib(
        "cycle:-1",
        "left",
        "Алдыңғы үлгі|Предыдущий пример|Previous example",
      ) +
      ib("cycle:1", "right", "Келесі үлгі|Следующий пример|Next example") +
      "</div>",
  );
  const v = q("vp-stage").querySelector("video");
  if (v) {
    v.onpause = () => (v.nextElementSibling.innerHTML = icon("play"));
    v.onplay = () => (v.nextElementSibling.innerHTML = icon("pause"));
    v.onerror = () => {
      v.nextElementSibling.remove();
      v.outerHTML = picture(i);
    };
    const play = () => {
      if (
        !matchMedia("(prefers-reduced-motion: reduce),(hover:none)").matches &&
        v.paused
      )
        toggle();
    };
    v.parentElement.onmouseenter = play;
    v.nextElementSibling.onfocus = (e) => {
      if (e.target.matches(":focus-visible")) play();
    };
    v.parentElement.onmouseleave = stop;
    v.nextElementSibling.onblur = stop;
  }
}
function toggle() {
  const v = root.querySelector("video");
  if (!v) return;
  if (!v.paused) return stop();
  stop();
  if (!v.src) v.src = "/static/studio/orbit.mp4";
  v.muted = true;
  v.play()
    .then(() => v.nextElementSibling?.setAttribute("aria-pressed", "true"))
    .catch(stop);
}
function picture(i) {
  return (
    '<img loading="' +
    (i.id < 4 ? "eager" : "lazy") +
    '" src="/static/studio/' +
    i.id +
    '.jpg" alt="' +
    L(i.subject) +
    '">'
  );
}
function movingPreview() {
  for (const item of ideas.filter((i) => i.mode !== "photo" && i.id !== 0)) {
    const card = q("vp-grid").querySelector('[data-do="use:' + item.id + '"]');
    if (!card) continue;
    const wrap = document.createElement("div");
    wrap.className = "moving";
    card.replaceWith(wrap);
    wrap.append(card);
    wrap.insertAdjacentHTML(
      "beforeend",
      ib("demo", "play", "Кадр қозғалысын көру|Движение кадра|Preview framing"),
    );
    const control = wrap.lastElementChild;
    let motion;
    function reset() {
      motion?.cancel();
      motion = null;
      control.innerHTML = icon("play");
      control.setAttribute("aria-pressed", "false");
    }
    function play() {
      if (motion) return;
      stop();
      const image = card.querySelector("img");
      if (!image) return;
      const frames =
        item.id === 2
          ? ["scale(1.18) translateY(6%)", "scale(1.36) translateY(-8%)"]
          : item.id === 10
            ? ["scale(1.48)", "scale(1)"]
            : item.id === 9
              ? ["scale(1.25) translateX(9%)", "scale(1.25) translateX(-9%)"]
              : ["scale(1)", "scale(1.24)"];
      motion = image.animate(
        frames.map((transform) => ({ transform })),
        {
          duration: 3400,
          easing: "ease-in-out",
          direction: "alternate",
          iterations: 2,
        },
      );
      motion.onfinish = reset;
      control.setAttribute("aria-pressed", "true");
      control.innerHTML = icon("pause");
      endFraming = reset;
    }
    control.onclick = (e) => {
      e.stopPropagation();
      motion ? reset() : play();
    };
    if (
      matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)")
        .matches
    ) {
      card.onmouseenter = play;
      wrap.onmouseleave = reset;
      card.onfocus = () => {
        if (card.matches(":focus-visible")) play();
      };
      card.onblur = reset;
    }
  }
  const tile = q("vp-grid").querySelector('[data-do="use:0"]');
  if (!tile) return;
  const wrap = document.createElement("div");
  wrap.className = "moving";
  tile.replaceWith(wrap);
  wrap.append(tile);
  wrap.insertAdjacentHTML(
    "beforeend",
    ib(
      "demo",
      "play",
      "Үлгіні ойнату немесе тоқтату|Запустить или остановить|Play or pause example",
    ),
  );
  const button = wrap.lastElementChild;
  function halt() {
    wrap.querySelector("video")?.remove();
    button.innerHTML = icon("play");
    button.setAttribute("aria-pressed", "false");
  }
  function start() {
    if (wrap.querySelector("video")) return;
    stop();
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.loop = true;
    v.src = "/static/studio/orbit.mp4";
    v.poster = "/static/studio/shoe.jpg";
    tile.querySelector(".vp-thumb").append(v);
    v.onpause = halt;
    v.play().catch(halt);
    button.innerHTML = icon("pause");
    button.setAttribute("aria-pressed", "true");
  }
  button.onclick = (e) => {
    e.stopPropagation();
    wrap.querySelector("video") ? halt() : start();
  };
  if (
    matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)")
      .matches
  ) {
    wrap.onmouseenter = start;
    wrap.onmouseleave = halt;
    tile.onfocus = () => {
      if (tile.matches(":focus-visible")) start();
    };
    tile.onblur = halt;
  }
}
let filter = "all";
function grid() {
  const galleryGrid = q("vp-grid");
  if (!q("vp-filters"))
    galleryGrid.insertAdjacentHTML(
      "beforebegin",
      '<div id="vp-filters"></div>',
    );
  q("vp-filters").innerHTML = Object.entries({
    all: "Барлығы|Все|All",
    video: modes.video,
    photo: modes.photo,
    animation: modes.animation,
  })
    .map(([k, v]) =>
      btn(
        "category:" + k,
        L(v),
        "",
        "",
        'aria-pressed="' + (filter === k) + '"',
      ),
    )
    .join("");

  const query = q("vp-search")?.value || "",
    region = q("vp-region")?.value;
  const show = search(query).filter(
    (i) => filter === "all" || i.mode === filter,
  );
  q("vp-grid").innerHTML =
    (state.page === "ideas"
      ? rows
          .filter((r) => !region || r.region === region)
          .filter((r) => show.includes(ideas[r.template]))
          .map(
            (r) =>
              '<article><a href="' +
              safe(r.source) +
              '" target="_blank" rel="noopener">' +
              safe(r.title + " / " + r.region + " / " + r.period) +
              "</a><p>" +
              safe(r.signal) +
              "</p>" +
              btn("use:" + r.template, L(gallery)) +
              "</article>",
          )
          .join("")
      : "") +
    show
      .map((i) =>
        btn(
          "use:" + i.id,
          '<div class="vp-thumb">' +
            picture(i) +
            "<span>" +
            L(modes[i.mode]) +
            "</span></div><strong>" +
            L(i.title) +
            "</strong>" +
            icon("go"),
          "",
          "vp-tile",
        ),
      )
      .join("") +
    (!show.length
      ? btn(
          "custom",
          L("Осы ойдан промпт құру|Создать по описанию|Use this description"),
          "auto",
          "cta",
        )
      : "");
  movingPreview();
}
function dialog(title, body) {
  stop();
  modal.innerHTML =
    '<div class="vp-between">' +
    backButton("close") +
    '<h2 id="vp-title">' +
    L(title) +
    "</h2>" +
    "</div>" +
    body;
  modal.classList.toggle("vp-library", title === projects);
  modal.setAttribute("aria-labelledby", "vp-title");
  if (!modal.open) modal.showModal();
}
const inp = (k, title, v = "", type = "text", max = 200) =>
  "<label>" +
  L(title) +
  '<input data-key="' +
  k +
  '" value="' +
  safe(v) +
  '" type="' +
  type +
  '" ' +
  (type === "number"
    ? 'min="1" max="' + max + '"'
    : 'maxlength="' + max + '"') +
  "></label>";
function use(i) {
  const x = parse(L(i.subject), {
    mode: i.mode,
    material: i.ref ? "image" : "text",
  });
  dialog(
    i.title,
    '<div class="vp-note"><b>' +
      L("Не шығады?|Результат|What you’ll get") +
      "</b><p>" +
      L(i.action) +
      "</p><b>" +
      L("Не қажет?|Что нужно?|What you need") +
      "</b> " +
      L(materials[x.material]) +
      "<br><b>" +
      L("Қай AI қолайлы?|Какой AI подходит?|Suggested AI") +
      "</b> " +
      rank(x)[0].name +
      badge(rank(x)[0]) +
      '</div><div class="vp-fields">' +
      inp("subject", "Нысан|Объект|Subject", L(i.subject)) +
      inp("style", "Стиль|Стиль|Style", d.style) +
      sel("ratio", "Пішім|Формат|Format", ratios, i.ratio) +
      (x.movie
        ? inp("duration", "Секунд|Секунд|Seconds", 8, "number", 300)
        : "") +
      "</div>" +
      btn(
        "apply:" + i.id,
        L("Өз идеяма бейімдеу|Адаптировать|Adapt to my idea"),
        "auto",
        "cta",
      ) +
      "<p>" +
      L(
        "Бұрынғы мәтінге қосылады.|Добавится к черновику.|Appends to the draft.",
      ) +
      "</p>",
  );
}
const ratios = { "16:9": "16:9", "9:16": "9:16", "1:1": "1:1", "4:3": "4:3" };
function options() {
  const x = spec(),
    doc = ["site", "presentation"].includes(x.mode),
    deck = x.mode === "presentation";
  dialog(
    "Параметрлер|Настройки|Options",
    '<div class="vp-fields">' +
      sel(
        "promptLang",
        "Промпт тілі|Язык промпта|Prompt language",
        lang,
        x.prompt,
      ) +
      sel(
        "outputLang",
        "Материал тілі|Язык результата|Output language",
        lang,
        x.output,
      ) +
      sel(
        "budget",
        "Бюджет|Бюджет|Budget",
        { "": auto, free: "Тегін іздеу|Искать бесплатные|Prefer free" },
        d.budget || "",
      ) +
      inp("style", "Стиль|Стиль|Style", d.style) +
      (styles[x.mode]
        ? sel(
            "preset",
            "Мысал стиль|Пример стиля|Style preset",
            {
              "": auto,
              ...Object.fromEntries(
                L(styles[x.mode])
                  .split(", ")
                  .map((a, i) => [i, a]),
              ),
            },
            "",
          )
        : "") +
      (x.movie || ["photo", "object"].includes(x.mode)
        ? sel(
            "material",
            "Бастапқы материал|Исходник|Input",
            {
              "": auto,
              text: materials.text,
              image: materials.image,
              ...(x.movie ? { video: materials.video } : {}),
            },
            d.material || "",
          )
        : "") +
      (x.movie || x.mode === "photo"
        ? sel(
            "ratio",
            "Пішім|Формат|Aspect ratio",
            { "": auto, ...ratios },
            d.ratio || "",
          )
        : "") +
      (x.movie || ["sound", "music"].includes(x.mode)
        ? inp(
            "duration",
            "Секунд|Секунд|Seconds",
            d.duration || "",
            "number",
            300,
          )
        : "") +
      (texts.includes(x.mode)
        ? inp("audience", "Аудитория|Аудитория|Audience", d.audience)
        : "") +
      (deck
        ? sel(
            "format",
            "Файл|Файл|File",
            { PDF: "PDF", PPTX: "PPTX" },
            x.format,
          ) +
          inp(
            "count",
            "Слайд саны|Слайдов|Slides",
            d.count || "",
            "number",
            150,
          )
        : "") +
      (doc
        ? sel(
            "tier",
            "Промпт көлемі|Длина промпта|Prompt length",
            {
              short: "Қысқа|Короткий|Short",
              medium: "Орташа|Средний|Medium",
              full: "Толық|Полный|Full",
            },
            x.tier,
          ) +
          sel(
            "visual",
            "Сурет жиілігі|Иллюстрации|Visuals",
            {
              "": auto,
              short: "Тек мәтін|Только текст|Text only",
              medium: deck
                ? "Тақ беттерде|На нечётных страницах|Odd pages"
                : "Тақ бөлімдерде|В нечётных разделах|Odd sections",
              full: deck
                ? "Әр бетте|На каждой странице|Every page"
                : "Әр бөлімде|В каждом разделе|Every section",
            },
            d.visual || "",
          ) +
          sel(
            "source",
            "Сурет көзі|Источник|Source",
            { web: "Интернет|Интернет|Web", ai: "AI" },
            d.source || "web",
          )
        : "") +
      "</div>" +
      btn("save", L("Сақтау|Сохранить|Save"), "", "cta"),
  );
}
function fields() {
  for (const el of modal.querySelectorAll("input"))
    if (!el.reportValidity()) return;
  return Object.fromEntries(
    [...modal.querySelectorAll("[data-key]")].map((e) => [
      e.dataset.key,
      e.value.trim(),
    ]),
  );
}
function change(k) {
  record("home");
  store();
  reading = false;
  modeId = k;
  preferences.studioMode = k;
  savePreferences();
  d = drafts[k] || {};
  result = null;
  dirty = false;
  navigate("home");
}
function stale() {
  if (reading) {
    reading = false;
    if (drafts[modeId]?.raw && drafts[modeId].raw !== d.raw)
      drafts[modeId + ".previous"] = drafts[modeId];
  }
  if (result) {
    dirty = true;
    if (q("vp-output")) q("vp-output").hidden = true;
    q("vp-status").textContent = L(
      "Сипаттама өзгерді. Промптты жаңартыңыз|Описание изменилось. Обновите промпт.|Description changed. Refresh the prompt.",
    );
  }
  store();
}
function generate(pick, confirmed = false) {
  const x = spec(),
    status = q("vp-status");
  if (!x.raw.trim()) {
    q("vp-text").focus();
    status.textContent = L(
      "Идеяңызды жазыңыз.|Опишите идею.|Describe your idea.",
    );
    return;
  }
  if (isBlockedPrompt(x.raw + " " + (x.style || "") + " " + (x.audience || "")))
    return showPromptSafety(status);
  if (x.mode === "auto")
    return dialog(
      "Не жасағыңыз келеді?|Что создать?|What are you making?",
      Object.entries(modes)
        .slice(1)
        .map(([k, v]) => btn("choose:" + k, L(v), k))
        .join(""),
    );
  if (
    x.movie &&
    !d.material &&
    /жандан|ожив|animate it/i.test(x.raw) &&
    x.material === "text"
  )
    return dialog(
      "Дайын фотоңыз бар ма?|У вас есть фото?|Do you have a photo?",
      btn("material:image", L(materials.image)) +
        btn("material:text", L(materials.text)),
    );
  if (
    (x.movie || x.mode === "sound" || x.mode === "music") &&
    (!Number.isSafeInteger(x.duration) || x.duration > 300 || x.duration < 1)
  ) {
    status.textContent = L(
      "Ұзақтығын 1 мен 300 секунд аралығында жазыңыз.|Укажите от 1 до 300 секунд.|Choose a duration between 1 and 300 seconds.",
    );
    return;
  }
  if (x.mode === "presentation" && (x.count < 1 || x.count > 150)) {
    status.textContent = L(
      "1–150 слайд таңдаңыз.|Выберите от 1 до 150 слайдов.|Choose 1–150 slides.",
    );
    return;
  }
  const list = rank(x);
  if (!list.length) {
    status.textContent = L(
      "Бұл талаптарға расталған құрал жоқ. Пішім, бюджет немесе ұзақтықты өзгертіңіз.|Нет проверенного варианта. Измените формат, бюджет или длительность.|No verified match. Adjust format, budget or duration.",
    );
    return;
  }
  const preferred =
    pick ??
    d.pinned ??
    (["site", "presentation"].includes(x.mode)
      ? preferences.ai === "chatgpt"
        ? "gpt"
        : preferences.ai
      : "");
  const chosen = list.find((t) => t.id === preferred) || list[0];
  if (chosen.price === "paid" && !confirmed)
    return confirmPaid(chosen, () => generate(pick, true));
  if (pick !== undefined) {
    d.pinned = pick;
    store();
  }
  const steps = [{ tool: chosen.id, text: build(x, chosen) }];
  if (
    x.movie &&
    x.material === "text" &&
    /алдымен.*(фото|сурет)|сначала.*фото|first.*(image|photo)/i.test(x.raw)
  ) {
    const first = { ...x, movie: false, mode: "photo" };
    const photo = rank(first)[0];
    steps.unshift({ tool: photo.id, text: build(first, photo) });
    const motion = { ...x, material: "image" };
    steps[1].text = build(motion, chosen);
  }
  if (x.movie && x.audio === "sound" && !chosen.sound)
    steps.push({
      tool: "sound",
      text: build(
        { ...x, mode: "sound", movie: false, material: "text" },
        tools.find((t) => t.id === "sound"),
      ),
    });
  result = {
    x,
    steps,
    modeId,
    draft: { ...d },
    title:
      x.raw
        .trim()
        .split(/[.!?\n]/)[0]
        .slice(0, 64)
        .replace(/\s+\S*$/u, (m) =>
          x.raw.trim().split(/[.!?\n]/)[0].length > 64 ? "…" : m,
        ) || L(modes[x.mode]),
  };
  dirty = false;
  const ok = saveAudit({ kind: "STUDIO", studio: result }, result.title);
  status.textContent = ok ? "" : historyWarning;
  record("result");
  showResult();
  q("vp-output").focus({ preventScroll: true });
}
function display() {
  if (dirty) return;
  const { x, title, steps } = result,
    t = tools.find(
      (t) => t.modes.includes(x.mode) && steps.some((s) => s.tool === t.id),
    );
  const output = q("vp-output");
  output.hidden = false;
  output.tabIndex = -1;
  const ai = rank(x)
    .filter((a) => a.id !== t.id)
    .slice(0, 2);
  output.innerHTML =
    "<h2>" +
    safe(title) +
    "</h2><p>" +
    L(modes[x.mode]) +
    (x.movie && x.material === "image"
      ? " — " + L("фотодан видео|видео из фото|image to video")
      : x.mode === "photo" && x.material === "image"
        ? " — " + L("өңдеу|редактирование|edit")
        : "") +
    " / " +
    L(materials[x.material]) +
    " / " +
    L(lang[x.output]) +
    "</p>" +
    (ai.length
      ? '<p class="guide">' +
        L(
          "Құралды таңдаңыз. Содан кейін промптты көшіріп, ашылған чатқа қойыңыз.|Выберите сервис, скопируйте промпт и вставьте его в открывшийся чат.|Choose a tool, copy your prompt and paste it into the chat that opens.",
        ) +
        '</p><div class="vp-switch" aria-label="AI">' +
        rank(x)
          .map((a) =>
            btn(
              "pick:" + a.id,
              "<b>" + a.name + "</b>" + badge(a),
              "",
              "provider",
              'aria-pressed="' + (a.id === t.id) + '"',
            ),
          )
          .join("") +
        "</div>"
      : "") +
    steps
      .map(({ tool, text }, n) => {
        const a = tools.find((t) => t.id === tool),
          cuts = segments(x.duration, a);
        return (
          "<article><h3>" +
          (steps.length > 1 ? n + 1 + ". " : "") +
          a.name +
          "</h3>" +
          badge(a) +
          "<p>" +
          (x.movie &&
          a.camera &&
          a.seconds.includes(x.duration) &&
          a.formats.includes(x.ratio)
            ? safe(x.duration + " s, " + x.ratio) +
              " — " +
              L(
                "осы пішім мен ұзақтықты қолдайды. |поддерживает выбранный формат и длительность. |supports your aspect ratio and duration. ",
              )
            : "") +
          L(reason[a.id]) +
          " " +
          limits(a) +
          "</p><p>" +
          (n && a.reference
            ? L(
                "Алдыңғы суретті тіркеңіз.|Прикрепите предыдущий кадр.|Attach the previous image.",
              )
            : !n && x.material !== "text"
              ? L(
                  "Бастапқы файлды сервиске өзіңіз тіркеңіз. Логотиптің сақталуын тексеріңіз.|Прикрепите исходник в сервисе и проверьте логотип.|Attach the source yourself and review logo fidelity.",
                )
              : "") +
          "</p><p>" +
          [
            (a.camera || a.reference || a.id === "edit") &&
            (x.movie || x.mode === "photo")
              ? x.ratio
              : "",
            a.seconds || a.id === "music" ? cuts.join(" + ") + " s" : "",
            cuts.length > 1
              ? L(
                  "Клиптерді біріктіріп, қажет ұзақтыққа қиыңыз.|Соедините клипы и обрежьте до нужной длины.|Join clips and trim to the requested duration.",
                )
              : "",
          ]
            .filter(Boolean)
            .join(" / ") +
          "</p>" +
          btn(
            "open:" + n,
            L(
              "Промптты көшіріп, " +
                a.name +
                " ашу|Скопировать и открыть " +
                a.name +
                "|Copy prompt and open " +
                a.name,
            ),
            "copy",
            "cta",
          ) +
          '<div id="notice' +
          n +
          '" role="status"></div><details open><summary>' +
          L("Промпт|Промпт|Prompt") +
          '</summary><pre tabindex="0" id="text' +
          n +
          '">' +
          safe(text) +
          '</pre></details><div class="vp-row">' +
          btn("copy:" + n, L(copy), "copy") +
          btn("edit:" + n, L("Өңдеу|Править|Edit")) +
          btn("txt:" + n, L("TXT жүктеу|Скачать TXT|Download TXT")) +
          "</div></article>"
        );
      })
      .join("") +
    '<div class="vp-row">' +
    btn("generate", L(again), "auto") +
    btn("unpin", L(auto), "", !result.draft.pinned ? "here" : "") +
    "</div>" +
    "";
}
async function clipboard(n, open) {
  const { tool, text } = result.steps[n],
    t = tools.find((a) => a.id === tool),
    box = q("notice" + n);
  let pending;
  try {
    pending = navigator.clipboard?.writeText(text);
  } catch {}
  let win;
  if (open) {
    try {
      win = window.open("about:blank", "_blank");
      if (win) {
        win.opener = null;
        win.location.replace(t.url);
      }
    } catch {
      win = null;
    }
  }
  try {
    if (!pending) throw Error();
    await pending;
    box.textContent = L(
      "Промпт көшірілді. Оны сервиске қойыңыз.|Промпт скопирован. Вставьте его в сервис.|Copied. Paste the prompt into the tool.",
    );
  } catch {
    box.textContent = L(
      "Мәтінді қолмен көшіріңіз.|Скопируйте вручную.|Copy manually.",
    );
    q("text" + n).closest("details").open = true;
    const range = document.createRange();
    range.selectNodeContents(q("text" + n));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  }
  if (open && !win)
    box.insertAdjacentHTML(
      "beforeend",
      ' <a target="_blank" rel="noopener" href="' +
        t.url +
        '">' +
        L(
          "Терезе бұғатталды. Сілтемені ашыңыз|Окно заблокировано. Открыть ссылку|Popup blocked. Open directly",
        ) +
        "</a>",
    );
}
const kind = (r) => r.data?.studio?.x.mode || r.data?.briefKind || r.kind;
const name = (r) => r.title || r.data?.brief || r.source || r.kind;
function history() {
  dialog(
    projects,
    '<div class="vp-fields"><input id="vp-find" type="search" aria-label="' +
      L(projects) +
      '" placeholder="' +
      L("Жобаны іздеу|Поиск|Search") +
      '"><select id="vp-filter" aria-label="' +
      L("Түрі|Тип|Type") +
      '">' +
      opts(
        {
          "": "Барлығы|Все|All",
          ...Object.fromEntries(
            [...new Set(getSavedAudits().map(kind))].map((k) => [
              k,
              modes[k] || k,
            ]),
          ),
        },
        "",
      ) +
      '</select></div><div id="vp-list"></div><p>' +
      L(
        "Тек осы браузерде сақталады.|Сохраняется в этом браузере.|Saved in this browser.",
      ) +
      "</p>",
  );
  list();
  q("vp-find").focus();
}
let visible = [];
function list() {
  const key = q("vp-find").value.toLowerCase(),
    filter = q("vp-filter").value;
  visible = getSavedAudits()
    .filter(
      (r) =>
        (!filter || kind(r) === filter) &&
        String(name(r)).toLowerCase().includes(key),
    )
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  q("vp-list").innerHTML =
    visible
      .map(
        (r, i) =>
          '<div class="vp-project">' +
          btn(
            "reopen:" + i,
            "<strong>" +
              (r.pinned ? "★ " : "") +
              safe(name(r)) +
              "</strong><small>" +
              safe(L(modes[kind(r)] || kind(r))) +
              " / " +
              new Date(r.date).toLocaleDateString(uiLanguage()) +
              "</small>",
          ) +
          '<details><summary aria-label="' +
          L("Әрекеттер|Действия|Actions") +
          '">' +
          icon("more") +
          '</summary><div class="vp-row">' +
          btn("rename:" + i, L("Атын өзгерту|Переименовать|Rename")) +
          btn(
            "pin:" + i,
            L(r.pinned ? "Босату|Открепить|Unpin" : "Бекіту|Закрепить|Pin"),
          ) +
          btn("clone:" + i, L("Көшірме|Дубликат|Duplicate")) +
          btn("remove:" + i, L("Өшіру|Удалить|Delete")) +
          "</div></details></div>",
      )
      .join("") ||
    "<p>" + L("Жоба табылмады|Проекты не найдены|No projects found") + "</p>";
}
function project(action, i, confirmed = false) {
  const entries = getSavedAudits(),
    r = entries.find((a) => a.id === visible[i].id);
  if (!r) return list();
  if (action === "reopen") {
    const paid = tools.find(
      (t) =>
        t.price === "paid" &&
        r.data?.studio?.steps?.some((s) => s.tool === t.id),
    );
    if (paid && !confirmed)
      return confirmPaid(paid, () => project(action, i, true));
    modal.close();
    if (r.data?.studio) {
      const z = r.data.studio;
      store();
      reading = true;
      modeId = z.modeId;
      result = z;
      d = { ...z.draft };
      dirty = false;
      record("result");
      navigate("home");
      showResult();
      return;
    }
    root.hidden = true;
    openSavedHistory(r);
    record(state.page);
    navbar();
    return;
  }
  if (action === "pin") r.pinned = !r.pinned;
  if (action === "remove") {
    if (!confirm(L("Жобаны өшіресіз бе?|Удалить проект?|Delete project?")))
      return;
    entries.splice(entries.indexOf(r), 1);
  }
  if (action === "rename") {
    const val = prompt(L("Жоба атауы|Название|Project name"), name(r));
    if (!val?.trim()) return;
    r.title = val.trim().slice(0, 100);
  }
  if (action === "clone") {
    const c = structuredClone(r);
    c.id = crypto.randomUUID();
    c.data.audit_id = c.id;
    c.title = name(r) + " (2)";
    c.date = new Date().toISOString();
    entries.unshift(c);
  }
  try {
    if (!writeHistory(entries)) throw Error();
    list();
    showSavedAudits();
  } catch {
    alert(L("Сақтауға орын жетпейді|Недостаточно места|Storage full"));
  }
}
function add(k, raw, extras = {}) {
  const old = d.raw || "";
  change(k);
  d = {
    ...d,
    ...extras,
    raw: [d.raw, old !== d.raw ? old : "", raw].filter(Boolean).join("\n"),
  };
  store();
  home();
  q("vp-text").focus();
}
function action(e) {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const [a, v] = b.dataset.do.split(":"),
    i = Number(v);
  if (a === "acceptPaid") {
    const run = continuation;
    continuation = null;
    modal.close();
    run?.();
    return;
  }
  if (a === "motion") {
    paused = !paused;
    setMotion();
    try {
      localStorage.setItem("vp-signal-paused", JSON.stringify(paused));
    } catch {}
    return;
  }
  if (a === "example") {
    const field = q("vp-text");
    if (!field.value.includes(field.dataset.example))
      field.value = [field.value, field.dataset.example]
        .filter(Boolean)
        .join("\n")
        .slice(0, field.maxLength);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
    return;
  }
  if (a === "previous") return previous();
  if (a === "resume") {
    record("result");
    showResult();
    return;
  }
  if (a === "cycle") {
    preview = (preview + Number(v) + ideas.length) % ideas.length;
    stage();
    document
      .querySelector('#vp-stage [data-do="cycle:' + v + '"]')
      .focus({ preventScroll: true });
    return;
  }
  if (a === "category") {
    filter = v;
    grid();
    q("vp-filters")
      .querySelector("[aria-pressed=true]")
      ?.focus({ preventScroll: true });
    return;
  }
  if (["home", "ideas", "tools", "audit", "academic"].includes(a)) {
    record(a);
    navigate(a);
  } else if (a === "starter") {
    const text = translatedStarters[uiLanguage()]?.[v] || starters[v];
    d.raw = [d.raw, text].filter(Boolean).join("\n");
    q("vp-text").value = d.raw;
    stale();
    q("vp-text").focus();
  } else if (a === "projects") {
    record("projects");
    history();
  } else if (a === "settings") {
    record("settings");
    q("open-settings").click();
  } else if (a === "close") modal.close();
  else if (a === "mode") change(v);
  else if (a === "more")
    dialog(
      "Тағы|Ещё|More",
      '<div class="vp-fields">' +
        Object.entries(modes)
          .slice(5)
          .map(([k, title]) => btn("mode:" + k, L(title), "", "secondary"))
          .join("") +
        "</div>",
    );
  else if (a === "options") options();
  else if (a === "save") {
    const f = fields();
    if (!f) return;
    preferences.promptLang = f.promptLang;
    preferences.outputLang = f.outputLang;
    delete f.promptLang;
    delete f.outputLang;
    delete f.preset;
    savePreferences();
    Object.assign(d, f);
    modal.close();
    stale();
  } else if (a === "play") toggle();
  else if (a === "use") use(ideas[i]);
  else if (a === "apply") {
    const f = fields();
    if (!f) return;
    const item = ideas[i];
    preview = i;
    const subject = f.subject || L(item.subject);
    delete f.subject;
    add(item.mode, subject + ". " + L(item.action), {
      ...f,
      material: item.ref ? "image" : "text",
    });
  } else if (a === "custom") {
    const raw = q("vp-search").value;
    add("auto", raw);
    generate();
  } else if (a === "choose") {
    add(v, "");
    generate();
  } else if (a === "material") {
    modal.close();
    d.material = v;
    store();
    generate();
  } else if (a === "generate") generate();
  else if (a === "pick" || a === "unpin") generate(v || "");
  else if (a === "open" || a === "copy") clipboard(i, a === "open");
  else if (a === "edit")
    dialog(
      "Промптты өңдеу|Правка|Edit prompt",
      '<textarea id="vp-edit" rows="10" aria-label="Prompt">' +
        safe(result.steps[i].text) +
        "</textarea>" +
        btn(
          "edited:" + i,
          L("Көшірмесін сақтау|Сохранить копию|Save copy"),
          "",
          "cta",
        ),
    );
  else if (a === "edited") {
    const text = q("vp-edit").value.trim();
    if (!text || isBlockedPrompt(text)) return;
    result.steps[i].text = text;
    modal.close();
    display();
    if (!saveAudit({ kind: "STUDIO", studio: result }, result.title))
      alert(historyWarning);
  } else if (a === "txt") {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([result.steps[i].text], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "VibePrompt-" + result.steps[i].tool + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  } else project(a, i);
}
for (const host of [nav, root, modal]) host.addEventListener("click", action);
root.addEventListener("input", (e) => {
  if (e.target.id === "vp-text") {
    d.raw = e.target.value;
    stale();
  }
  if (["vp-search", "vp-region"].includes(e.target.id)) grid();
});
root.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG") e.target.replaceWith(e.target.alt);
  },
  true,
);
modal.oninput = (listEvent) => {
  if (listEvent.target.id === "vp-preset" && listEvent.target.value)
    modal.querySelector("[data-key=style]").value =
      listEvent.target.selectedOptions[0].textContent;
  if (["vp-find", "vp-filter"].includes(listEvent.target.id)) list();
};
nav.onchange = (e) => {
  q("language-choice").value = e.target.value;
  q("language-choice").dispatchEvent(new Event("change"));
};
function footer() {
  q("vp-footer").innerHTML =
    btn("academic", L(about), "", "vp-link") +
    '<a href="/static/studio/photos.json" target="_blank" rel="noopener">Unsplash</a><a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe" target="_blank" rel="noopener">3D · Shopify CC BY 4.0</a>';
}
const foot = document.createElement("div");
foot.id = "vp-footer";
q("studio").parentNode.append(foot);
foot.onclick = action;
q("language-choice").addEventListener("change", () => {
  navbar();
  footer();
  if (result && !reading && spec().output !== result.x.output) dirty = true;
  settings.querySelector(".vp-back").setAttribute("aria-label", L(backLabel));
  if (!root.hidden) {
    if (state.page === "result") {
      navigate("home");
      if (!dirty) showResult();
      else stack.replaceState({}, "", "#/home");
    } else navigate(state.page);
  }
});
document.addEventListener("studio-report", ({ detail: r }) => {
  const checks = r.checks || [],
    issues = checks.filter((c) => c.status === "fail");
  q("studio-report").innerHTML =
    "<h3>" +
    safe(Number.isFinite(r.score) ? r.score + "/100 — " : "") +
    safe(r.user_goal || L("Талдау қорытындысы|Вывод|Summary")) +
    "</h3><p>" +
    safe(
      issues[0]?.recommendation ||
        L(
          "Мақсатқа жету үшін пайдаланушы сынағы қажет.|Нужен пользовательский тест.|User testing is needed.",
        ),
    ) +
    "</p><p>" +
    L("Қамту|Охват|Coverage") +
    " " +
    safe(r.coverage ?? "—") +
    "%. " +
    L(
      "Ұпай тек өлшенген тексерістердің салмағына сүйенеді. Иерархия бөлек көрсетіледі. Пайдаланушының әрекеті толық сыналмады.|Оценка учитывает вес измеренных проверок. Иерархия показана отдельно. Путь пользователя не проверен полностью.|Only measured checks contribute by weight. Hierarchy is separate. The full user journey was not tested.",
    ) +
    "</p><details><summary>" +
    L("Ұпай құрамы|Состав оценки|Scoring details") +
    "</summary>" +
    checks
      .map(
        (c) =>
          "<p>" +
          safe(c.title) +
          " — " +
          safe(
            L(
              {
                pass: "Өтті|Пройдено|Pass",
                fail: "Мәселе|Проблема|Issue",
                unknown: "Тексерілмеді|Без проверки|Unverified",
              }[c.status] || c.status,
            ),
          ) +
          " (" +
          safe(c.weight ?? "—") +
          ")</p>",
      )
      .join("") +
    L(
      "CTA — әрекетке шақыру. Контраст — мәтін мен фон айырмасы. Иерархия — ақпараттың маңыз реті.|CTA — призыв к действию. Контраст — различимость текста. Иерархия — порядок важности.|CTA means call to action. Contrast separates text from its background. Hierarchy signals importance.",
    ) +
    "</details>";
});
function themeLabel() {
  q("theme-choice").querySelector("[value=crimson]").textContent = L(
    "Қара және қызыл|Чёрный и красный|Black and red",
  );
  q("theme-choice").querySelector("[value=studio]").textContent = L(
    "Күлгін іңір|Фиолетовые сумерки|Violet dusk",
  );
}
themeLabel();
q("language-choice").addEventListener("change", themeLabel);
const chrome = q("url-field").querySelector("details");
q("audit-form")
  .querySelector(".tabs")
  .insertAdjacentHTML("beforeend", btn("chrome", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M12 8h9M8.5 14 4 6M15.5 14l-4.6 8"/></svg>Chrome',"","","aria-pressed=\"false\""));
const chromeBtn = document.querySelector("[data-do=chrome]");
chromeBtn.onclick = () => {
  document.querySelector("[data-mode=URL]").click();
  q("audit").classList.add("chrome-only");
  chromeBtn.classList.add("active");
  chromeBtn.setAttribute("aria-pressed", "true");
  document.querySelector("[data-mode=URL]").classList.remove("active");
  document
    .querySelector("[data-mode=URL]")
    .setAttribute("aria-pressed", "false");
  chrome.open = true;
  chrome.scrollIntoView({ block: "center" });
  q("chrome-audit-code").focus();
};
document.querySelectorAll("[data-mode]").forEach((el) =>
  el.addEventListener("click", () => {
    q("audit").classList.remove("chrome-only");
    chromeBtn.classList.remove("active");
    chromeBtn.setAttribute("aria-pressed", "false");
    chrome.open = false;
  }),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
footer();
const settings = q("settings-dialog");
settings
  .querySelector(".settings-header")
  .insertAdjacentHTML("afterbegin", backButton("returnSettings"));
settings.querySelector(".vp-back").onclick = () => settings.close();
// A document launch always starts in Studio. In-app back and forward still restore views.
stack.replaceState({}, "", "#/home");
restore();
finishLaunch();
fetch("/static/studio/trends.json")
  .then((r) => r.json())
  .then((data) => {
    rows = fresh(data);
    if (rows.length && state.page === "ideas") navigate("ideas");
  })
  .catch(() => {});
