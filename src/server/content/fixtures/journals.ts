import type { Issue, Journal, Volume } from "../types";

/** Sample journals for development. Invented content, replaced by real data later. */
export const journalFixtures: Journal[] = [
  {
    slug: "agrar-tadqiqotlar",
    shortName: "ATJ",
    title: {
      uz: "Agrar tadqiqotlar jurnali (namuna)",
      en: "Journal of Agrarian Research (sample)",
      ru: "Журнал аграрных исследований (образец)",
    },
    shortDescription: {
      uz: "Jurnal qishloq xo'jaligi fanining barcha yo'nalishlari bo'yicha asl ilmiy maqolalarni nashr etadi.",
      en: "The journal publishes original research articles on all areas of agricultural science.",
      ru: "Журнал публикует оригинальные научные статьи по всем направлениям сельскохозяйственной науки.",
    },
    description: {
      uz: "Agrar tadqiqotlar jurnali dehqonchilik, tuproqshunoslik, o'simlikshunoslik, sug'orish va agroiqtisodiyot bo'yicha taqrizdan o'tgan asl maqolalar, sharhlar va qisqa xabarlarni chop etadi. Jurnal ochiq kirish tamoyiliga amal qiladi.",
      en: "The Journal of Agrarian Research publishes peer-reviewed original articles, reviews and short communications on crop production, soil science, plant science, irrigation and agricultural economics. The journal follows open-access principles.",
      ru: "Журнал аграрных исследований публикует рецензируемые оригинальные статьи, обзоры и краткие сообщения по растениеводству, почвоведению, науке о растениях, орошению и аграрной экономике. Журнал следует принципам открытого доступа.",
    },
    aimsAndScope: {
      uz: "Jurnalning maqsadi — qishloq xo'jaligi ilmi natijalarini olimlar, amaliyotchilar va qaror qabul qiluvchilarga tez va ochiq yetkazish. Nazariy va amaliy tadqiqotlar, dala tajribalari va metodik ishlar qabul qilinadi.",
      en: "The journal aims to bring agricultural research to scientists, practitioners and decision makers quickly and openly. Theoretical and applied studies, field experiments and methodological work are welcome.",
      ru: "Цель журнала — быстро и открыто доносить результаты аграрной науки до учёных, практиков и лиц, принимающих решения. Принимаются теоретические и прикладные исследования, полевые опыты и методические работы.",
    },
    subjects: {
      uz: [
        "Dehqonchilik va o'simlikshunoslik",
        "Tuproqshunoslik va agrokimyo",
        "Sug'orish va melioratsiya",
        "O'simliklarni himoya qilish",
        "Agroiqtisodiyot",
      ],
      en: [
        "Crop production and plant science",
        "Soil science and agrochemistry",
        "Irrigation and land reclamation",
        "Plant protection",
        "Agricultural economics",
      ],
      ru: [
        "Растениеводство",
        "Почвоведение и агрохимия",
        "Орошение и мелиорация",
        "Защита растений",
        "Аграрная экономика",
      ],
    },
    frequency: {
      uz: "Har chorakda (mart, iyun, sentyabr, dekabr)",
      en: "Quarterly (March, June, September, December)",
      ru: "Ежеквартально (март, июнь, сентябрь, декабрь)",
    },
    indexing: ["Google Scholar", "Crossref", "OpenAIRE"],
    cover: { src: "/samples/cover-agrar.svg", width: 160, height: 250 },
    banner: "/samples/journal-agrar.svg",
    isOpenAccess: true,
    chiefEditor: {
      name: "A. Karimov",
      affiliation: {
        uz: "Namunaviy agrar universitet, Toshkent",
        en: "Sample Agrarian University, Tashkent",
        ru: "Образцовый аграрный университет, Ташкент",
      },
    },
    ratings: [
      { label: "ISSN", value: "0000-0001" },
      { label: "Impact", value: "1.2" },
    ],
    printIssn: "0000-0001",
    onlineIssn: "0000-0002",
  },
  {
    slug: "biologiya-va-ekologiya",
    shortName: "BEJ",
    title: {
      uz: "Biologiya va ekologiya jurnali (namuna)",
      en: "Journal of Biology and Ecology (sample)",
      ru: "Журнал биологии и экологии (образец)",
    },
    shortDescription: {
      uz: "Tirik tabiat, atrof-muhit va barqaror rivojlanish bo'yicha tadqiqot natijalari.",
      en: "Research results on living nature, the environment and sustainable development.",
      ru: "Результаты исследований живой природы, окружающей среды и устойчивого развития.",
    },
    description: {
      uz: "Biologiya va ekologiya jurnali botanika, zoologiya, ekologiya, biologik xilma-xillik va atrof-muhitni muhofaza qilish bo'yicha maqolalarni nashr etadi. Mintaqaviy ekotizimlarga oid tadqiqotlarga alohida e'tibor beriladi.",
      en: "The Journal of Biology and Ecology publishes articles on botany, zoology, ecology, biodiversity and environmental protection, with particular attention to regional ecosystems.",
      ru: "Журнал биологии и экологии публикует статьи по ботанике, зоологии, экологии, биоразнообразию и охране окружающей среды, уделяя особое внимание региональным экосистемам.",
    },
    aimsAndScope: {
      uz: "Jurnal tabiatni o'rganish va asrashga oid fanlararo tadqiqotlar uchun ochiq maydon yaratadi.",
      en: "The journal provides an open venue for interdisciplinary research on studying and conserving nature.",
      ru: "Журнал создаёт открытую площадку для междисциплинарных исследований по изучению и сохранению природы.",
    },
    subjects: {
      uz: [
        "Botanika",
        "Zoologiya",
        "Ekologiya va biologik xilma-xillik",
        "Atrof-muhit monitoringi",
      ],
      en: ["Botany", "Zoology", "Ecology and biodiversity", "Environmental monitoring"],
      ru: ["Ботаника", "Зоология", "Экология и биоразнообразие", "Экологический мониторинг"],
    },
    frequency: {
      uz: "Yarim yilda bir (iyun, dekabr)",
      en: "Semi-annual (June, December)",
      ru: "Раз в полгода (июнь, декабрь)",
    },
    indexing: ["Google Scholar", "Crossref"],
    cover: { src: "/samples/cover-biologiya.svg", width: 160, height: 250 },
    banner: "/samples/journal-biologiya.svg",
    isOpenAccess: true,
    chiefEditor: {
      name: "D. Rahimova",
      affiliation: {
        uz: "Namunaviy tabiiy fanlar instituti, Samarqand",
        en: "Sample Institute of Natural Sciences, Samarkand",
        ru: "Образцовый институт естественных наук, Самарканд",
      },
    },
    ratings: [
      { label: "ISSN", value: "0000-0003" },
      { label: "Impact", value: "0.9" },
    ],
    printIssn: "0000-0003",
    onlineIssn: "0000-0004",
  },
];

