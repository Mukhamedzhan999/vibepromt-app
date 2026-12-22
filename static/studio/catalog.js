export const languages = ["kk", "ru", "en"];
export const tr = (s, l) =>
  s.split("|")[languages.indexOf(l)] || s.split("|")[0];
export const modes = {
  auto: "Авто|Авто|Auto",
  photo: "Фото|Фото|Photo",
  video: "Видео|Видео|Video",
  site: "Сайт|Сайт|Website",
  presentation: "Презентация|Презентация|Presentation",
  script: "Сценарий|Сценарий|Script",
  shots: "Кадр жоспары|Раскадровка|Storyboard",
  carousel: "Карусель|Карусель|Carousel",
  brand: "Бренд материалдары|Бренд|Brand kit",
  info: "Инфографика|Инфографика|Infographic",
  music: "Музыка|Музыка|Music",
  sound: "Дыбыс эффекті|Звуковой эффект|Sound effect",
  voice: "Диктор мәтіні|Дикторский текст|Narration",
  animation: "Анимация|Анимация|Animation",
  object: "3D объект|3D объект|3D object",
  app: "Қолданба прототипі|Прототип приложения|App prototype",
};
export const styles = {
  photo:
    "Өнім фотосы, Сән, Студиялық портрет, Интерьер, Постер, Мұқаба, 3D визуал, Иллюстрация|Предметная съёмка, Мода, Студийный портрет, Интерьер, Постер, Обложка, 3D, Иллюстрация|Product, Fashion, Studio portrait, Interior, Poster, Cover, 3D render, Illustration",
  video:
    "Жарнама, Кино, Reels, TikTok, Shorts, UGC, Таймлапс, Ауысу, Камера қозғалысы|Реклама, Кино, Reels, TikTok, Shorts, UGC, Таймлапс, Переход, Движение камеры|Ad, Cinematic, Reels, TikTok, Shorts, UGC, Timelapse, Transition, Camera motion",
};
export const ideas = [
  [
    "video",
    "Өнімді 360° түсіру|Облёт на 360°|360° product orbit",
    "Кроссовка|Кроссовки|Sneaker",
    "Камера өнімді айналып өтеді|Камера облетает товар|Camera orbits the product",
    "orbit айнал круг обув аяқкиім",
  ],
  [
    "video",
    "Баяу жақындау|Плавный наезд|Slow push-in",
    "Тау көлі|Горное озеро|Alpine lake",
    "Камера су бетімен алға жылжиды|Камера скользит над водой|Glide forward over the water",
    "zoom push жақын приближ",
  ],
  [
    "video",
    "FPV ұшуы|Полёт FPV|FPV flight",
    "Тау жотасы|Горный хребет|Ridge",
    "Камера жотадан асып, аңғарға түседі|Перелёт через хребет в долину|Dive over the ridge into a valley",
    "ұшу полет drone",
  ],
  [
    "photo",
    "Өнім фотосы|Предметная съёмка|Studio product",
    "Құлаққап|Наушники|Headphones",
    "Жұмсақ жарықта материал фактурасы көрінеді|Мягкий свет раскрывает фактуру|Soft light reveals the texture",
    "студия studio",
  ],
  [
    "photo",
    "Журнал портреті|Журнальный портрет|Editorial portrait",
    "Модель|Модель|Model",
    "Бүйір жарық, көзге фокус|Боковой свет, фокус на глазах|Side light, sharp eyes",
    "сән fashion",
  ],
  [
    "photo",
    "Миниатюра әлемі|Миниатюра|Miniature world",
    "Орман|Лес|Forest",
    "Жоғарыдан түсірілген макет, тар фокус|Макет сверху, узкая зона резкости|Overhead diorama with narrow focus",
    "mini макет",
  ],
  [
    "animation",
    "Stop-motion",
    "Қарындаштар|Карандаши|Pencils",
    "Заттар кадр сайын өрнек құрайды|Предметы по кадрам складываются в узор|Objects form a pattern frame by frame",
    "стоп",
  ],
  [
    "video",
    "Дейін және кейін|До и после|Before and after",
    "Интерьер|Интерьер|Room",
    "Бір ракурста бос бөлме жиһазбен толады|Пустая комната наполняется мебелью с одного ракурса|An empty room fills with furniture in a locked shot",
    "ауысу переход transition",
  ],
  [
    "photo",
    "Тағам макросы|Макро еды|Food macro",
    "Пицца|Пицца|Pizza",
    "Қытырлақ шетін ірі планда көрсетіңіз|Крупно покажите корочку|Show the crust in close detail",
    "food тамақ",
  ],
  [
    "video",
    "Түнгі қала|Ночной город|City at night",
    "Қала|Город|City",
    "Таймлапста қала шамдары жанады|Огни зажигаются в таймлапсе|City lights turn on in a timelapse",
    "night",
  ],
  [
    "video",
    "Жарнама ролигі|Рекламный ролик|Product commercial",
    "Сағат|Часы|Watch",
    "Циферблаттан толық өнімге ауысу|От циферблата к общему плану|Pull back from the dial to the whole product",
    "ad реклама",
  ],
  [
    "video",
    "Фотоны жандандыру|Оживить фото|Animate a photo",
    "Таңғы дала|Рассвет|Sunrise",
    "Жел шөпті тербетеді, көкжиек тұрақты|Ветер колышет траву, горизонт неподвижен|Wind stirs the grass under a steady horizon",
    "animate ожив",
  ],
  [
    "video",
    "Көзден қалаға|Из глаза в город|Eye to city",
    "Көздегі қала шағылысы|Отражение города в глазу|City reflected in an eye",
    "Камера көзге жақындап, басқа қалаға ауысады|Через зрачок камера переходит в другой город|Push through the pupil into another city",
    "eye глаз көз",
  ],
].map(([mode, title, subject, action, tags], id) => ({
  id,
  mode,
  title,
  subject,
  action,
  tags,
  ref: [0, 11].includes(id),
  ratio: [0, 2, 10, 12].includes(id) ? "9:16" : "16:9",
}));
export function search(q) {
  const words = q.toLowerCase().match(/[\p{L}\d]+/gu) || [];
  return ideas
    .map((i) => [
      i,
      words.reduce(
        (s, w) =>
          s +
          (w.length > 2 &&
          [i.title, i.subject, i.tags, i.action]
            .join(" ")
            .toLowerCase()
            .includes(w.slice(0, 5))
            ? 1
            : 0),
        0,
      ) + (/көз|глаз|eye/i.test(q) && i.id === 12 ? 6 : 0),
    ])
    .filter(([, n]) => n || !words.length)
    .sort((a, b) => b[1] - a[1])
    .map(([i]) => i);
}
export const texts = [
  "script",
  "shots",
  "carousel",
  "brand",
  "info",
  "voice",
  "site",
  "presentation",
  "app",
];
const base = {
  checked: "2026-12-22",
  price: null,
  region: null,
  formats: null,
  seconds: null,
  sound: null,
  reference: false,
  camera: null,
  edit: false,
};
const pricing = {
  gpt: "https://openai.com/chatgpt/pricing/",
  gptimg: "https://openai.com/chatgpt/pricing/",
  fire: "https://www.adobe.com/products/firefly/plans.html",
  firevideo: "https://www.adobe.com/products/firefly/plans.html",
  claude: "https://www.anthropic.com/pricing",
  gemini: "https://gemini.google/subscriptions/",
  v0: "https://v0.app/pricing",
  music: "https://elevenlabs.io/pricing",
  sound: "https://elevenlabs.io/pricing",
  mesh: "https://www.meshy.ai/pricing",
  runway: "https://runwayml.com/pricing",
  edit: "https://runwayml.com/pricing",
  veo: "https://cloud.google.com/vertex-ai/generative-ai/pricing",
};
export const tools = [
  [
    "firevideo",
    "Adobe",
    "Firefly Video",
    ["video", "animation"],
    "https://firefly.adobe.com/",
    "https://helpx.adobe.com/firefly/web/firefly-video-editor/generate-videos/generate-video-using-firefly-models.html",
    { reference: true, camera: true, seconds: [5], formats: ["16:9", "9:16"] },
  ],
  [
    "veo",
    "Google Cloud",
    "Veo 3.1",
    ["video", "animation"],
    "https://console.cloud.google.com/vertex-ai/studio/media/video",
    "https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate",
    {
      seconds: [4, 6, 8],
      formats: ["16:9", "9:16"],
      sound: true,
      reference: true,
      camera: true,
      price: "paid",
    },
  ],
  [
    "edit",
    "Runway",
    "Aleph 2.0",
    ["video"],
    "https://app.runwayml.com/",
    "https://help.runwayml.com/hc/en-us/articles/51683104370451-Creating-with-Edit-Studio",
    {
      edit: true,
      seconds: Array.from({ length: 29 }, (_, i) => i + 2),
      price: "paid",
    },
  ],
  [
    "runway",
    "Runway",
    "Gen-4.5",
    ["video", "animation"],
    "https://app.runwayml.com/",
    "https://help.runwayml.com/hc/en-us/articles/46974685288467-Creating-with-Gen-4-5",
    {
      seconds: [2, 3, 4, 5, 6, 7, 8, 9, 10],
      formats: ["16:9", "9:16"],
      reference: true,
      camera: true,
    },
  ],
  [
    "gptimg",
    "ChatGPT",
    "Images",
    ["photo"],
    "https://chatgpt.com/",
    "https://developers.openai.com/api/docs/guides/tools-image-generation",
    { reference: true, edit: true },
  ],
  [
    "fire",
    "Adobe",
    "Firefly",
    ["photo"],
    "https://firefly.adobe.com/",
    "https://www.adobe.com/products/firefly.html",
    { reference: true, edit: true },
  ],
  [
    "gpt",
    "ChatGPT",
    "",
    texts,
    "https://chatgpt.com/",
    "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
  ],
  [
    "claude",
    "Claude",
    "Artifacts",
    texts,
    "https://claude.ai/new",
    "https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them",
  ],
  [
    "gemini",
    "Gemini",
    "Canvas",
    texts,
    "https://gemini.google.com/app",
    "https://support.google.com/gemini/answer/16047321",
  ],
  ["v0", "Vercel", "v0", ["app", "site"], "https://v0.app/", "https://v0.app/"],
  [
    "music",
    "ElevenLabs",
    "Music",
    ["music"],
    "https://elevenlabs.io/music",
    "https://elevenlabs.io/docs/overview/capabilities/music",
    { sound: true },
  ],
  [
    "sound",
    "ElevenLabs",
    "Sound Effects",
    ["sound"],
    "https://elevenlabs.io/sound-effects",
    "https://elevenlabs.io/docs/overview/capabilities/sound-effects",
    { sound: true, seconds: Array.from({ length: 30 }, (_, i) => i + 1) },
  ],
  [
    "mesh",
    "Meshy",
    "",
    ["object"],
    "https://www.meshy.ai/",
    "https://www.meshy.ai/",
    { reference: true },
  ],
].map(([id, platform, model, modes, url, source, features]) => ({
  ...base,
  id,
  platform,
  model,
  name: [platform, model].filter(Boolean).join(" "),
  modes,
  url,
  source,
  ...features,
  pricing: pricing[id],
  price:
    features?.price ?? (id === "runway" ? "paid" : pricing[id] ? "free" : null),
  input:
    id === "edit"
      ? ["video", "text"]
      : features?.reference
        ? ["text", "image"]
        : ["text"],
  output: modes === texts ? ["text", "code"] : modes,
}));
export function fresh(rows, now = Date.now()) {
  return rows.filter(
    (r) =>
      [
        "platform",
        "region",
        "period",
        "source",
        "checked",
        "signal",
        "material",
        "license",
        "description",
        "title",
      ].every((k) => r[k]) &&
      /^https:\/\//.test(r.source) &&
      ideas[r.template] &&
      now >= Date.parse(r.checked) &&
      now - Date.parse(r.checked) < 14 * 86400000,
  );
}
