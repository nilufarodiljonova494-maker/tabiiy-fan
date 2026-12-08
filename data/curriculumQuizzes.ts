export interface QuizQuestion {
  q: string;
  a: string[];
  correct: number;
}

export interface ChapterQuizBank {
  id: string;
  grade: 3 | 4;
  chapterLabel: string;
  title: string;
  questions: QuizQuestion[];
}

export interface GameCatalogItem {
  id: string;
  title: string;
  subtitle: string;
  grade: string;
  url: string;
  fileName: string;
  native2p?: boolean;
}

export const CURRICULUM_QUIZ_BANKS: ChapterQuizBank[] = [
  {
    id: '8',
    grade: 3,
    chapterLabel: '3-sinf · 1-Bob',
    title: 'Hayvonlar',
    questions: [
      {
        q: "Qaysi hayvon sutemizuvchi hisoblanadi?",
        a: ["Fil", "Baliq", "Ilon", "Kapalak"],
        correct: 0
      },
      {
        q: "Qaysi hayvon suvda ham, quruqlikda ham yashay oladi?",
        a: ["Arslon", "Baqa", "Burgut", "Akula"],
        correct: 1
      },
      {
        q: "Qushlarning tanasi nima bilan qoplangan?",
        a: ["Jun", "Tangacha", "Pat", "Teri"],
        correct: 2
      },
      {
        q: "Eng katta sutemizuvchi hayvon qaysi?",
        a: ["Fil", "Jirafa", "Ko'k kit", "Begemot"],
        correct: 2
      },
      {
        q: "Hasharotlarning necha juft oyog'i bor?",
        a: ["2 juft", "3 juft", "4 juft", "5 juft"],
        correct: 1
      }
    ]
  },
  {
    id: '2',
    grade: 3,
    chapterLabel: '3-sinf · 2-Bob',
    title: "O'simliklar",
    questions: [
      {
        q: "O'simliklarning oziqlanish jarayoni nima deb ataladi?",
        a: ["Nafas olish", "Fotosintez", "O'sish", "Bug'lanish"],
        correct: 1
      },
      {
        q: "O'simlikni tuproqda ushlab turuvchi organ qaysi?",
        a: ["Barg", "Poya", "Ildiz", "Gul"],
        correct: 2
      },
      {
        q: "Qaysi organ quyosh nurini yutadi va ozuqa tayyorlaydi?",
        a: ["Ildiz", "Barg", "Meva", "Urug'"],
        correct: 1
      },
      {
        q: "O'simlikning ko'payish organi nima?",
        a: ["Ildiz", "Poya", "Gul", "Barg"],
        correct: 2
      },
      {
        q: "Suv va minerallarni ildizdan bargga yetkazuvchi qism?",
        a: ["Meva", "Poya", "Tikan", "Ildizpoya"],
        correct: 1
      }
    ]
  },
  {
    id: '6',
    grade: 3,
    chapterLabel: '3-sinf · 3-Bob',
    title: 'Yer sayyorasi',
    questions: [
      {
        q: "Yerning eng ichki qismi nima deb ataladi?",
        a: ["Mantiya", "Yadro", "Yer qobig'i", "Litosfera"],
        correct: 1
      },
      {
        q: "Yer o'z o'qi atrofida bir marta aylanishi uchun qancha vaqt ketadi?",
        a: ["1 yil", "1 oy", "24 soat", "12 soat"],
        correct: 2
      },
      {
        q: "Dunyo okeanining necha foizini suv tashkil etadi?",
        a: ["50%", "71%", "90%", "30%"],
        correct: 1
      },
      {
        q: "Yerning Quyosh atrofida aylanishi nimaga sabab bo'ladi?",
        a: ["Kun va tun almashinishi", "Fasllar almashinishi", "Oy tutilishi", "Toshqinlar"],
        correct: 1
      },
      {
        q: "Yer qobig'ining eng yuqori qattiq qatlami nima?",
        a: ["Mantiya", "Yadro", "Litosfera", "Atmosfera"],
        correct: 2
      }
    ]
  },
  {
    id: '7',
    grade: 3,
    chapterLabel: '3-sinf · 4-Bob',
    title: 'Iqlim va ob-havo',
    questions: [
      {
        q: "Ob-havoni o'rganadigan fan nima deb ataladi?",
        a: ["Biologiya", "Meteorologiya", "Geografiya", "Astronomiya"],
        correct: 1
      },
      {
        q: "Havo harorati nima bilan o'lchanadi?",
        a: ["Barometr", "Gigrometr", "Termometr", "Anemometr"],
        correct: 2
      },
      {
        q: "Yog'in turlariga nimalar kiradi?",
        a: ["Shamol va quyosh", "Yomg'ir, qor, do'l", "Tuman va bulut", "Issiq va sovuq"],
        correct: 1
      },
      {
        q: "Fasllar almashinishiga asosiy sabab nima?",
        a: ["Yerning o'z o'qi atrofida aylanishi", "Yerning Quyosh atrofida og'ma holda aylanishi", "Oyning harakati", "Bulutlarning ko'payishi"],
        correct: 1
      },
      {
        q: "Shamol nima?",
        a: ["Havoning gorizontal harakati", "Yomg'ir yog'ishi", "Quyosh nuri", "Bulutlarning to'planishi"],
        correct: 0
      }
    ]
  },
  {
    id: '9',
    grade: 4,
    chapterLabel: '4-sinf · 1-Bob',
    title: 'Men tadqiqotchiman',
    questions: [
      {
        q: "Tadqiqotchi birinchi navbatda nima qilishi kerak?",
        a: ["Xulosa chiqarish", "Kuzatish", "Tajriba o'tkazish", "Savol berish"],
        correct: 1
      },
      {
        q: "Ilmiy tadqiqotda faraz nima?",
        a: ["Aniq javob", "Taxminiy javob", "Tajriba natijasi", "Kitobdagi ma'lumot"],
        correct: 1
      },
      {
        q: "Kuzatish natijalarini qayerga qayd etish kerak?",
        a: ["Xotiraga", "Tadqiqotchi kundaligiga", "Hech qayerga", "Faqat rasmga olish kerak"],
        correct: 1
      },
      {
        q: "Tajriba o'tkazishdan maqsad nima?",
        a: ["Vaqt o'tkazish", "Farazni tekshirish", "Rasmga tushish", "O'yin o'ynash"],
        correct: 1
      },
      {
        q: "Tadqiqot yakunida nima qilinadi?",
        a: ["Yangi savol beriladi", "Xulosa chiqariladi", "Kuzatish boshlanadi", "Hammasi to'xtatiladi"],
        correct: 1
      }
    ]
  },
  {
    id: '10',
    grade: 4,
    chapterLabel: '4-sinf · 2-Bob',
    title: "O'simliklar (4-sinf)",
    questions: [
      {
        q: "O'simliklar o'sishi uchun nimalar kerak?",
        a: ["Faqat suv", "Suv, yorug'lik, havo va ozuqa", "Faqat tuproq", "Faqat quyosh nuri"],
        correct: 1
      },
      {
        q: "Fotosintez jarayoni nima?",
        a: ["O'simlikning uxlashi", "O'simlikning quyosh nuri yordamida ozuqa tayyorlashi", "Barglarning to'kilishi", "Ildizning o'sishi"],
        correct: 1
      },
      {
        q: "O'simlikning qaysi qismi suv va mineral moddalarni so'radi?",
        a: ["Barg", "Gullari", "Ildiz", "Poyasi"],
        correct: 2
      },
      {
        q: "Barglarning yashil rangda bo'lishiga nima sabab bo'ladi?",
        a: ["Suv", "Xlorofill", "Tuproq", "Havo"],
        correct: 1
      },
      {
        q: "O'simliklar nafas olganda havoga nima chiqaradi?",
        a: ["Karbonat angidrid", "Azot", "Kislorod", "Vodorod"],
        correct: 2
      }
    ]
  },
  {
    id: '11',
    grade: 4,
    chapterLabel: '4-sinf · 3-Bob',
    title: 'Hayvonlar (4-sinf)',
    questions: [
      {
        q: "Hayvonlar o'z ozuqasini qanday topadi?",
        a: ["Fotosintez orqali", "Boshqa o'simlik va hayvonlarni iste'mol qilish orqali", "Faqat suv ichish orqali", "Tuproqdan oladi"],
        correct: 1
      },
      {
        q: "Umurtqali hayvonlarga qaysilar kiradi?",
        a: ["Hasharotlar", "Baliqlar, qushlar, sutemizuvchilar", "Chuvalchanglar", "Sakkizoyoqlar"],
        correct: 1
      },
      {
        q: "Yirtqich hayvonlar nima bilan oziqlanadi?",
        a: ["Faqat o't bilan", "Boshqa hayvonlar bilan", "Meva va sabzavotlar bilan", "Donlar bilan"],
        correct: 1
      },
      {
        q: "Hayvonlar nafas olganda nima chiqaradi?",
        a: ["Kislorod", "Karbonat angidrid", "Azot", "Vodorod"],
        correct: 1
      },
      {
        q: "Qaysi hayvonlar ham suvda, ham quruqlikda yashay oladi?",
        a: ["Baliqlar", "Suvda ham quruqlikda yashovchilar (amfibiyalar)", "Sudralib yuruvchilar", "Qushlar"],
        correct: 1
      }
    ]
  },
  {
    id: '12',
    grade: 4,
    chapterLabel: '4-sinf · 4-Bob',
    title: 'Odamning tuzilishi',
    questions: [
      {
        q: "Odam tanasining asosiy tayanchi nima?",
        a: ["Mushaklar", "Skelet (suyaklar)", "Teri", "Yurak"],
        correct: 1
      },
      {
        q: "Qaysi organ qonni butun tana bo'ylab haydaydi?",
        a: ["O'pka", "Miya", "Yurak", "Oshqozon"],
        correct: 2
      },
      {
        q: "Nafas olganda havo qayerga boradi?",
        a: ["Oshqozonga", "Yurakka", "O'pkaga", "Buyraklarga"],
        correct: 2
      },
      {
        q: "Ovqat hazm qilish qayerdan boshlanadi?",
        a: ["Oshqozondan", "Og'iz bo'shlig'idan", "Ichakdan", "Qizilo'ngachdan"],
        correct: 1
      },
      {
        q: "Tanamizni boshqaradigan markaz qaysi?",
        a: ["Yurak", "Miya", "Jigar", "O'pka"],
        correct: 1
      }
    ]
  },
  {
    id: '13',
    grade: 4,
    chapterLabel: '4-sinf · 5-Bob',
    title: 'Yer va koinot',
    questions: [
      {
        q: "Quyosh tizimida nechta sayyora bor?",
        a: ["7 ta", "8 ta", "9 ta", "10 ta"],
        correct: 1
      },
      {
        q: "Yerga eng yaqin yulduz qaysi?",
        a: ["Sirius", "Qutb yulduzi", "Quyosh", "Vega"],
        correct: 2
      },
      {
        q: "Yer o'z o'qi atrofida bir marta aylanishi uchun qancha vaqt ketadi?",
        a: ["1 yil", "1 oy", "24 soat", "12 soat"],
        correct: 2
      },
      {
        q: "Oy nima?",
        a: ["Sayyora", "Yulduz", "Yerning tabiiy yo'ldoshi", "Kometaning bir qismi"],
        correct: 2
      },
      {
        q: "Quyosh tizimidagi eng katta sayyora qaysi?",
        a: ["Mars", "Venera", "Yupiter", "Saturn"],
        correct: 2
      }
    ]
  }
];

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'katakli-naqsh',
    title: 'Katakli Naqsh (Nikitin kubiklari)',
    subtitle: "Namunaga qarab 2×2 va 3×3 shakllarni yig'ish o'yini",
    grade: '3-4-sinf · Mantiq',
    url: '/games/katakli-naqsh.html',
    fileName: 'katakli-naqsh.html',
    native2p: true
  },
  {
    id: 'xotira-matritsasi',
    title: 'Xotira Matritsasi',
    subtitle: "Yorug' kataklarni eslab qoling va tezda toping",
    grade: '3-4-sinf · Xotira',
    url: '/games/xotira-matritsasi.html',
    fileName: 'xotira-matritsasi.html',
    native2p: true
  },
  {
    id: 'hayvonlar-3',
    title: 'Hayvonlar Dunyosi (Mozaika)',
    subtitle: 'Kartalarni ochib, juft hayvonlarni topish',
    grade: '3-sinf · 1-bob',
    url: '/games/hayvonlar-olami-oyini.html',
    fileName: 'hayvonlar-olami-oyini.html'
  },
  {
    id: 'osimliklar-3',
    title: "O'simliklar Dunyosi (4 xil o'yin)",
    subtitle: "Mozaika, tartiblash, bo'shliq to'ldirish va hayot sikli",
    grade: '3-sinf · 2-bob',
    url: '/games/osimliklar-dunyosi.html',
    fileName: 'osimliklar-dunyosi.html'
  },
  {
    id: 'yer-3',
    title: 'Yer Sayyorasi — Qahramonlar',
    subtitle: 'Kontinentlar, okeanlar va ekologik missiyalar',
    grade: '3-sinf · 3-bob',
    url: '/games/yer-sayyorasi-sirlari.html',
    fileName: 'yer-sayyorasi-sirlari.html'
  },
  {
    id: 'iqlim-3',
    title: 'Iqlim va Ob-havo',
    subtitle: "Suv aylanishi, yog'ingarchilik va ob-havo hodisalari",
    grade: '3-sinf · 4-bob',
    url: '/games/iqlim-va-ob-havo.html',
    fileName: 'iqlim-va-ob-havo.html'
  },
  {
    id: 'tadqiqotchi-4',
    title: 'Men Tadqiqotchiman',
    subtitle: 'Virtual laboratoriya, lupa va iz topish',
    grade: '4-sinf · 1-bob',
    url: '/games/tadqiqotchi-oyini.html',
    fileName: 'tadqiqotchi-oyini.html'
  },
  {
    id: 'osimliklar-4',
    title: "O'simliklar Sirlari",
    subtitle: "Barg tuzilishi, o'simlik a'zolari va moslik o'yini",
    grade: '4-sinf · 2-bob',
    url: '/games/osimliklar-sirlari.html',
    fileName: 'osimliklar-sirlari.html'
  },
  {
    id: 'fotosintez-4',
    title: 'Niholjon — Fotosintez',
    subtitle: "Quyosh, suv va CO₂ orqali fotosintez hosil qilish",
    grade: '4-sinf · 2-bob',
    url: '/games/fotosintez-oyini.html',
    fileName: 'fotosintez-oyini.html'
  },
  {
    id: 'hayvonlar-4',
    title: 'Tabiat Tadqiqotchisi (Hayvonlar)',
    subtitle: '8 bosqichli hayvonlar olami sayohati',
    grade: '4-sinf · 3-bob',
    url: '/games/hayvonlar-oyini.html',
    fileName: 'hayvonlar-oyini.html'
  },
  {
    id: 'odam-4',
    title: 'Odamning Tuzilishi — Robot Ziyrak',
    subtitle: "Inson tana a'zolari va vazifalari",
    grade: '4-sinf · 4-bob',
    url: '/games/odamning-tuzilishi.html',
    fileName: 'odamning-tuzilishi.html'
  },
  {
    id: 'koinot-4',
    title: 'Kosmik Sarguzasht (Yer va Koinot)',
    subtitle: 'Sayyoralar va koinot sirlari bo‘ylab sayohat',
    grade: '4-sinf · 5-bob',
    url: '/games/yer-va-koinot-oyini.html',
    fileName: 'yer-va-koinot-oyini.html'
  }
];
