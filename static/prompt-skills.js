// One set of production skills for studio briefs and audited material.
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./design-presets.js"));
  else root.VibePromptSkills = factory(root.VibeDesignPresets);
})(globalThis, function (presets) {
  "use strict";
  const language = {
    kk: "қазақша|на казахском|in Kazakh",
    ru: "орысша|на русском|in Russian",
    en: "ағылшынша|на английском|in English",
  };
  const localize = (code) => (text) =>
    text.split("|")[{ kk: 0, ru: 1, en: 2 }[code] ?? 0];
  const xml = (value) =>
    value.replace(
      /[&<>]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
    );

  // Each path pairs content with a concrete user decision or a teachable sequence.
  const websites = [
    [
      /тойға|тойы|той |шақырту|свадьб|приглашен|wedding|invitation/iu,
      "Иелерінің аты мен оқиғаны таныстыр → күн, уақыт және мекенжайды көрсет → бағдарлама мен картаға өт → қатысуды растау, қонақ саны және жауапты өзгерту. Отбасылық деректерді тек берілген мәтіннен ал.|Имена и повод → дата, время и место → программа и маршрут → подтверждение участия, число гостей и изменение ответа. Личные данные бери из задания.|Names and occasion → date, time and venue → schedule and directions → RSVP with guest count and an editable reply. Use supplied personal details.",
      null,
      "отбасы портреті, гүл композициясы, залдың сыртқы көрінісі, дастарқан|семейный портрет, композиция из цветов, фасад зала, сервировка|family portrait, flower arrangement, venue exterior, table setting",
    ],
    [
      /интернет.?магазин|дүкен|каталог|маркетплейс|e[- ]?commerce|online shop\b|online store|marketplace/iu,
      "Тауар санаты → сүзгі мен іздеу → сипаттама, баға, жеткізу → себет → тапсырысты тексеру. Саны өзгергенде соманы қайта есепте, бос себеттен каталогқа қайтар.|Категория → поиск и фильтры → товар, цена и доставка → корзина → проверка заказа. Пересчитывай итог при смене количества и дай вернуться из пустой корзины в каталог.|Category → search and filters → item, price and delivery → cart → order review. Recalculate totals on quantity changes and link the empty cart back to the catalog.",
      null,
      "тауар қолданыста, материалдың фактурасы, өлшемді көрсететін кадр, қаптама|товар в действии, текстура материала, предмет в масштабе, упаковка|item in use, material texture, product at scale, packaging",
    ],
    [
      /портфолио|portfolio|фриланс/iu,
      "Мамандық пен нақты қызмет → таңдаулы жұмыстар → әр жобаның міндеті, автор үлесі, шешімі мен нәтижесі → байланыс. Жобаны ашып жапқанда бұрынғы тізім мен орынды сақта.|Специализация и услуга → избранные работы → задача, вклад автора, решение и результат → контакт. Возвращай к той же работе при закрытии кейса.|Specialty and service → selected work → case detail with problem, personal contribution, decision and outcome → contact. Restore list position on return from a case.",
      null,
      "жұмыстың соңғы нұсқасы, бастапқы нобай, жұмыс барысы, маңызды бөлшек|финальная работа, ранний эскиз, процесс, ключевая деталь|finished work, early sketch, process, defining detail",
    ],
    [
      /кофе|мейрамхана|кафе|ресторан|café|cafe|restaurant|coffee/iu,
      "Мекеменің ерекшелігі → санатпен қаралатын мәзір, құрамы және баға → жұмыс уақыты мен бағыт → үстелге тапсырыс. Күні мен қонақ санын тексер.|Особенность заведения → меню по категориям, состав и цена → часы работы и маршрут → бронь с проверкой даты и числа гостей.|Signature dish or experience → filterable menu, ingredients and price → hours and directions → reservation with date and party-size validation.",
      null,
      "фирмалық тағам, дайындау барысы, зал, кіреберіс|фирменное блюдо, приготовление, интерьер, вход|signature dish, preparation, dining space, entrance",
    ],
    [
      /курс|оқыту|кітапхана|school|course|academy|обучен|мектеп/iu,
      "Кімге арналғаны мен оқу нәтижесі → бағдарлама → бір ашық сабақ пен шағын жаттығу → кесте және жазылу.|Аудитория и результат обучения → программа → пробный урок с заданием → расписание и запись.|Learner and target skill → syllabus → sample lesson with a practice task → schedule and enrollment.",
      null,
      "оқу ортасы, жаттығу барысы, оқушы жұмысының үлгісі|учебная среда, практика, пример работы|study environment, practice session, sample assignment",
    ],
    [
      /saas|стартап|startup|платформ|dashboard|software|бағдарлам/iu,
      "Пайдаланушы мәселесі → нақты дерекпен интерактивті демо → енгізілген мәннен дайын нәтижеге дейінгі қадамдар → мүмкіндіктерді салыстыру → сынап көру. Демоны қалпына келтіруге мүмкіндік бер.|Проблема → интерактивное демо с примером → путь от ввода до результата → сравнение возможностей → пробный запуск. Добавь сброс демо.|User problem → interactive sample → input-to-result walkthrough → feature comparison → trial. Provide a reset for the demo.",
      null,
      "өнімді қолдану сәті, жұмыс орны, алынған нәтиже|продукт в работе, рабочее место, результат|product in use, workspace, completed output",
    ],
    [
      /туризм|турист|саяхат|travel|trip|путешеств/iu,
      "Бағыт → күндер бойынша маршрут → шығын мен жол ұзақтығы → карта → күн таңдап өтінім беру.|Направление → маршрут по дням → бюджет и время в пути → карта → выбор даты и заявка.|Destination → day-by-day itinerary → costs and journey time → map → dates and inquiry.",
      null,
      "бағыттың көрінісі, көрнекті орын, көлік, жолдағы аялдама|панорама, достопримечательность, транспорт, остановка|destination view, landmark, transport, rest stop",
    ],
    [
      /.*/u,
      "Кімге және не ұсынасың → пайдаланушы таңдайтын нұсқалар → бір нақты мысал мен жұмыс барысы → жиі кездесетін сұрақ → өтінім немесе мақсатқа сай келесі әрекет.|Для кого и что предлагается → выбор вариантов → пример и процесс → ответ на частый вопрос → заявка или нужное действие.|Audience and offer → options → a worked example and process → answer the main objection → inquiry or other relevant action.",
      null,
      "қызмет көрсетілетін орта, жұмыс барысы, дайын нәтиже|место, процесс, результат|setting, process, finished result",
    ],
  ];
  const decks = [
    [
      /қазақ ханд|казахск\p{L}* ханств|khanate|тарих|истори|history|heritage|археолог|орта ғасыр|өркениет|medieval/iu,
      "Кезең мен тарихи сұрақ → жері мен дәуірі → алғышарттар → тұлғалар мен дереккөздер → оқиғалар реті → бетбұрыс және оның дәлелі → қоғамға әсері → бүгінгі маңызы|Эпоха и вопрос → территория и время → предпосылки → личности и источники → хронология → переломное событие и свидетельство → последствия для общества → значение сегодня|Period and historical question → territory and era → causes → key people and sources → timeline → turning point and evidence → social consequences → significance today",
      "Оқиға орнын, музей жәдігерін немесе құжатты таңда. Кейін түсірілген фотоға нақты мерзімін жаз.|Выбирай место события, музейный предмет или документ. Укажи реальную дату позднего снимка.|Choose a relevant location, museum object or primary document. Date modern photos accurately.",
      "тарихи орын, өңір көрінісі, дәуірге тән жәдігер, мұрағат құжаты, оқиға өткен жер, жазба деректің бөлшегі, тұрмыстық бұйым, сақталған мұра|историческое место, ландшафт региона, артефакт эпохи, архивный документ, место события, фрагмент рукописи, предмет быта, сохранившийся памятник|historic site, regional landscape, period artifact, archival document, event location, manuscript detail, everyday object, surviving monument",
    ],
    [
      /стартап|инвестор|pitch|startup|бизнес.?жоспар|business plan/iu,
      "Клиент пен ұсыныс → мәселенің ауқымы → шешім → өнімді қолдану → баламалар → табыс моделі → расталған нәтиже мен тәуекел → қажет ресурс пен келесі қадам|Клиент и предложение → масштаб проблемы → решение → сценарий продукта → альтернативы → доходы → результаты и риски → запрос и следующий шаг|Customer and offer → problem size → solution → product walkthrough → alternatives → revenue model → validated results and risks → ask and next milestone",
      "Өнімді қолдану сәтін көрсет. Болжам мен нақты нәтижені ажырат.|Покажи продукт в работе. Разделяй прогнозы и результаты.|Show the product in use. Distinguish forecasts from observed results.",
      "қолданушы ортасы, қиындық туатын сәт, прототип, өнім қолданыста, балама шешім, жеткізу үдерісі, сынақ, келесі кезең|контекст пользователя, затруднение, прототип, продукт в работе, альтернатива, поставка, испытание, следующий этап|user context, friction point, prototype, product in use, alternative, delivery process, test, next milestone",
    ],
    [
      /\b(?:it|ai|ml|saas)\b|информатик|жасанды интеллект|искусственн|бағдарлам|алгоритм|компьютер|machine learning|software|artificial intelligence|технолог/iu,
      "Практикалық міндет → негізгі ұғым → құрамдас бөліктер → дерек ағыны → нақты енгізу мен нәтиже → екі тәсілді салыстыру → шектеулер мен қауіпсіздік → шағын жаттығу|Задача → понятие → компоненты → поток данных → пример входа и результата → сравнение подходов → ограничения и безопасность → упражнение|Practical problem → core concept → components → data flow → worked input and output → compare two approaches → limitations and safety → short exercise",
      "Нақты құрылғыны немесе жұмыс ортасын көрсет. Түсіндірмеде сол бөліктің қызметін ата.|Выбери конкретное устройство или рабочую среду. Объясни роль показанной детали.|Use a specific device or working environment and explain the visible component’s function.",
      "технология қолданыста, негізгі құрылғы, ішкі бөлшек, байланыстыру тетігі, пайдаланушы әрекеті, балама құрал, қорғаныс тетігі, тәжірибе ортасы|технология в работе, устройство, компонент, соединение, действие пользователя, альтернатива, защита, учебная среда|technology in use, device, key component, connection, user action, alternative tool, safeguard, practice setup",
    ],
    [
      /эколог|биолог|зерттеу|табиғат|климат|ғылым|медицин|science|study|climate|ecology|research|исследован/iu,
      "Зерттеу сұрағы → орта мен нысан → болжам → әдіс және іріктеме → бақылау нәтижесі → салыстыру → шектеу → тұжырым|Вопрос → объект и условия → гипотеза → метод и выборка → наблюдение → сравнение → ограничения → вывод|Question → subject and setting → hypothesis → method and sample → observation → comparison → limitations → conclusion",
      "Зерттеу нысанын не құралын таңда, масштаб пен өлшем бірлігін көрсет.|Покажи объект или инструмент, обозначь масштаб и единицы.|Show the subject or instrument with scale and units.",
      "зерттеу нысаны, табиғи ортасы, зерттеуге себеп болған құбылыс, өлшеу құралы, бақыланған белгі, салыстырмалы үлгі, шектеуші фактор, қолдану ортасы|объект, среда, явление, измерительный прибор, наблюдаемый признак, контрольный образец, ограничение, применение|subject, habitat, phenomenon, instrument, observation, comparison sample, limitation, application",
    ],
    [
      /.*/u,
      "Негізгі сұрақ → мәнмәтін → негізгі ұғым → қалай жұмыс істейді → нақты мысал → салыстыру → қолдану тәсілі → қорытынды жауап|Вопрос → контекст → понятие → механизм → пример → сравнение → применение → итоговый ответ|Central question → context → concept → mechanism → worked example → comparison → application → final answer",
      "Тақырыптағы затты, адамды немесе әрекетті нақты ортада көрсет.|Покажи предмет, человека или действие в конкретной обстановке.|Show the specific object, person or activity in context.",
      "негізгі нысан, орта, маңызды бөлшек, әрекет, мысал, балама, қолдану сәті, нәтиже|объект, контекст, деталь, процесс, пример, альтернатива, применение, результат|subject, context, detail, process, example, alternative, application, outcome",
    ],
  ];

  // Each shot illustrates a different part of the subject, including the last page.
  function shotPlan(x, L) {
    const level = x.visual || x.tier;
    if (level === "short" || x.tier === "short") return "";
    const site = x.mode === "site";
    const row = (site ? websites : decks).find(([pattern]) =>
      pattern.test(x.raw),
    );
    const shots = L(row[3] || "");
    if (!shots) return "";
    const items = shots.split(", ");
    const lead = L("Көрініс идеялары|Примеры сюжетов|Suggested subjects");
    if (site || !x.count || x.count > 8) return lead + " — " + shots + ".";
    const images = [];
    for (let i = 0; i < x.count; i += level === "medium" ? 2 : 1) {
      images.push(
        i + 1 + " — " + items[Math.round((i * 7) / Math.max(1, x.count - 1))],
      );
    }
    return lead + "\n" + images.join("\n");
  }

  function pathFor(site, topic, L, count, detailed = true) {
    const row = (site ? websites : decks).find(([pattern]) =>
      pattern.test(topic),
    );
    if (site) return L(row[1]);
    const labels = L(row[1]).split(" → ");
    if (!count || !detailed) return labels.join(" → ");
    if (count === 1)
      return (
        labels[0] + " + " + L("дәлел|аргумент|evidence") + " + " + labels.at(-1)
      );
    if (count <= labels.length) {
      // Collapse adjacent beats without dropping a use case or the conclusion.
      const pages = Array.from({ length: count }, () => []);
      labels.forEach((label, i) =>
        pages[Math.round((i * (count - 1)) / (labels.length - 1))].push(label),
      );
      return pages
        .map((group, i) => i + 1 + ". " + group.join(" + "))
        .join("\n");
    }
    // Keep long decks compact. Assign complete, disjoint page ranges.
    let start = 1;
    return labels
      .map((label, i) => {
        const end =
          i === 0 ? 1 : i === 7 ? count : 1 + Math.round((i * (count - 2)) / 6);
        const prefix = start === end ? start : start + "–" + end;
        start = end + 1;
        return prefix + ". " + label;
      })
      .join("\n");
  }

  function visualPlan(x, L) {
    const level = x.visual || x.tier;
    const site = x.mode === "site";
    if (level === "short")
      return L(
        "Фотосыз. Тақырыпша, нөмірленген бөлімдер мен кесте арқылы оқуды жеңілдет.|Без фото. Организуй текст с подзаголовками, нумерацией и таблицами.|Text only. Use subheads, numbered sections and comparison tables.",
      );
    const alternating = level === "medium";
    const cadence = site
      ? L(
          alternating
            ? "Бірінші бөлімнен бастап 1, 3, 5… бөлімдерге бір-бірден.|По одному в разделах 1, 3, 5… начиная с первого экрана.|One in sections 1, 3, 5… starting with the hero."
            : "Алғашқы экранға және әр негізгі бөлімге бір суреттен қос.|По одному на первом экране и в каждом смысловом разделе.|One in the hero and each substantive section.",
        )
      : alternating
        ? L(
            "Тақ беттерге бір суреттен қос. Жұп беттерде мәтін мен кесте бер. Сурет қойылатын беттер —|По одному на нечётных страницах, на чётных текст и таблицы. Страницы|One on odd pages, even pages use text and tables. Pages",
          ) +
          " " +
          (x.count
            ? Array.from(
                { length: Math.ceil(x.count / 2) },
                (_, i) => 2 * i + 1,
              ).join(", ")
            : "1, 3, 5…") +
          "."
        : L(
            "Әр бетке бір бөлек сурет, мұқаба мен қорытындыны қоса.|По отдельному изображению на каждой странице, включая обложку и вывод.|One distinct image on every page, including cover and conclusion.",
          );
    const source =
      x.source === "ai"
        ? L(
            "AI арқылы тақырыпқа сай түпнұсқа иллюстрациялар жаса. Жарық, ракурс пен түстер бір стильде болсын.|Создай оригинальные AI-иллюстрации с единым освещением, ракурсом и палитрой.|Generate original AI artwork with consistent lighting, camera and palette.",
          )
        : L(
            "Интернеттен нақты фото тауып, файлдың өзін кірістір. Тақырып, орын мен кезең бойынша ізде. Wikimedia Commons пен Unsplash қорларын қара. Автор мен дереккөзді көрсет.|Найди и вставь реальные фотографии из интернета. Ищи по объекту, месту и периоду, например в Wikimedia Commons или Unsplash. Укажи автора и источник.|Find and embed real web photographs. Search by subject, location and period, for example on Wikimedia Commons or Unsplash. Credit the creator and source.",
          );
    return [
      source,
      cadence,
      shotPlan(x, L),
      site
        ? L(
            "Суретке мағыналы alt, өлшем мен бейімделетін қиынды бер. Негізгі суретті бірден, кейінгілерін экранға жақындағанда жүкте.|Укажи alt, размеры и адаптивное кадрирование. Загрузи главное изображение сразу, остальные по мере прокрутки.|Set descriptive alt, dimensions and responsive crops. Load the hero immediately, defer offscreen assets.",
          )
        : L(
            "Кадр беттің 35–50%-ын алсын. Жанына нені көріп тұрғанымызды және неге маңызды екенін түсіндір.|Отведи кадру 35–50% страницы. Рядом поясни, что видно и почему это важно.|Allocate 35–50% of the page to the image. Beside it explain what it shows and why it matters.",
          ),
      x.tier === "full" && !site && L(decks.find(([re]) => re.test(x.raw))[2]),
      x.tier === "full" &&
        L(
          "Алдымен барлық көріністі жоспарла. Файл ашылмаса балама таңда. Қолжетімсіз материалды соңғы ескертпеде ата, макетті бос жақтаусыз аяқта.|Сначала подбери все сюжеты. Замени недоступные файлы. Если чего-то не хватает, отметь это при передаче, а в макете оставь законченную композицию.|Plan all subjects first. Replace broken assets. Disclose any unavailable assets at handoff and reflow the composition without empty frames.",
        ),
    ]
      .filter(Boolean)
      .join("\n");
  }

  function craft(site, x, L) {
    const full = x.tier === "full";
    const visual = (x.visual || x.tier) !== "short";
    const project = pathFor(site, x.raw, L, x.count, full);
    return [
      L("Мазмұн реті|Последовательность|Content sequence") + "\n" + project,
      site
        ? L(
            "Әр бөлімде келушінің бір сұрағына нақты мысалмен жауап бер. Негізгі батырманың атауы орындалатын әрекетті білдірсін.|В каждом разделе ответь на вопрос посетителя конкретным примером. Назови главное действие глаголом.|Answer one visitor question per section with a specific example. Label the primary action with a verb.",
          )
        : L(
            "Әр бетте бір тұжырымды тақырып етіп жаз. Оны дерекпен дәлелдеп, мағынасын екі қысқа сөйлеммен аш.|Заголовок каждой страницы выражает вывод. Подкрепи его фактом и объясни значение в двух коротких предложениях.|Give each page a claim-led title, support it with evidence and explain the significance in two short sentences.",
          ),
      full &&
        (site
          ? L(
              "Бір айқын композицияны таңда. Алғашқы экранда тақырып пен әрекетті бір оське қой. Кейінгі бөлімдерде кең мысалды, қысқа тізімді және салыстыруды кезектестір. 8 px аралық жүйесін және қозғалысты азайту режимін қолдан.|Выстрой заголовок и действие по одной оси. Чередуй широкий пример, компактный список и сравнение по смыслу. Используй шаг 8 px и учитывай настройку уменьшения движения.|Align headline and action to one axis. Vary broad examples, compact lists and comparisons according to the content. Use an 8 px spacing scale and respect reduced motion.",
            )
          : L(
              "Мұқабада бір нақты тақырып пен қысқа тезис бер. Ішкі беттерде негізгі ойды жоғарыға қойып, дәлел мен түсіндірмені бір оське турала. Мәтін сыймаса қаріпті кішірейтпей, сөйлемді ықшамда.|На обложке дай тему и краткий тезис. Внутри выровняй доказательство и пояснение по общей оси. При переполнении сократи текст, сохрани размер шрифта.|Open with the subject and a short thesis. Align evidence and explanation beneath the key point. Edit overflowing copy to preserve readable type.",
            )),
      x.tier !== "short" &&
        (site
          ? L(
              "Алғашқы экранда ұсыныс, кімге арналғаны және бір негізгі әрекет бірден көрінсін. 12 бағанды торды телефонда бір бағанға жина. Мәтін 16–18 px, жол аралығы 1.55, батырма кемі 44 px.|На первом экране покажи предложение, аудиторию и одно действие. Перестрой 12 колонок в одну на телефоне. Текст 16–18 px, интерлиньяж 1.55, кнопки от 44 px.|Show offer, audience and one action above the fold. Collapse a 12-column grid to one column on mobile. Use 16–18 px body type, 1.55 line spacing and 44 px tap targets.",
            )
          : L(
              "Тақырып 32–40 pt, мәтін 18–22 pt, жиек 5%. Салыстыруды ортақ өлшеммен бер. Сандарға кезеңін, бірлігін және дереккөзін қос.|Заголовок 32–40 pt, текст 18–22 pt, поля 5%. Сравнивай на единой шкале. Укажи период, единицы и источник чисел.|Set 32–40 pt titles, 18–22 pt body and 5% margins. Compare like quantities on a shared scale. Label units, period and source.",
            )),
      full &&
        (site
          ? L(
              "Сұралған барлық бетті, ішкі сілтемені және негізгі әрекетті іске асыр. Жүктелу, бос нәтиже, қате және сәтті аяқталу күйлерін көрсет. Форманы тексеріп, қатеде енгізілген мәндерді сақта. Серверсіз әрекетті демо деп белгіле.|Реализуй все запрошенные страницы, переходы и основное действие. Продумай загрузку, пустую выдачу, ошибку и успех. Валидируй ввод и сохраняй поля при ошибке. Обозначь локальное демо без сервера.|Implement every requested route, navigation link and primary interaction. Handle loading, empty, error and success states. Validate fields and preserve input on failure. Label simulated submissions as a local demo.",
            )
          : L(
              "Күрделі ойды кезеңмен аш. Хронологияны уақыт сызығымен, айырманы қатар салыстырумен, өзгерісті белгіленген графикпен бер. Нақты бөлім атаулары болса, соларды сақтап, жоспарды соған бейімде.|Разворачивай сложную мысль по шагам. Для дат используй шкалу времени, для различий сопоставление, для динамики подписанный график. Сохрани заданные разделы и подстрой план под них.|Unpack complex points in stages. Use a timeline for dates, side-by-side comparisons for differences and labeled trend charts for change. Adapt the plan to preserve supplied sections.",
            )),
      full &&
        (site
          ? L(
              "Белгілеу семантикалық болсын. Tab арқылы өтуді, айқын фокусты, контрастты, 360 және 1440 px енінде мәтіннің сыйғанын тексер.|Проверь семантику, навигацию Tab, видимый фокус, контраст и переносы при 360 и 1440 px.|Check semantics, keyboard navigation, visible focus, contrast and wrapping at 360 and 1440 px.",
            )
          : L(
              "Экспортты қайта ашып, бет санын, әріптердің көрінуін және блоктардың қабаттаспауын тексер.|Открой экспорт, проверь число страниц, символы и пересечения блоков.|Reopen the export to check page count, glyphs and overlapping elements.",
            )),
      full &&
        visual &&
        (site
          ? L(
              "Суреттерді жобаға жергілікті файл ретінде қос немесе тікелей жұмыс істейтін HTTPS мекенжайын қолдан. Көріністі браузерде тексер.|Упакуй изображения с проектом или используй рабочие прямые HTTPS-адреса. Проверь их в браузере.|Bundle images with the project or use working direct HTTPS asset URLs. Check them in the browser.",
            )
          : L(
              "Суреттерді файл ішіне сақта, интернетсіз ашқанда да көрінсін.|Встрой изображения в файл для просмотра без сети.|Embed the image data in the document for offline viewing.",
            )),
    ]
      .filter(Boolean)
      .join("\n");
  }

  function build(x, tool) {
    const L = localize(x.prompt);
    const site = x.mode === "site";
    const preset = presets.select({ topic: x.raw });
    const { heading, body, mono } = preset.fonts;
    const roles = L(
      "фон, беткі қабат, екпін, қосымша екпін, мәтін|фон, поверхность, акцент, второй акцент, текст|background, surface, accent, second accent, text",
    ).split(", ");
    const palette = Object.values(preset.palette)
      .map((c, i) => roles[i] + " " + c)
      .join(", ");
    const direction = {
      editorial_warm:
        "Басылымның жиегін кең қалдыр. Датаны мыс түспен, тарау атауын қою көкпен белгіле. Дереккөзді тиісті үзіндіге жақын қой.|Оставь широкие поля. Выдели даты медным цветом, разделы тёмно-синим. Поставь источник рядом с цитатой.|Use generous editorial margins, copper dates and navy chapter titles. Keep citations beside their excerpts.",
      tech_dark:
        "Қою фонда өнімді қолдану ретін солдан оңға көрсет. Жасыл түсті расталған нәтижеге, индигоны белсенді қадамға қалдыр.|Покажи процесс слева направо на тёмном фоне. Зелёным отметь подтверждённый результат, индиго — активный шаг.|Map the workflow left to right on a dark canvas. Use green for confirmed results and indigo for the current step.",
      corporate_clean:
        "Шешімге әсер ететін санды бірінші көрсет. Кестеде мәндерді оңға туралап, негізгі айырманы көкпен белгіле.|Начни с показателя, влияющего на решение. Выровняй числа справа и выдели ключевое различие синим.|Lead with the decision metric, align table values on the right and highlight the meaningful difference in blue.",
      clinical_fresh:
        "Бақылау мен қорытындыны бөлек көрсет. Ақ фонда деректерді, ашық жасыл фонда түсіндірмені бер.|Отдели наблюдение от вывода. Размести данные на белом, пояснение на светло-зелёном.|Separate observation from interpretation. Set measurements on white and explanations on mint.",
      modern_bold:
        "Негізгі жұмысты кең форматта таныстыр. Қысқа тақырыпты сол жаққа турала. Екпін түсін тек басты әрекетке немесе негізгі ойға қолдан.|Покажи главное произведение в широком формате. Выровняй короткий заголовок слева. Оставь акцент для главного действия или вывода.|Give the signature work a wide composition. Align concise headings left and reserve the accent for the main action or takeaway.",
    };
    const design = [
      palette + ".",
      x.tier === "full" && L(direction[preset.id]),
      L("Тақырып|Заголовки|Headings") +
        " — " +
        (heading === "Plus Jakarta Sans" && x.output !== "en"
          ? "Manrope"
          : heading) +
        ", " +
        L("мәтін|текст|body") +
        " — " +
        body +
        (mono ? ", " + L("код|код|code") + " — " + mono : "") +
        ".",
      !site &&
        x.tier !== "short" &&
        L("Бет пішімі|Формат страницы|Page format") +
          " — " +
          (/\bA4\b/iu.test(x.raw) ? "A4" : x.ratio) +
          ".",
      x.output === "kk" &&
        L(
          "Қазақ әріптерін тексер, қажет болса Noto Sans қолдан.|Проверь казахские буквы, при необходимости подключи Noto Sans.|Check Kazakh glyphs and use Noto Sans as fallback.",
        ),
      x.style && L("Стиль|Стиль|Style") + " — " + x.style,
    ]
      .filter(Boolean)
      .join(" ");
    const format = x.format === "PPTX" ? "PPTX" : "PDF";
    const goal = site
      ? L(
          "UI/UX дизайнері әрі әзірлеуші ретінде толық жұмыс істейтін бейімделгіш сайт жаса.|Как UX-дизайнер и разработчик создай работающий адаптивный сайт.|As a UX designer and frontend engineer, build a complete responsive website.",
        )
      : L(
          "Презентация дизайнері әрі редактор ретінде мұқабаны қоса дәл " +
            x.count +
            " беттен тұратын " +
            format +
            " презентациясын жаса.|Как дизайнер презентаций и редактор создай презентацию " +
            format +
            " ровно на " +
            x.count +
            " слайдов вместе с обложкой.|As a presentation designer and editor, create a " +
            format +
            " presentation of exactly " +
            x.count +
            " slides including the cover.",
        );
    const delivery = site
      ? tool === "v0"
        ? L(
            "Next.js, TypeScript және Tailwind CSS арқылы қайта қолданылатын компоненттер құрастыр.|Собери компоненты на Next.js, TypeScript и Tailwind CSS.|Build reusable components with Next.js, TypeScript and Tailwind CSS.",
          )
        : L(
            "Іске қосылатын жоба файлдарын бер. Стек көрсетілмесе HTML, CSS және JavaScript қолдан.|Передай файлы проекта. По умолчанию используй HTML, CSS и JavaScript.|Deliver runnable project files. Default to HTML, CSS and JavaScript.",
          )
      : format === "PPTX"
        ? L(
            "Өңделетін .pptx файлын бер. PowerPoint немесе PptxGenJS арқылы мәтін мен кестені жеке нысан ретінде сақта.|Передай редактируемый .pptx. Используй PowerPoint или PptxGenJS, сохрани текст и таблицы отдельными объектами.|Deliver an editable .pptx with separate text and table objects using PowerPoint or PptxGenJS.",
          )
        : L(
            "Мәтіні таңдалатын дайын .pdf файлын бер. Қажет болса бет үзілімдері бар HTML/CSS құжатын PDF-ке экспортта.|Передай .pdf с выделяемым текстом. При необходимости экспортируй HTML/CSS с разрывами страниц в PDF.|Deliver a .pdf with selectable text. If needed, export print-ready HTML/CSS with explicit page breaks to PDF.",
          );
    const brief = [
      x.raw,
      x.audience && L("Аудитория|Аудитория|Audience") + " — " + x.audience,
    ]
      .filter(Boolean)
      .join("\n");
    const output = [
      delivery,
      x.tier === "full" &&
        {
          gpt: L(
            "Файл жасау құралдары қолжетімді болса, осы жауапта дайын файлды тірке. Болмаса толық бастапқы код пен іске қосу жолын бер.|Если можешь создать файл, приложи его сразу. Иначе выдай полный исходник и способ запуска.|Use file tools when available and attach the result here. Otherwise give complete source and run instructions.",
          ),
          claude: L(
            "Artifacts қолжетімді болса, нәтижені сонда аш. Жүктеп алуға болатын дербес нұсқасын дайында.|Если доступны Artifacts, покажи там результат и подготовь автономную копию для скачивания.|Use Artifacts for the preview when available and provide a portable download.",
          ),
          gemini: L(
            "Canvas қолжетімді болса, жұмысты сонда құрастыр. Алдын ала көріністі тексеріп, экспорттау жолын көрсет.|При наличии Canvas собери работу в нём. Проверь предпросмотр и покажи способ экспорта.|Use Canvas when available, inspect the preview and explain the export step.",
          ),
        }[tool],
      L(
        "Берілген атаулар мен дәйексөздерді сақта. Нақты деректерге сүйен, болжамды белгіле.|Сохрани имена и цитаты, опирайся на факты и отмечай допущения.|Preserve names and quotes. Ground claims in evidence and label assumptions.",
      ),
      L(
        "Барлық мәтінді, соның ішінде тақырыптар мен түсіндірмелерді де @ жаз.|Напиши весь текст, включая заголовки и подписи, @.|Write all visible text, including titles and captions, @.",
      ).replace("@", L(language[x.output])),
    ]
      .filter(Boolean)
      .join(" ");
    const sections = [
      ["task", "Міндет|Задача|Task", goal],
      ["brief", "Жоба|Задание|Brief", brief],
      ["structure", "Құрылым|Структура|Structure", craft(site, x, L)],
      ["design", "Дизайн|Дизайн|Design", design],
      ["visuals", "Көрнекілік|Иллюстрации|Visuals", visualPlan(x, L)],
      ["output", "Нәтиже|Результат|Deliverable", output],
    ];
    if (tool === "claude")
      return (
        "<project>\n" +
        sections
          .map(
            ([tag, , value]) =>
              "<" + tag + ">\n" + xml(value) + "\n</" + tag + ">",
          )
          .join("\n") +
        "\n</project>"
      );
    if (tool === "gemini")
      return [1, 0, 3, 2, 4, 5]
        .map((i) => L(sections[i][1]).toUpperCase() + "\n" + sections[i][2])
        .join("\n\n");
    return sections
      .map(
        ([, title, value]) =>
          (tool === "v0" ? "## " : "### ") + L(title) + "\n" + value,
      )
      .join("\n\n");
  }
  return Object.freeze({ build, pathFor, visualPlan });
});
