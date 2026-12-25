import type { Localized, PageSection, StaticPage } from "../types";

/**
 * Static and policy pages. Placeholder text written for this project (not copied from the
 * reference). The owner should review and replace it before launch.
 */
const t = (uz: string, en: string, ru: string): Localized => ({ uz, en, ru });
const tl = (uz: string[], en: string[], ru: string[]): Localized<string[]> => ({ uz, en, ru });

const section = (
  id: string,
  heading: Localized,
  paragraphs: Localized<string[]>,
  list?: Localized<string[]>,
  action?: PageSection["action"],
): PageSection => ({ id, heading, paragraphs, list, ...(action ? { action } : {}) });

export const pageFixtures: StaticPage[] = [
  {
    slug: "aboutUs",
    banner: "/samples/banner-about.svg",
    title: t("Biz haqimizda", "About us", "О нас"),
    summary: t(
      "Platforma ilmiy jurnallarni nashr etish va ularni ochiq tarqatish uchun yaratilgan.",
      "The platform exists to publish scholarly journals and share them openly.",
      "Платформа создана для издания научных журналов и их открытого распространения.",
    ),
    sections: [
      section(
        "mission",
        t("Bizning vazifamiz", "Our mission", "Наша миссия"),
        tl(
          [
            "Biz tadqiqotchilarga natijalarini tez, sifatli va ochiq nashr etish imkonini beramiz. Har bir maqola mustaqil taqrizdan o'tadi.",
          ],
          [
            "We help researchers publish their results quickly, with quality and in the open. Every article goes through independent peer review.",
          ],
          [
            "Мы помогаем исследователям публиковать результаты быстро, качественно и открыто. Каждая статья проходит независимое рецензирование.",
          ],
        ),
      ),
      section(
        "values",
        t("Tamoyillarimiz", "Our principles", "Наши принципы"),
        tl(
          ["Ishimizda quyidagi tamoyillarga amal qilamiz:"],
          ["Our work follows these principles:"],
          ["В работе мы следуем таким принципам:"],
        ),
        tl(
          [
            "Ochiq kirish",
            "Shaffof taqriz jarayoni",
            "Nashr etikasiga qat'iy rioya",
            "Mualliflarga hurmat va tezkor javob",
          ],
          [
            "Open access",
            "A transparent peer-review process",
            "Strict publication ethics",
            "Respect for authors and fast responses",
          ],
          [
            "Открытый доступ",
            "Прозрачное рецензирование",
            "Строгое соблюдение публикационной этики",
            "Уважение к авторам и быстрые ответы",
          ],
        ),
      ),
    ],
  },
  {
    slug: "author-guidelines",
    banner: "/samples/banner-guidelines.svg",
    title: t("Mualliflar uchun qo'llanma", "Guidelines to Authors", "Руководство для авторов"),
    summary: t(
      "Qo'lyozmani tayyorlash va yuborish talablari.",
      "Requirements for preparing and submitting a manuscript.",
      "Требования к подготовке и подаче рукописи.",
    ),
    sections: [
      section(
        "purpose",
        t("Qo'llanmaning maqsadi", "Purpose of these guidelines", "Цель руководства"),
        tl(
          [
            "Ushbu qo'llanma qo'lyozmani tayyorlash, etika talablari, yuborish va taqriz jarayonini tushuntiradi. Yuborishdan oldin tanlangan jurnal sahifasini ham o'qing.",
          ],
          [
            "These guidelines explain manuscript preparation, ethics requirements, submission and peer review. Please also read the page of the chosen journal before submitting.",
          ],
          [
            "Это руководство объясняет подготовку рукописи, этические требования, подачу и рецензирование. Перед подачей прочитайте также страницу выбранного журнала.",
          ],
        ),
      ),
      section(
        "before",
        t("Yuborishdan oldin", "Before you submit", "Перед подачей"),
        tl(
          ["Yuborishdan oldin quyidagilarni tasdiqlang:"],
          ["Before submitting, confirm that:"],
          ["Перед подачей убедитесь, что:"],
        ),
        tl(
          [
            "Qo'lyozma jurnal yo'nalishiga mos",
            "Ish asl va avval nashr etilmagan",
            "Qo'lyozma boshqa jurnalda ko'rib chiqilmayapti",
            "Barcha mualliflar yuborishga rozi",
          ],
          [
            "The manuscript fits the journal's scope",
            "The work is original and not published before",
            "The manuscript is not under review elsewhere",
            "All authors agree to the submission",
          ],
          [
            "Рукопись соответствует тематике журнала",
            "Работа оригинальна и ранее не публиковалась",
            "Рукопись не рассматривается в другом журнале",
            "Все авторы согласны с подачей",
          ],
        ),
      ),
      section(
        "types",
        t("Maqola turlari", "Article types", "Типы статей"),
        tl(
          ["Jurnallar quyidagi turdagi qo'lyozmalarni qabul qiladi:"],
          ["The journals accept the following manuscript types:"],
          ["Журналы принимают рукописи следующих типов:"],
        ),
        tl(
          ["Ilmiy maqola", "Sharh maqola", "Qisqa xabar"],
          ["Full research article", "Review article", "Short communication"],
          ["Научная статья", "Обзорная статья", "Краткое сообщение"],
        ),
      ),
      section(
        "preparation",
        t("Qo'lyozmani tayyorlash", "Manuscript preparation", "Подготовка рукописи"),
        tl(
          [
            "Qo'lyozma Microsoft Word formatida, sarlavha, annotatsiya, kalit so'zlar, kirish, material va usullar, natijalar va muhokama, xulosa va adabiyotlar bo'limlari bilan yuboriladi.",
          ],
          [
            "Submit the manuscript in Microsoft Word format with a title, abstract, keywords, introduction, materials and methods, results and discussion, conclusion and references.",
          ],
          [
            "Рукопись подаётся в формате Microsoft Word и содержит название, аннотацию, ключевые слова, введение, материалы и методы, результаты и обсуждение, заключение и список литературы.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "publication-ethics",
    banner: "/samples/banner-policy.svg",
    title: t("Nashr etikasi", "Publication Ethics", "Публикационная этика"),
    summary: t(
      "Mualliflar, muharrirlar va taqrizchilar uchun etika qoidalari.",
      "Ethics rules for authors, editors and reviewers.",
      "Этические правила для авторов, редакторов и рецензентов.",
    ),
    sections: [
      section(
        "principles",
        t("Asosiy qoidalar", "Core rules", "Основные правила"),
        tl(
          [
            "Plagiat, ma'lumotlarni soxtalashtirish va bir ishni bir necha joyga yuborish taqiqlanadi. Qoidabuzarlik aniqlansa, maqola rad etiladi yoki nashrdan qaytariladi.",
          ],
          [
            "Plagiarism, data fabrication and duplicate submission are not allowed. If misconduct is found, the article is rejected or retracted.",
          ],
          [
            "Плагиат, фальсификация данных и повторная подача запрещены. При выявлении нарушения статья отклоняется или отзывается.",
          ],
        ),
      ),
      section(
        "conflicts",
        t("Manfaatlar to'qnashuvi", "Conflicts of interest", "Конфликт интересов"),
        tl(
          [
            "Mualliflar, muharrirlar va taqrizchilar ishga ta'sir qilishi mumkin bo'lgan har qanday moliyaviy yoki shaxsiy manfaatni oshkor qiladi.",
          ],
          [
            "Authors, editors and reviewers disclose any financial or personal interest that could affect the work.",
          ],
          [
            "Авторы, редакторы и рецензенты раскрывают любые финансовые или личные интересы, способные повлиять на работу.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "apc",
    banner: "/samples/banner-policy.svg",
    title: t(
      "Maqolani nashrga tayyorlash to'lovi (APC)",
      "Article Processing Charges (APC)",
      "Плата за обработку статьи (APC)",
    ),
    summary: t(
      "Ochiq kirishdagi maqola xarajatlari haqida.",
      "About the costs of open-access publication.",
      "О расходах на публикацию в открытом доступе.",
    ),
    sections: [
      section(
        "what",
        t("APC nima uchun kerak", "What APC covers", "Что покрывает APC"),
        tl(
          [
            "APC taqriz jarayonini tashkil etish, tahrir, sahifalash, DOI berish va maqolani doimiy saqlash xarajatlarini qoplaydi. To'lov faqat maqola qabul qilingandan keyin so'raladi.",
          ],
          [
            "The APC covers organising peer review, editing, layout, DOI registration and permanent archiving. Payment is requested only after acceptance.",
          ],
          [
            "APC покрывает организацию рецензирования, редактирование, вёрстку, присвоение DOI и постоянное хранение. Оплата запрашивается только после принятия статьи.",
          ],
        ),
      ),
      section(
        "amount",
        t("Miqdor", "Amount", "Размер"),
        tl(
          ["To'lov miqdori va imtiyozlar har bir jurnal sahifasida e'lon qilinadi."],
          ["The amount and any waivers are published on each journal's page."],
          ["Размер оплаты и льготы указываются на странице каждого журнала."],
        ),
      ),
    ],
  },
  {
    slug: "peer-review-process-article",
    banner: "/samples/banner-policy.svg",
    title: t("Taqriz jarayoni", "Peer Review Process", "Процесс рецензирования"),
    summary: t(
      "Qo'lyozma yuborilgandan nashrgacha.",
      "From submission to publication.",
      "От подачи до публикации.",
    ),
    sections: [
      section(
        "steps",
        t("Bosqichlar", "Steps", "Этапы"),
        tl(
          ["Har bir qo'lyozma quyidagi bosqichlardan o'tadi:"],
          ["Every manuscript goes through these steps:"],
          ["Каждая рукопись проходит следующие этапы:"],
        ),
        tl(
          [
            "Tahririyat tomonidan dastlabki tekshiruv",
            "Ikki yoki undan ortiq mustaqil taqrizchiga yuborish",
            "Muharrir qarori: qabul, qayta ishlash yoki rad",
            "Nashrga tayyorlash va onlayn chop etish",
          ],
          [
            "Initial editorial screening",
            "Review by two or more independent reviewers",
            "Editor's decision: accept, revise or reject",
            "Production and online publication",
          ],
          [
            "Первичная проверка редакцией",
            "Рецензирование двумя и более независимыми рецензентами",
            "Решение редактора: принять, доработать или отклонить",
            "Подготовка и онлайн-публикация",
          ],
        ),
      ),
      section(
        "blind",
        t("Ikki tomonlama yashirin taqriz", "Double-blind review", "Двойное слепое рецензирование"),
        tl(
          ["Taqrizchi muallifni, muallif esa taqrizchini bilmaydi."],
          ["Reviewers do not know the authors, and authors do not know the reviewers."],
          ["Рецензенты не знают авторов, а авторы — рецензентов."],
        ),
      ),
    ],
  },
  {
    slug: "role-of-editor",
    banner: "/samples/banner-policy.svg",
    title: t("Muharrirning vazifalari", "Role of Editors", "Обязанности редакторов"),
    summary: t(
      "Muharrirlar uchun qoidalar.",
      "Responsibilities of editors.",
      "Обязанности редакторов.",
    ),
    sections: [
      section(
        "duties",
        t("Asosiy vazifalar", "Main duties", "Основные обязанности"),
        tl(["Muharrir:"], ["The editor:"], ["Редактор:"]),
        tl(
          [
            "qo'lyozmalarni faqat ilmiy sifati bo'yicha baholaydi",
            "taqrizchilarni xolis tanlaydi",
            "maxfiylikni saqlaydi",
            "qarorlarni asoslab beradi",
          ],
          [
            "judges manuscripts only on scientific merit",
            "chooses reviewers impartially",
            "keeps manuscripts confidential",
            "explains every decision",
          ],
          [
            "оценивает рукописи только по научной ценности",
            "беспристрастно выбирает рецензентов",
            "соблюдает конфиденциальность",
            "обосновывает решения",
          ],
        ),
      ),
    ],
  },
  {
    slug: "role-of-reviewers",
    banner: "/samples/banner-policy.svg",
    title: t("Taqrizchilarning vazifalari", "Role of Reviewers", "Обязанности рецензентов"),
    summary: t(
      "Taqrizchilar uchun qoidalar.",
      "Responsibilities of reviewers.",
      "Обязанности рецензентов.",
    ),
    sections: [
      section(
        "duties",
        t("Asosiy vazifalar", "Main duties", "Основные обязанности"),
        tl(
          [
            "Taqrizchi qo'lyozmani belgilangan muddatda, xolis va asosli baholaydi, maxfiylikni saqlaydi va manfaatlar to'qnashuvi bo'lsa, taklifdan voz kechadi.",
          ],
          [
            "A reviewer assesses the manuscript on time, fairly and with reasons, keeps it confidential and declines when there is a conflict of interest.",
          ],
          [
            "Рецензент оценивает рукопись в срок, объективно и обоснованно, соблюдает конфиденциальность и отказывается при конфликте интересов.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "role-of-author",
    banner: "/samples/banner-policy.svg",
    title: t("Mualliflarning vazifalari", "Role of Authors", "Обязанности авторов"),
    summary: t(
      "Mualliflar uchun qoidalar.",
      "Responsibilities of authors.",
      "Обязанности авторов.",
    ),
    sections: [
      section(
        "duties",
        t("Asosiy vazifalar", "Main duties", "Основные обязанности"),
        tl(
          [
            "Muallif asl ishni yuboradi, manbalarga to'g'ri havola beradi, barcha hammualliflarni ko'rsatadi va taqrizchilar izohlariga o'z vaqtida javob beradi.",
          ],
          [
            "Authors submit original work, cite sources correctly, list all co-authors and answer reviewers' comments on time.",
          ],
          [
            "Авторы подают оригинальную работу, корректно цитируют источники, указывают всех соавторов и своевременно отвечают на замечания рецензентов.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "for-readers",
    banner: "/samples/banner-about.svg",
    title: t("O'quvchilar uchun", "For Readers", "Читателям"),
    summary: t(
      "Maqolalarni o'qish va ulardan foydalanish.",
      "Reading and reusing articles.",
      "Чтение и использование статей.",
    ),
    sections: [
      section(
        "access",
        t("Bepul o'qish", "Free to read", "Свободное чтение"),
        tl(
          [
            "Barcha maqolalar ro'yxatdan o'tmasdan bepul o'qiladi va yuklab olinadi. Iqtibos keltirishda maqolaning DOI raqamidan foydalaning.",
          ],
          [
            "All articles can be read and downloaded free of charge without registration. Please use the article DOI when citing.",
          ],
          [
            "Все статьи можно читать и скачивать бесплатно без регистрации. При цитировании используйте DOI статьи.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "open-access",
    banner: "/samples/banner-about.svg",
    title: t("Ochiq kirish", "Open Access", "Открытый доступ"),
    summary: t("Ochiq kirish siyosati.", "Open-access policy.", "Политика открытого доступа."),
    sections: [
      section(
        "policy",
        t("Siyosat", "Policy", "Политика"),
        tl(
          [
            "Barcha maqolalar nashr etilgan kundan boshlab Creative Commons Attribution (CC BY 4.0) litsenziyasi ostida ochiq kirishda bo'ladi.",
          ],
          [
            "All articles are open access from the day of publication under the Creative Commons Attribution (CC BY 4.0) licence.",
          ],
          [
            "Все статьи находятся в открытом доступе с даты публикации по лицензии Creative Commons Attribution (CC BY 4.0).",
          ],
        ),
      ),
    ],
  },
  {
    slug: "copyright",
    banner: "/samples/banner-policy.svg",
    title: t("Mualliflik huquqi", "Copyright", "Авторское право"),
    summary: t(
      "Mualliflik huquqi va litsenziya.",
      "Copyright and licence.",
      "Авторское право и лицензия.",
    ),
    sections: [
      section(
        "rights",
        t("Huquqlar", "Rights", "Права"),
        tl(
          [
            "Mualliflik huquqi mualliflarda qoladi. Mualliflar jurnalga maqolani CC BY 4.0 litsenziyasi asosida nashr etish huquqini beradi.",
          ],
          [
            "Authors keep the copyright. They grant the journal the right to publish the article under the CC BY 4.0 licence.",
          ],
          [
            "Авторское право остаётся за авторами. Они предоставляют журналу право публиковать статью по лицензии CC BY 4.0.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "privacy-policy",
    banner: "/samples/banner-policy.svg",
    title: t("Maxfiylik siyosati", "Privacy Policy", "Политика конфиденциальности"),
    summary: t(
      "Shaxsiy ma'lumotlardan foydalanish.",
      "How personal data is used.",
      "Использование персональных данных.",
    ),
    sections: [
      section(
        "data",
        t("Qanday ma'lumotlar yig'iladi", "What we collect", "Какие данные собираются"),
        tl(
          [
            "Biz faqat nashr jarayoni uchun zarur ma'lumotlarni (ism, elektron pochta, muassasa) yig'amiz va ularni uchinchi shaxslarga bermaymiz.",
          ],
          [
            "We collect only the data needed for publishing (name, email, institution) and never pass it to third parties.",
          ],
          [
            "Мы собираем только данные, необходимые для публикации (имя, e-mail, организация), и не передаём их третьим лицам.",
          ],
        ),
      ),
    ],
  },
  {
    slug: "terms-conditions",
    banner: "/samples/banner-policy.svg",
    title: t("Foydalanish shartlari", "Terms and Conditions", "Условия использования"),
    summary: t(
      "Saytdan foydalanish shartlari.",
      "Terms for using the site.",
      "Условия использования сайта.",
    ),
    sections: [
      section(
        "use",
        t("Umumiy shartlar", "General terms", "Общие условия"),
        tl(
          [
            "Saytdan foydalanib, siz nashr etikasi va ushbu shartlarga rioya qilishga rozilik bildirasiz.",
          ],
          ["By using the site you agree to follow publication ethics and these terms."],
          ["Используя сайт, вы соглашаетесь соблюдать публикационную этику и эти условия."],
        ),
      ),
    ],
  },
  {
    slug: "submit-your-research",
    banner: "/samples/banner-guidelines.svg",
    title: t("Tadqiqotingizni yuboring", "Submit Your Research", "Отправьте исследование"),
    summary: t(
      "Qo'lyozma yuborish tartibi.",
      "How to submit a manuscript.",
      "Как отправить рукопись.",
    ),
    sections: [
      section(
        "how",
        t("Qanday ishlaydi", "How it works", "Как это работает"),
        tl(
          ["Yuborish uch qadamdan iborat:"],
          ["Submission takes three steps:"],
          ["Подача состоит из трёх шагов:"],
        ),
        tl(
          [
            "Hisobingizga kiring yoki ro'yxatdan o'ting",
            "Jurnalni tanlang va qo'lyozma formasini to'ldiring",
            "Tasdiq xatini oling va jarayonni kabinetda kuzating",
          ],
          [
            "Sign in or register",
            "Choose a journal and fill in the manuscript form",
            "Receive a confirmation and follow progress in your dashboard",
          ],
          [
            "Войдите или зарегистрируйтесь",
            "Выберите журнал и заполните форму рукописи",
            "Получите подтверждение и следите за статусом в кабинете",
          ],
        ),
        {
          label: t("Qo'lyozma yuborish", "Submit a manuscript", "Отправить рукопись"),
          href: "/submit-manuscript",
        },
      ),
      section(
        "checklist",
        t("Muallif uchun tekshiruv ro'yxati", "Author checklist", "Чек-лист автора"),
        tl(
          ["Yuborishdan oldin mualliflar uchun qo'llanma va nashr etikasi sahifalarini o'qing."],
          ["Before submitting, read the author guidelines and the publication ethics pages."],
          ["Перед подачей прочитайте руководство для авторов и страницу о публикационной этике."],
        ),
      ),
    ],
  },
];
