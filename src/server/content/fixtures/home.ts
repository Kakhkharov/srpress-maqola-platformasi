import type { HeroSlide } from "../types";

/** Home hero carousel. Placeholder text written for this project. */
export const heroSlideFixtures: HeroSlide[] = [
  {
    id: "publish",
    image: "/samples/hero-publish.svg",
    title: {
      uz: "Tadqiqotingizni ochiq nashr eting",
      en: "Publish your research in the open",
      ru: "Публикуйте исследования в открытом доступе",
    },
    text: {
      uz: "Taqrizdan o'tgan ilmiy jurnallar: tezkor ko'rib chiqish, DOI va doimiy ochiq kirish.",
      en: "Peer-reviewed journals with fast decisions, DOI registration and permanent open access.",
      ru: "Рецензируемые журналы: быстрые решения, присвоение DOI и постоянный открытый доступ.",
    },
    primary: {
      label: { uz: "Qo'lyozma yuborish", en: "Submit a manuscript", ru: "Отправить рукопись" },
      href: "/submit-your-research",
    },
    secondary: {
      label: {
        uz: "Mualliflar uchun qo'llanma",
        en: "Author guidelines",
        ru: "Руководство для авторов",
      },
      href: "/author-guidelines",
    },
  },
  {
    id: "journals",
    image: "/samples/hero-journals.svg",
    title: {
      uz: "Agrar va tabiiy fanlar jurnallari",
      en: "Journals in agricultural and natural sciences",
      ru: "Журналы по аграрным и естественным наукам",
    },
    text: {
      uz: "Har bir jurnalning joriy soni, maxsus sonlari va to'liq arxivi bir joyda.",
      en: "Every journal's current issue, special issues and full archive in one place.",
      ru: "Текущий номер, спецвыпуски и полный архив каждого журнала в одном месте.",
    },
    primary: {
      label: { uz: "Barcha jurnallar", en: "All journals", ru: "Все журналы" },
      href: "/journals",
    },
    secondary: {
      label: { uz: "Arxiv", en: "Archive", ru: "Архив" },
      href: "/archive",
    },
  },
  {
    id: "reviewers",
    image: "/samples/hero-reviewers.svg",
    title: {
      uz: "Taqrizchilar jamoasiga qo'shiling",
      en: "Join our reviewer community",
      ru: "Присоединяйтесь к рецензентам",
    },
    text: {
      uz: "Sohangizdagi yangi ishlarni birinchilardan bo'lib o'qing va ilm sifatiga hissa qo'shing.",
      en: "Read new work in your field first and help keep research quality high.",
      ru: "Читайте новые работы в своей области первыми и помогайте поддерживать качество науки.",
    },
    primary: {
      label: { uz: "Taqrizchi bo'lish", en: "Become a reviewer", ru: "Стать рецензентом" },
      href: "/becomeReviewer",
    },
  },
];
