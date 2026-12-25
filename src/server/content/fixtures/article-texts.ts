import type { ArticleText, Localized } from "../types";

/**
 * Full text of sample articles (abstract, keywords, authors, sections, references).
 * Invented placeholder content; references point to fictional "sample" sources.
 * Articles without an entry show only their metadata.
 */
const t = (uz: string, en: string, ru: string): Localized => ({ uz, en, ru });
const tl = (uz: string[], en: string[], ru: string[]): Localized<string[]> => ({ uz, en, ru });

const headings = {
  introduction: t("Kirish", "Introduction", "Введение"),
  methods: t("Material va usullar", "Materials and methods", "Материалы и методы"),
  results: t("Natijalar va muhokama", "Results and discussion", "Результаты и обсуждение"),
  conclusion: t("Xulosa", "Conclusion", "Заключение"),
};

export const articleTextFixtures: ArticleText[] = [
  {
    articleNo: "AT-0961",
    submittedAt: "2026-07-02",
    acceptedAt: "2026-10-14",
    authors: [
      { name: "Sh. Rasulov", affiliations: [1], corresponding: true, email: "author1@example.com" },
      { name: "G. Abdullayeva", affiliations: [1, 2] },
    ],
    affiliations: tl(
      [
        "Namunaviy agrar universiteti, Toshkent, O'zbekiston",
        "Namunaviy paxtachilik ilmiy markazi, Toshkent, O'zbekiston",
      ],
      [
        "Sample Agrarian University, Tashkent, Uzbekistan",
        "Sample Cotton Research Centre, Tashkent, Uzbekistan",
      ],
      [
        "Образцовый аграрный университет, Ташкент, Узбекистан",
        "Образцовый научный центр хлопководства, Ташкент, Узбекистан",
      ],
    ),
    abstract: t(
      "Tuproq sho'rlanishi g'o'za hosildorligini cheklovchi asosiy omillardan biridir. Ushbu namunaviy tadqiqotda olti g'o'za navining tuz stressiga chidamliligi ikki mavsum davomida dala sharoitida baholandi. Unib chiqish, o'simlik bo'yi, ko'saklar soni va tola hosili o'lchandi. Ikki nav sho'rlangan maydonlarda barqaror hosil berdi va ular keyingi seleksiya ishlari uchun tavsiya etiladi.",
      "Soil salinity is one of the main factors limiting cotton yield. In this sample study, the salt-stress tolerance of six cotton varieties was assessed in the field over two seasons. Emergence, plant height, boll number and lint yield were measured. Two varieties gave stable yields on saline plots and are recommended for further breeding work.",
      "Засоление почвы — один из главных факторов, ограничивающих урожайность хлопчатника. В этом учебном исследовании солеустойчивость шести сортов хлопчатника оценивалась в полевых условиях в течение двух сезонов. Измерялись всхожесть, высота растений, число коробочек и урожай волокна. Два сорта дали стабильный урожай на засолённых участках и рекомендованы для дальнейшей селекции.",
    ),
    keywords: tl(
      ["G'o'za", "Sho'rlanish", "Tuz stressi", "Nav sinovi", "Hosildorlik"],
      ["Cotton", "Salinity", "Salt stress", "Variety trial", "Yield"],
      ["Хлопчатник", "Засоление", "Солевой стресс", "Сортоиспытание", "Урожайность"],
    ),
    sections: [
      {
        id: "introduction",
        heading: headings.introduction,
        paragraphs: tl(
          [
            "Sug'oriladigan yerlarning katta qismi turli darajada sho'rlangan. Tuzga chidamli navlarni tanlash melioratsiya xarajatlarini kamaytirishning eng arzon yo'llaridan biridir (Namuna va Muallif, 2021).",
          ],
          [
            "A large share of irrigated land is saline to some degree. Choosing salt-tolerant varieties is one of the cheapest ways to reduce reclamation costs (Sample and Author, 2021).",
          ],
          [
            "Значительная часть орошаемых земель в той или иной степени засолена. Выбор солеустойчивых сортов — один из самых дешёвых способов снизить затраты на мелиорацию (Образец и Автор, 2021).",
          ],
        ),
      },
      {
        id: "methods",
        heading: headings.methods,
        paragraphs: tl(
          [
            "Tajriba 2024–2025 yillarda kuchsiz va o'rtacha sho'rlangan ikki maydonda, to'rt takrorlikda o'tkazildi. Har bir bo'lakchada unib chiqish, o'simlik bo'yi, ko'saklar soni va tola hosili qayd etildi.",
          ],
          [
            "The trial ran in 2024–2025 on two plots with low and moderate salinity, in four replications. Emergence, plant height, boll number and lint yield were recorded for every plot.",
          ],
          [
            "Опыт проводился в 2024–2025 годах на двух участках со слабым и средним засолением в четырёх повторностях. На каждой делянке учитывались всхожесть, высота растений, число коробочек и урожай волокна.",
          ],
        ),
      },
      {
        id: "results",
        heading: headings.results,
        paragraphs: tl(
          [
            "O'rtacha sho'rlangan maydonda hosil navlar bo'yicha 18–41 foizga kamaydi. Eng kichik pasayish ikki navda kuzatildi; ularning ko'saklar soni nazoratdan ishonchli farq qilmadi.",
          ],
          [
            "On the moderately saline plot, yield fell by 18–41 per cent depending on the variety. The smallest loss was seen in two varieties whose boll number did not differ significantly from the control.",
          ],
          [
            "На участке со средним засолением урожай снизился на 18–41 % в зависимости от сорта. Наименьшие потери отмечены у двух сортов, число коробочек которых достоверно не отличалось от контроля.",
          ],
        ),
      },
      {
        id: "conclusion",
        heading: headings.conclusion,
        paragraphs: tl(
          [
            "Tanlangan ikki nav sho'rlangan yerlar uchun istiqbolli. Natijalarni boshqa tuproq-iqlim sharoitlarida tekshirish tavsiya etiladi.",
          ],
          [
            "The two selected varieties are promising for saline land. Testing them under other soil and climate conditions is recommended.",
          ],
          [
            "Два отобранных сорта перспективны для засолённых земель. Рекомендуется проверить их в других почвенно-климатических условиях.",
          ],
        ),
      },
    ],
    references: [
      "Sample, A. and Author, B. (2021). Salt tolerance screening in field crops. Sample Journal of Crop Science, 12(3): 45-53.",
      "Example, C. (2019). Managing saline soils under irrigation. Sample Press, Tashkent.",
      "Placeholder, D., Sample, A. and Test, E. (2023). Cotton growth under salinity. Sample Agronomy Reports, 7(1): 1-9.",
    ],
    pdf: "/samples/pdf/AT-0961.pdf",
  },
  {
    articleNo: "AT-1001",
    submittedAt: "2026-08-11",
    acceptedAt: "2026-11-27",
    authors: [
      { name: "A. Karimov", affiliations: [1], corresponding: true, email: "author2@example.com" },
      { name: "S. Tursunova", affiliations: [2] },
      { name: "B. Aliyev", affiliations: [1] },
    ],
    affiliations: tl(
      [
        "Namunaviy agrar universiteti, Toshkent, O'zbekiston",
        "Namunaviy suv xo'jaligi instituti, Toshkent, O'zbekiston",
      ],
      [
        "Sample Agrarian University, Tashkent, Uzbekistan",
        "Sample Institute of Water Management, Tashkent, Uzbekistan",
      ],
      [
        "Образцовый аграрный университет, Ташкент, Узбекистан",
        "Образцовый институт водного хозяйства, Ташкент, Узбекистан",
      ],
    ),
    abstract: t(
      "Qurg'oqchil hududlarda suv tanqisligi kuzgi bug'doy hosilini cheklaydi. Namunaviy tajribada tomchilatib sug'orish an'anaviy egatlab sug'orish bilan taqqoslandi. Tomchilatib sug'orishda suv sarfi 32 foizga kamaydi, don hosili esa 9 foizga oshdi. Natijalar suv tejovchi texnologiyalarni kengroq qo'llash maqsadga muvofiqligini ko'rsatadi.",
      "Water scarcity limits winter wheat yield in arid regions. In a sample trial, drip irrigation was compared with conventional furrow irrigation. Drip irrigation used 32 per cent less water and raised grain yield by 9 per cent. The results support wider use of water-saving technologies.",
      "Дефицит воды ограничивает урожай озимой пшеницы в засушливых районах. В учебном опыте капельное орошение сравнивалось с традиционным бороздковым поливом. При капельном орошении расход воды снизился на 32 %, а урожай зерна вырос на 9 %. Результаты подтверждают целесообразность более широкого применения водосберегающих технологий.",
    ),
    keywords: tl(
      ["Tomchilatib sug'orish", "Kuzgi bug'doy", "Suv tejash", "Qurg'oqchil hudud"],
      ["Drip irrigation", "Winter wheat", "Water saving", "Arid region"],
      ["Капельное орошение", "Озимая пшеница", "Водосбережение", "Засушливый регион"],
    ),
    sections: [
      {
        id: "introduction",
        heading: headings.introduction,
        paragraphs: tl(
          [
            "Bug'doy mintaqaning asosiy oziq-ovqat ekinidir. Sug'orish suvini tejash iqlim o'zgarishi sharoitida tobora muhim bo'lib bormoqda (Misol, 2022).",
          ],
          [
            "Wheat is the region's main food crop. Saving irrigation water is becoming ever more important as the climate changes (Example, 2022).",
          ],
          [
            "Пшеница — основная продовольственная культура региона. Экономия поливной воды становится всё важнее в условиях изменения климата (Пример, 2022).",
          ],
        ),
      },
      {
        id: "methods",
        heading: headings.methods,
        paragraphs: tl(
          [
            "Ikki variant (tomchilatib va egatlab sug'orish) uch takrorlikda sinaldi. Suv sarfi hisoblagichlar bilan o'lchandi, hosil har bir bo'lakchada alohida yig'ildi.",
          ],
          [
            "Two treatments (drip and furrow) were tested in three replications. Water use was measured with meters and yield was harvested separately for each plot.",
          ],
          [
            "Два варианта (капельный и бороздковый полив) испытывались в трёх повторностях. Расход воды измерялся счётчиками, урожай убирался отдельно с каждой делянки.",
          ],
        ),
      },
      {
        id: "results",
        heading: headings.results,
        paragraphs: tl(
          [
            "Tomchilatib sug'orishda mavsumiy suv sarfi gektariga 4 100 m³ ni, egatlab sug'orishda 6 050 m³ ni tashkil etdi. Don hosili mos ravishda 6,1 va 5,6 t/ga bo'ldi.",
          ],
          [
            "Seasonal water use was 4,100 m³/ha under drip and 6,050 m³/ha under furrow irrigation. Grain yield was 6.1 and 5.6 t/ha respectively.",
          ],
          [
            "Сезонный расход воды составил 4 100 м³/га при капельном и 6 050 м³/га при бороздковом поливе. Урожай зерна — 6,1 и 5,6 т/га соответственно.",
          ],
        ),
      },
      {
        id: "conclusion",
        heading: headings.conclusion,
        paragraphs: tl(
          [
            "Tomchilatib sug'orish suvni tejaydi va hosilni oshiradi. Iqtisodiy samaradorlikni baholash keyingi bosqichda o'tkaziladi.",
          ],
          [
            "Drip irrigation saves water and raises yield. An economic assessment will follow in the next stage.",
          ],
          [
            "Капельное орошение экономит воду и повышает урожай. Экономическая оценка будет проведена на следующем этапе.",
          ],
        ),
      },
    ],
    references: [
      "Example, C. (2022). Irrigation water saving in Central Asia. Sample Water Review, 4(2): 10-19.",
      "Sample, A. and Test, E. (2020). Drip irrigation of cereals. Sample Journal of Crop Science, 11(1): 22-30.",
    ],
    pdf: "/samples/pdf/AT-1001.pdf",
  },
  {
    articleNo: "BE-1961",
    submittedAt: "2026-06-20",
    acceptedAt: "2026-10-30",
    authors: [
      { name: "R. Sobirov", affiliations: [1], corresponding: true, email: "author3@example.com" },
      { name: "Y. Karimova", affiliations: [2] },
    ],
    affiliations: tl(
      [
        "Namunaviy botanika bog'i, Toshkent, O'zbekiston",
        "Namunaviy o'rmon xo'jaligi instituti, Toshkent, O'zbekiston",
      ],
      [
        "Sample Botanical Garden, Tashkent, Uzbekistan",
        "Sample Forestry Institute, Tashkent, Uzbekistan",
      ],
      [
        "Образцовый ботанический сад, Ташкент, Узбекистан",
        "Образцовый институт лесного хозяйства, Ташкент, Узбекистан",
      ],
    ),
    abstract: t(
      "Archa o'rmonlari tog' ekotizimlarida tuproqni himoya qiladi va suv rejimini boshqaradi. Namunaviy tadqiqotda 12 ta doimiy maydonchada yosh archa nihollari soni va o'sishi besh yil kuzatildi. Mollar boqilmaydigan maydonchalarda nihollar zichligi uch baravar yuqori bo'ldi.",
      "Juniper forests protect soil and regulate water in mountain ecosystems. In a sample study, the number and growth of young juniper seedlings were followed on 12 permanent plots for five years. Seedling density was three times higher on plots without grazing.",
      "Арчовые леса защищают почву и регулируют водный режим горных экосистем. В учебном исследовании численность и рост молодых сеянцев арчи прослеживались на 12 постоянных площадках в течение пяти лет. На площадках без выпаса плотность сеянцев была втрое выше.",
    ),
    keywords: tl(
      ["Archa", "O'rmon tiklanishi", "Tog' ekotizimi", "Yaylov"],
      ["Juniper", "Forest regeneration", "Mountain ecosystem", "Grazing"],
      ["Арча", "Восстановление леса", "Горная экосистема", "Выпас"],
    ),
    sections: [
      {
        id: "introduction",
        heading: headings.introduction,
        paragraphs: tl(
          ["Archa sekin o'sadi va tabiiy tiklanishi ko'p omillarga bog'liq (Namuna, 2018)."],
          [
            "Juniper grows slowly and its natural regeneration depends on many factors (Sample, 2018).",
          ],
          [
            "Арча растёт медленно, и её естественное возобновление зависит от многих факторов (Образец, 2018).",
          ],
        ),
      },
      {
        id: "methods",
        heading: headings.methods,
        paragraphs: tl(
          ["Har bir maydoncha 20 × 20 m. Nihollar har yili kuzda sanaldi va bo'yi o'lchandi."],
          ["Each plot measured 20 × 20 m. Seedlings were counted and measured every autumn."],
          ["Каждая площадка 20 × 20 м. Сеянцы ежегодно осенью подсчитывались и измерялись."],
        ),
      },
      {
        id: "results",
        heading: headings.results,
        paragraphs: tl(
          [
            "To'siq bilan o'ralgan maydonchalarda o'rtacha zichlik gektariga 620 ta, ochiq maydonchalarda 210 ta nihol bo'ldi.",
          ],
          ["Mean density was 620 seedlings per hectare on fenced plots and 210 on open plots."],
          [
            "Средняя плотность составила 620 сеянцев на гектар на огороженных площадках и 210 — на открытых.",
          ],
        ),
      },
      {
        id: "conclusion",
        heading: headings.conclusion,
        paragraphs: tl(
          ["Mol boqishni cheklash archa o'rmonlarini tiklashning samarali yo'lidir."],
          ["Limiting grazing is an effective way to restore juniper forests."],
          ["Ограничение выпаса — эффективный способ восстановления арчовых лесов."],
        ),
      },
    ],
    references: [
      "Sample, A. (2018). Regeneration of mountain conifers. Sample Forestry Notes, 3(2): 5-14.",
      "Test, E. and Example, C. (2021). Grazing and forest recovery. Sample Ecology Letters, 9(4): 70-81.",
    ],
    pdf: "/samples/pdf/BE-1961.pdf",
  },
  {
    articleNo: "BE-2001",
    submittedAt: "2026-08-30",
    acceptedAt: "2026-11-25",
    authors: [
      { name: "D. Rahimova", affiliations: [1], corresponding: true, email: "author4@example.com" },
      { name: "O. Ergashev", affiliations: [1] },
      { name: "L. Nazarova", affiliations: [2] },
      { name: "F. Xolmatov", affiliations: [2] },
    ],
    affiliations: tl(
      [
        "Namunaviy tabiiy fanlar instituti, Samarqand, O'zbekiston",
        "Namunaviy geoinformatika markazi, Nukus, O'zbekiston",
      ],
      [
        "Sample Institute of Natural Sciences, Samarkand, Uzbekistan",
        "Sample Geoinformatics Centre, Nukus, Uzbekistan",
      ],
      [
        "Образцовый институт естественных наук, Самарканд, Узбекистан",
        "Образцовый центр геоинформатики, Нукус, Узбекистан",
      ],
    ),
    abstract: t(
      "Orol bo'yi hududida o'simliklar qoplami so'nggi o'n yilliklarda keskin o'zgardi. Namunaviy tadqiqotda 2000–2025 yillardagi sun'iy yo'ldosh tasvirlari asosida NDVI indeksi tahlil qilindi. Qurigan dengiz tubida butazorlar maydoni ortgani, deltada esa qamishzorlar qisqargani aniqlandi.",
      "Vegetation cover in the Aral Sea region has changed sharply in recent decades. In a sample study, NDVI was analysed from satellite images for 2000–2025. Shrubland expanded on the dried seabed, while reed beds in the delta shrank.",
      "Растительный покров Приаралья резко изменился за последние десятилетия. В учебном исследовании по спутниковым снимкам 2000–2025 годов анализировался индекс NDVI. На осушенном дне моря площадь кустарников выросла, а тростниковые заросли в дельте сократились.",
    ),
    keywords: tl(
      ["Orol dengizi", "NDVI", "Masofaviy zondlash", "O'simliklar qoplami"],
      ["Aral Sea", "NDVI", "Remote sensing", "Vegetation cover"],
      ["Аральское море", "NDVI", "Дистанционное зондирование", "Растительный покров"],
    ),
    sections: [
      {
        id: "introduction",
        heading: headings.introduction,
        paragraphs: tl(
          [
            "Orol dengizining qurishi mintaqa ekotizimlarini tubdan o'zgartirdi (Misol va Namuna, 2020).",
          ],
          [
            "The drying of the Aral Sea has transformed the region's ecosystems (Example and Sample, 2020).",
          ],
          [
            "Высыхание Аральского моря коренным образом изменило экосистемы региона (Пример и Образец, 2020).",
          ],
        ),
      },
      {
        id: "methods",
        heading: headings.methods,
        paragraphs: tl(
          [
            "Har besh yilda olingan bulutsiz yozgi tasvirlar tanlandi va NDVI qiymatlari sinflarga ajratildi.",
          ],
          [
            "Cloud-free summer images were selected every five years and NDVI values were classified.",
          ],
          [
            "Отбирались безоблачные летние снимки с шагом пять лет, значения NDVI классифицировались.",
          ],
        ),
      },
      {
        id: "results",
        heading: headings.results,
        paragraphs: tl(
          [
            "Butazorlar maydoni 2000 yildagiga nisbatan 2,4 baravar oshdi, qamishzorlar esa 38 foizga qisqardi.",
          ],
          ["Shrubland grew 2.4-fold compared with 2000, while reed beds shrank by 38 per cent."],
          [
            "Площадь кустарников выросла в 2,4 раза по сравнению с 2000 годом, тростники сократились на 38 %.",
          ],
        ),
      },
      {
        id: "conclusion",
        heading: headings.conclusion,
        paragraphs: tl(
          [
            "Sun'iy yo'ldosh monitoringi qurigan dengiz tubini ko'kalamzorlashtirish ishlarini rejalashtirishda foydali.",
          ],
          ["Satellite monitoring helps plan the greening of the dried seabed."],
          ["Спутниковый мониторинг помогает планировать озеленение осушенного дна."],
        ),
      },
    ],
    references: [
      "Example, C. and Sample, A. (2020). Ecosystem change after lake desiccation. Sample Ecology Letters, 8(1): 1-12.",
      "Placeholder, D. (2017). NDVI time series for arid lands. Sample Remote Sensing Notes, 2(3): 33-41.",
    ],
    pdf: "/samples/pdf/BE-2001.pdf",
  },
];
