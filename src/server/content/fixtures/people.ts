import type { Department, EditorialMember, Localized, Reviewer } from "../types";

const t = (uz: string, en: string, ru: string): Localized => ({ uz, en, ru });

const uzbekistan = t("O'zbekiston", "Uzbekistan", "Узбекистан");

/** Sample editorial board members. Invented people, replaced by real data later. */
export const editorialFixtures: EditorialMember[] = [
  {
    journalSlug: "agrar-tadqiqotlar",
    name: "A. Karimov",
    role: "chiefEditor",
    position: t("Professor", "Professor", "Профессор"),
    affiliation: t(
      "Namunaviy agrar universitet, Toshkent",
      "Sample Agrarian University, Tashkent",
      "Образцовый аграрный университет, Ташкент",
    ),
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    name: "S. Tursunova",
    role: "associateEditor",
    position: t("Dotsent", "Associate Professor", "Доцент"),
    affiliation: t(
      "Namunaviy suv xo'jaligi instituti, Toshkent",
      "Sample Institute of Water Management, Tashkent",
      "Образцовый институт водного хозяйства, Ташкент",
    ),
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    name: "B. Aliyev",
    role: "editor",
    position: t("Katta ilmiy xodim", "Senior Researcher", "Старший научный сотрудник"),
    affiliation: t(
      "Namunaviy dehqonchilik ilmiy markazi, Andijon",
      "Sample Crop Research Centre, Andijan",
      "Образцовый центр растениеводства, Андижан",
    ),
  },
  {
    journalSlug: "agrar-tadqiqotlar",
    name: "M. Qodirova",
    role: "editor",
    position: t("Professor", "Professor", "Профессор"),
    affiliation: t(
      "Namunaviy tuproqshunoslik instituti, Toshkent",
      "Sample Soil Science Institute, Tashkent",
      "Образцовый институт почвоведения, Ташкент",
    ),
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    name: "D. Rahimova",
    role: "chiefEditor",
    position: t("Professor", "Professor", "Профессор"),
    affiliation: t(
      "Namunaviy tabiiy fanlar instituti, Samarqand",
      "Sample Institute of Natural Sciences, Samarkand",
      "Образцовый институт естественных наук, Самарканд",
    ),
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    name: "K. Ismoilov",
    role: "associateEditor",
    position: t("Dotsent", "Associate Professor", "Доцент"),
    affiliation: t(
      "Namunaviy zoologiya instituti, Toshkent",
      "Sample Institute of Zoology, Tashkent",
      "Образцовый институт зоологии, Ташкент",
    ),
  },
  {
    journalSlug: "biologiya-va-ekologiya",
    name: "R. Sobirov",
    role: "editor",
    position: t("Katta ilmiy xodim", "Senior Researcher", "Старший научный сотрудник"),
    affiliation: t(
      "Namunaviy botanika bog'i, Toshkent",
      "Sample Botanical Garden, Tashkent",
      "Образцовый ботанический сад, Ташкент",
    ),
  },
];

/** Sample reviewers. Invented people. */
export const reviewerFixtures: Reviewer[] = [
  {
    name: "F. Qosimov",
    affiliation: t(
      "Namunaviy agrar universitet",
      "Sample Agrarian University",
      "Образцовый аграрный университет",
    ),
    country: uzbekistan,
  },
  {
    name: "L. Ergasheva",
    affiliation: t(
      "Namunaviy pedagogika universiteti",
      "Sample Pedagogical University",
      "Образцовый педагогический университет",
    ),
    country: uzbekistan,
  },
  {
    name: "T. Jo'rayev",
    affiliation: t(
      "Namunaviy texnika universiteti",
      "Sample Technical University",
      "Образцовый технический университет",
    ),
    country: uzbekistan,
  },
  {
    name: "E. Musayev",
    affiliation: t(
      "Namunaviy ekologiya markazi",
      "Sample Ecology Centre",
      "Образцовый экологический центр",
    ),
    country: uzbekistan,
  },
  {
    name: "Y. Karimova",
    affiliation: t(
      "Namunaviy o'rmon xo'jaligi instituti",
      "Sample Forestry Institute",
      "Образцовый институт лесного хозяйства",
    ),
    country: uzbekistan,
  },
  {
    name: "A. Usmonov",
    affiliation: t(
      "Namunaviy biologiya instituti",
      "Sample Institute of Biology",
      "Образцовый институт биологии",
    ),
    country: t("Qozog'iston", "Kazakhstan", "Казахстан"),
  },
];

/** Contact departments. Addresses use the reserved example.com domain until real ones exist. */
export const departmentFixtures: Department[] = [
  {
    id: "articles",
    name: t("Maqolalar bo'yicha yordam", "Article support", "Поддержка по статьям"),
    description: t(
      "Yuborish, taqriz jarayoni va APC bo'yicha savollar.",
      "Questions about submission, peer review and APC.",
      "Вопросы о подаче, рецензировании и APC.",
    ),
    email: "editor@example.com",
  },
  {
    id: "production",
    name: t("Nashrga tayyorlash", "Production support", "Подготовка к публикации"),
    description: t(
      "Maqoladagi tuzatishlar, sahifalash va yakuniy versiya.",
      "Corrections, layout and the final version of an article.",
      "Исправления, вёрстка и финальная версия статьи.",
    ),
    email: "production@example.com",
  },
  {
    id: "editorial",
    name: t("Tahririyat", "Editorial office", "Редакция"),
    description: t(
      "Etika masalalari, shikoyatlar va umumiy savollar.",
      "Ethics concerns, complaints and general enquiries.",
      "Вопросы этики, жалобы и общие вопросы.",
    ),
    email: "office@example.com",
  },
];
