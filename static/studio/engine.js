import { tools, modes, tr, texts } from "./catalog.js";
const types = [
  [
    "presentation",
    /презентац|\bpptx\b|powerpoint|pitch[- ]deck|\bpresentation\b/,
  ],
  [
    "site",
    /сайт|лендинг|landing|website|web[- ]?page|\bweb design\b|интернет[- ]магазин|online store/,
  ],
  ["presentation", /слайд|\bpdf\b|\bslides?\b/],
  ["site", /портфолио|portfolio/],
  ["shots", /storyboard|раскадров|кадр жосп/],
  ["script", /\bscript\b|сценари/],
  ["carousel", /carousel|карусел/],
  ["brand", /брендбук|brand kit/],
  ["info", /инфограф|infographic/],
  ["voice", /диктор|voiceover|озвуч/],
  ["app", /прототип|prototype|қолданба|приложени/],
  ["animation", /stop.motion|анимац|animation/],
  ["music", /^(?!.*(?:видео|video|ролик|reel)).*(?:music|музык|song)/],
  ["sound", /^(?!.*(?:видео|video|ролик|reel)).*(?:дыбыс|sound|sfx|звук)/],
  [
    "video",
    /видео|ролик|камера|reels?|shorts|tiktok|video|fpv|orbit|айнал|жандан|ожив|animate|секунд|\d+\s*s\b|ауыс/,
  ],
  ["music", /музык|ән |song|music/],
  ["sound", /дыбыс|звук|sfx|sound/],
  ["object", /3d (об|model|мод)/],
  [
    "photo",
    /фото|сурет|картин|изображ|портрет|постер|image|portrait|photo|poster|logo/,
  ],
];
export function parse(raw, o = {}) {
  const s = raw.toLowerCase(),
    mode =
      o.mode && o.mode !== "auto"
        ? o.mode
        : types.find(([, r]) => r.test(s))?.[0] || "auto";
  const movie = ["video", "animation"].includes(mode);
  const edit =
    movie &&
    /видеоны өң|видеом|edit (the )?video|изменить видео|готовое видео/.test(s);
  const ref =
    /суретті өзгерт|фото из|по фото|фотомен|фотоны өзгерт|фото.{0,14}(бар|нан|дан|мен|өң|жандан|измен|редакт)|сурет.{0,10}(бар|тен|өң)|из фото|есть фото|ожив|измени.{0,8}(фото|фон)|\bedit\b|photo to video|image to video|my photo|from (a |an )?(image|photo)|i have|attached|reference|animate.{0,10}photo|фонын/.test(
      s,
    );
  const material =
    ((movie || mode === "photo" || mode === "object") &&
      (movie || o.material !== "video") &&
      o.material) ||
    (edit
      ? "video"
      : (movie || mode === "photo" || mode === "object") && ref
        ? "image"
        : "text");
  return {
    ...o,
    format: o.format || (/pptx|powerpoint/.test(s) ? "PPTX" : "PDF"),
    raw,
    intent:
      s.match(
        /жарнама|реклам[аы]?|advertisement|reels?|shorts|tiktok|портфолио|portfolio|лендинг|landing|оқу|education/,
      )?.[0] || "",
    style:
      o.style ||
      s.match(
        /кино[а-я]*|cinematic|макро|macro|студия[а-я]*|studio|минимализм|minimalist|stop.motion|таймлапс|timelapse|ugc/i,
      )?.[0] ||
      "",
    camera:
      s.match(
        /fpv|баяу жақында|slow push|приближ|зум|zoom|айнал|orbit|360|обл[её]т/i,
      )?.[0] || "",
    mode,
    movie,
    material,
    ratio:
      o.ratio ||
      s.match(/\d{1,2}:\d{1,2}/)?.[0] ||
      (/reel|shorts|tiktok|тік формат|vertical/.test(s) ? "9:16" : "16:9"),
    duration: Number(
      o.duration || s.match(/(\d+)\s*(?:сек|s\b|sec)/)?.[1] || 8,
    ),
    count: Number(
      o.count ||
        s.match(
          /(\d+)\s*[-‑–]?\s*(?:бет|слайд|slides?\b|страниц|стр\.|pages?\b)/u,
        )?.[1] ||
        s.match(
          /(?:слайд саны|slides?|бет саны|pages?|слайдов)\s*[:=]\s*(\d+)/u,
        )?.[1] ||
        8,
    ),
    audio: /дыбыссыз|silent|без звука/.test(s)
      ? "silent"
      : /дыбыс|звук|sound|music|музык|dialog|диалог/.test(s)
        ? "sound"
        : "",
    orbit: /айнал|orbit|360|обл[её]т/.test(s),
    budget: o.budget || (/тегін|бесплат|free/.test(s) ? "free" : "any"),
    prompt: o.prompt || "kk",
    output:
      o.output ||
      (/ағылшынша|на английском|in english/.test(s)
        ? "en"
        : /орысша|на русском|in russian/.test(s)
          ? "ru"
          : /қазақша|на казахском|in kazakh/.test(s)
            ? "kk"
            : "kk"),
    tier: o.tier || "full",
  };
}
export function rank(x) {
  const score = (t) =>
    (t.seconds?.includes(x.duration) ? 3 : 0) +
    (t.camera && x.orbit ? 1 : 0) +
    (t.id === "veo" && x.duration === 8 ? 5 : 0) +
    (t.id === "runway" && x.material === "image" ? 3 : 0) +
    (t.id === "v0" && x.mode === "app" ? 4 : 0) +
    (t.id === "fire" && x.material === "image" ? 2 : 0) +
    (x.audio === "sound" && t.sound ? 6 : 0) +
    (x.budget === "free" && t.price === "paid" ? -20 : 0) +
    (x.raw.toLowerCase().includes(t.platform.toLowerCase()) ? 9 : 0);
  if (
    (x.movie || x.mode === "sound" || x.mode === "music") &&
    (!Number.isSafeInteger(x.duration) || x.duration < 1 || x.duration > 300)
  )
    return [];
  if (
    x.mode === "presentation" &&
    (!Number.isSafeInteger(x.count) || x.count < 1 || x.count > 150)
  )
    return [];
  return tools
    .filter(
      (t) =>
        t.modes.includes(x.mode) &&
        t.input.includes(x.material) &&
        !(t.edit && t.id === "edit" && x.material !== "video") &&
        (!t.formats || t.formats.includes(x.ratio)) &&
        (!t.seconds ||
          t.seconds.includes(x.duration) ||
          x.duration > t.seconds.at(-1)) &&
        !(x.budget === "free" && t.price !== "free"),
    )
    .sort(
      (a, b) =>
        Number(b.price === "free") - Number(a.price === "free") ||
        score(b) - score(a),
    );
}
const directions = {
  script:
    "Кіріспе, тартыс, шешім және нақты репликалар.|Завязка, конфликт, развязка и реплики.|Write a hook, conflict, resolution and dialogue.",
  shots:
    "Әр кадрға уақыт, әрекет, ракурс, дыбыс бер.|Для каждого кадра укажи время, действие, ракурс и звук.|List timing, action, angle and audio per shot.",
  carousel:
    "Бір карточкаға бір ой. Соңында әрекетке шақыр.|Одна мысль на карточку, в конце призыв.|One point per card and a closing action.",
  brand:
    "Логотип, қаріп, палитра және қолдану үлгілерін бер.|Логотип, шрифты, палитра и примеры.|Define logo, type, palette and applications.",
  info: "Деректерді өлшем бірлігімен салыстыр, дереккөзін белгіле.|Сравни данные с единицами и источниками.|Compare values with units and sources.",
  voice:
    "Табиғи диктор мәтінін жаз, екпін мен кідірісті белгіле.|Напиши текст для озвучки, отметь ударения и паузы.|Write spoken copy with emphasis and pause cues.",
  music:
    "Әуенді біртіндеп дамыт, аспаптар мен ырғақты үйлестір.|Развивай мелодию, согласуй инструменты и ритм.|Build a motif, layer instruments and resolve rhythmically.",
  sound:
    "Дыбыстың басталуын, кеңістіктегі қозғалысын және бәсеңдеуін бер.|Атака, движение в пространстве и затухание.|Define attack, spatial motion and decay.",
  object:
    "Бір тұтас 3D модель, анық силуэт, табиғи материал, таза геометрия.|Цельная 3D модель, читаемый силуэт, чистая геометрия и текстуры.|One isolated 3D model, clean geometry, legible silhouette and material textures.",
  app: "Интерактивті прототип жаса. Негізгі әрекет, бос күй, қате және сәтті нәтижені іске асыр.|Собери рабочий прототип с основным действием, пустым состоянием, ошибкой и результатом.|Build a functional prototype with the main flow, empty, error and success states.",
};
export function build(x, t) {
  if (x.mode === "site" || x.mode === "presentation")
    return globalThis.VibeProductionPrompts.buildStudio(x, t.id);
  const clips = segments(x.duration, t);
  if (clips.length > 1) {
    let time = 0;
    return clips
      .map((duration, i) => {
        const start = time;
        time = Math.min(x.duration, time + duration);
        const continuity = tr(
          i
            ? "Алдыңғы кадрдан жалғастыр. Нысан мен жарықты сақта.|Продолжай с предыдущего кадра. Сохрани объект и свет.|Continue from the previous frame with consistent subject and light."
            : "Бастапқы көрініс.|Начальная сцена.|Opening scene.",
          x.prompt,
        );
        return (
          i +
          1 +
          " / " +
          clips.length +
          " (" +
          start +
          "–" +
          time +
          " s) " +
          continuity +
          "\n" +
          build(
            {
              ...x,
              duration,
              raw: x.raw.replace(
                /\d+\s*(?:секунд[а-яіы]*|seconds?|s\b)/giu,
                duration + " s",
              ),
            },
            t,
          )
        );
      })
      .join("\n\n");
  }
  const L = (s) => tr(s, x.prompt),
    lang = L(
      {
        kk: "қазақша|казахский|Kazakh",
        ru: "орысша|русский|Russian",
        en: "ағылшынша|английский|English",
      }[x.output],
    );
  const label = L(modes[x.mode]),
    style = [
      x.style,
      x.audience && L("Аудитория|Аудитория|Audience") + " — " + x.audience,
    ]
      .filter(Boolean)
      .join(" / ");
  const out =
    L("Материал тілі|Язык материала|Output language") +
    " — " +
    lang +
    ". " +
    L(
      "Берілген сөздерді дәл сақта. Фактілерді ойдан қоспа.|Сохрани точные цитаты и используй достоверные данные.|Preserve exact quoted copy and use only supported facts.",
    );
  let content = directions[x.mode] ? L(directions[x.mode]) : "";
  if (x.mode === "photo")
    content =
      (x.material === "image"
        ? L(
            "Фотода тек сұралған бөлікті өңде. Қалған пішіндерді, жазуларды және перспективаны сақта.|Измени только указанную часть, сохрани форму, надписи и перспективу остального.|Edit only the requested area. Preserve remaining geometry, lettering and perspective.",
          )
        : L(
            "Тақырыпқа сай ортада фото жаса.|Создай фото в естественном окружении.|Photograph the subject in context.",
          )) +
      " " +
      L(
        "Нысанды сәл қиғаш ракурста көрсет. Бүйірден жұмсақ жарық түсіріп, табиғи түс пен материалды сақта. Фокус негізгі бөлшекте, фон тыныш.|Ракурс в три четверти, мягкий боковой свет, натуральные цвета и фактуры, резкость на главной детали, спокойный фон.|Three-quarter composition, soft side light, authentic material and color, sharp focal detail against a quiet background.",
      );
  if (x.movie) {
    const a = Math.max(0.5, Math.floor(x.duration / 4)),
      b = x.duration - a;
    const shoe = /кроссов|аяқкиім|shoe|sneaker/i.test(x.raw);
    content =
      x.material === "video"
        ? L(
            "Бастапқы видеода сұралған өзгерісті ғана жаса, кадр ырғағы мен нысанның бірізділігін сақта.|Меняй только указанную деталь, сохрани ритм и непрерывность.|Change the specified detail throughout the shot, preserving timing and continuity.",
          )
        : [
            x.material === "image"
              ? L(
                  "Бастапқы фотоны бірінші кадр ретінде қолдан.|Начни с исходного фото.|Use the supplied image as the first frame.",
                )
              : "",
            "0–" +
              a +
              " s. " +
              (shoe
                ? L(
                    "Камера аяқкиімнің тұмсығына баяу жақындайды.|Медленно приблизься к носку обуви.|Push slowly toward the toe.",
                  )
                : L(
                    "Алғашқы кадрда негізгі нысанды анық көрсет.|Установочный план главного объекта.|Establish the subject clearly.",
                  )),
            a +
              "–" +
              b +
              " s. " +
              (x.orbit
                ? L(
                    "Нысан қозғалмайды. Камера оңға қарай бірқалыпты доға бойымен өтеді.|Объект неподвижен, камера плавно облетает его вправо.|Keep the subject still and orbit smoothly to the right.",
                  )
                : L(
                    "Сипатталған әрекетті бірқалыпты көрсет, камера қозғалысты ілесіп түсірсін.|Плавно проследи за заданным действием.|Track the described action with smooth motion.",
                  )),
            b +
              "–" +
              x.duration +
              " s. " +
              (shoe
                ? L(
                    "Логотипке фокус ұста. Аяқкиімнің түсі, пішіні мен логотипін сақта.|Удерживай фокус на логотипе, сохрани цвет и форму обуви.|Hold focus on the logo. Retain the shoe color, shape and branding.",
                  )
                : L(
                    "Қорытынды кадрда негізгі бөлшекті анық көрсет.|Зафиксируй ключевую деталь в конце.|Settle on the key detail.",
                  )),
            L(
              "Жарық пен стиль бірізді болсын.|Сохрани свет и стиль.|Keep lighting and style continuous.",
            ),
            x.audio === "silent"
              ? L("Дыбыссыз.|Без звука.|Silent.")
              : x.audio && t.sound
                ? L(
                    "Дыбыс пен сөзді әрекетпен үйлестір.|Синхронизируй звук и речь.|Sync sound and dialogue to the action.",
                  )
                : "",
          ]
            .filter(Boolean)
            .join("\n");
  }
  if (x.mode === "music") content += " " + x.duration + " s.";
  if (x.movie && x.duration <= 2)
    content = L(
      "Бір кадрда негізгі әрекетті көрсет. Бастапқы түс пен пішінді сақта.|Покажи действие одним планом, сохрани цвет и форму.|Show one action in one shot. Keep color and shape consistent.",
    );
  if (t.id === "runway")
    content =
      L("Бір үздіксіз кадр.|Один непрерывный план.|One continuous shot.") +
      " " +
      content;
  if (t.id === "veo")
    content = L("Кадр жоспары|План сцены|Scene direction") + " — " + content;
  const parts = [label + " — " + x.raw, style, content, out].filter(Boolean);
  if (t.id === "v0")
    return [
      L(
        "Интерактивті интерфейс жаса.|Создай интерактивный интерфейс.|Implement an interactive interface.",
      ),
      ...parts,
    ].join("\n");
  if (t.id === "claude")
    return parts
      .map(
        (p, i) =>
          '<section index="' +
          (i + 1) +
          '">' +
          p
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;") +
          "</section>",
      )
      .join("\n");
  if (t.id === "gemini")
    return [style, label, x.raw, out, content].filter(Boolean).join("\n\n");
  if (t.id === "gpt")
    return (
      "### " +
      label +
      "\n" +
      [x.raw, style, content, out].filter(Boolean).join("\n\n")
    );
  return [
    t.id === "fire" || t.id === "runway" ? content : parts[0],
    style,
    t.id === "fire" || t.id === "runway" ? parts[0] : content,
    out,
  ]
    .filter(Boolean)
    .join("\n");
}
export function segments(n, t) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 300) return [];
  if (!t.seconds || t.seconds.includes(n)) return [n];
  const max = t.seconds.at(-1),
    min = t.seconds[0],
    a = [];
  while (n > max) {
    a.push(max);
    n -= max;
  }
  if (n < min && a.length && t.seconds.includes(max - min + n)) {
    a[a.length - 1] -= min - n;
    n = min;
  }
  return [...a, t.seconds.find((i) => i >= n)];
}