export const volumeFixtures: Volume[] = [
  { journalSlug: "agrar-tadqiqotlar", number: 2, year: 2026 },
  { journalSlug: "agrar-tadqiqotlar", number: 1, year: 2025 },
  { journalSlug: "biologiya-va-ekologiya", number: 4, year: 2026 },
  { journalSlug: "biologiya-va-ekologiya", number: 3, year: 2025 },
];

const month = {
  mar: { uz: "Mart", en: "March", ru: "Март" },
  jun: { uz: "Iyun", en: "June", ru: "Июнь" },
  sep: { uz: "Sentyabr", en: "September", ru: "Сентябрь" },
  dec: { uz: "Dekabr", en: "December", ru: "Декабрь" },
};

export const issueFixtures: Issue[] = [
  {
    journalSlug: "agrar-tadqiqotlar",
    volume: 2,
    number: 4,
    type: "regular",
    label: month.dec,
    publishedAt: "2026-12-01",
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    volume: 2,
    number: 3,
    type: "regular",
    label: month.sep,
    publishedAt: "2026-09-01",
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    volume: 2,
    number: 5,
    type: "special",
    label: {
      uz: "Maxsus son: Suv tejovchi texnologiyalar",
      en: "Special issue: Water-saving technologies",
      ru: "Спецвыпуск: Водосберегающие технологии",
    },
    publishedAt: "2026-11-15",
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    volume: 1,
    number: 4,
    type: "regular",
    label: month.dec,
    publishedAt: "2025-12-01",
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    volume: 4,
    number: 2,
    type: "regular",
    label: month.dec,
    publishedAt: "2026-12-01",
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    volume: 4,
    number: 1,
    type: "regular",
    label: month.jun,
    publishedAt: "2026-06-01",
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    volume: 3,
    number: 2,
    type: "regular",
    label: month.dec,
    publishedAt: "2025-12-01",
  },
];
