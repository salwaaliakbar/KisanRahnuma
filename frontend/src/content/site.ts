/**
 * All website copy in one place, in English, Urdu and Sindhi. Edit team members, timeline and
 * services here; the pages read from this file and need no changes.
 *
 * Every piece of text is an `L` object ({ en, ur, sd }) - TypeScript refuses one with a language
 * missing. `{name}` placeholders are filled in by the page (see `tr` in src/lib/siteLanguage.tsx).
 * People's names are kept in English on purpose, so they are never misspelled.
 */

import type { L } from "../lib/siteLanguage";

export const SITE = {
  name: "KisanRahnuma",
  // Shown on the Contact page and in the footer. Replace with the project's real details.
  email: "support@kisanrahnuma.com",
  location: { en: "Sukkur, Sindh, Pakistan", ur: "سکھر، سندھ، پاکستان", sd: "سکر، سنڌ، پاڪستان" } as L,
  districts: [
    { en: "Sukkur", ur: "سکھر", sd: "سکر" },
    { en: "Khairpur", ur: "خیرپور", sd: "خيرپور" },
    { en: "Ghotki", ur: "گھوٹکی", sd: "گهوٽڪي" },
  ] as L[],
  languages: ["سنڌي", "اردو", "English"],
};

/** Month names for the timeline, January first. */
export const MONTHS: Record<keyof L, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"],
  sd: ["جنوري", "فيبروري", "مارچ", "اپريل", "مئي", "جون", "جولاءِ", "آگسٽ", "سيپٽمبر", "آڪٽوبر", "نومبر", "ڊسمبر"],
};

/** Short texts used across the pages: navigation, headings, buttons and labels. */
export const TEXT = {
  // navigation and layout
  navHome: { en: "Home", ur: "ہوم", sd: "هوم" },
  navAbout: { en: "About", ur: "تعارف", sd: "تعارف" },
  navServices: { en: "Services", ur: "سروسز", sd: "سروسز" },
  navTimeline: { en: "Timeline", ur: "ٹائم لائن", sd: "ٽائيم لائين" },
  navTeam: { en: "Team", ur: "ٹیم", sd: "ٽيم" },
  navContact: { en: "Contact", ur: "رابطہ", sd: "رابطو" },
  logoHome: { en: "KisanRahnuma home", ur: "کسان رہنما ہوم", sd: "ڪسان رهنما هوم" },
  openMenu: { en: "Open menu", ur: "مینو کھولیں", sd: "مينيو کوليو" },
  closeMenu: { en: "Close menu", ur: "مینو بند کریں", sd: "مينيو بند ڪريو" },
  language: { en: "Language", ur: "زبان", sd: "ٻولي" },
  footerAbout: {
    en: "A free WhatsApp assistant helping farmers in Sindh grow more, earn fairly and adapt to a changing climate.",
    ur: "ایک مفت واٹس ایپ اسسٹنٹ جو سندھ کے کسانوں کو زیادہ پیداوار، منصفانہ آمدنی اور بدلتے موسم کے مطابق ڈھلنے میں مدد دیتا ہے۔",
    sd: "هڪ مفت واٽس ايپ اسسٽنٽ جيڪو سنڌ جي هارين کي وڌيڪ پيداوار، مناسب آمدني ۽ بدلجندڙ موسم مطابق پاڻ کي ڍالڻ ۾ مدد ڏئي ٿو.",
  },
  explore: { en: "Explore", ur: "مزید دیکھیں", sd: "وڌيڪ ڏسو" },
  webChatDemo: { en: "Web chat demo", ur: "ویب چیٹ ڈیمو", sd: "ويب چيٽ ڊيمو" },
  projectPeriod: {
    en: "Project period: November 2026 to March 2027.",
    ur: "منصوبے کی مدت: نومبر 2026 تا مارچ 2027۔",
    sd: "منصوبي جو عرصو: نومبر 2026 کان مارچ 2027.",
  },
  homeTitle: { en: "KisanRahnuma: Farmer Assistant", ur: "کسان رہنما: کسانوں کا مددگار", sd: "ڪسان رهنما: هارين جو مددگار" },

  // chat page header
  demoBadge: {
    en: "Demo · some answers use sample data",
    ur: "ڈیمو · کچھ جوابات نمونے کے ڈیٹا پر مبنی ہیں",
    sd: "ڊيمو · ڪجهه جواب نموني جي ڊيٽا تي ٻڌل آهن",
  },
  backToWebsite: { en: "← Website", ur: "→ ویب سائٹ", sd: "→ ويب سائيٽ" },

  // WhatsApp buttons
  chatOnWhatsApp: { en: "Chat on WhatsApp", ur: "واٹس ایپ پر بات کریں", sd: "واٽس ايپ تي ڳالهايو" },
  whatsApp: { en: "WhatsApp", ur: "واٹس ایپ", sd: "واٽس ايپ" },
  openWebChat: { en: "Open web chat", ur: "ویب چیٹ کھولیں", sd: "ويب چيٽ کوليو" },
  whatsAppSoon: {
    en: "WhatsApp is launching soon. Opens the web version of the chatbot.",
    ur: "واٹس ایپ جلد شروع ہو رہا ہے۔ یہ چیٹ بوٹ کا ویب ورژن کھولتا ہے۔",
    sd: "واٽس ايپ جلد شروع ٿي رهيو آهي. هي چيٽ بوٽ جو ويب ورزن کولي ٿو.",
  },
  chatWithUs: { en: "Chat with KisanRahnuma", ur: "کسان رہنما سے بات کریں", sd: "ڪسان رهنما سان ڳالهايو" },
  chatWithUsWhatsApp: {
    en: "Chat with KisanRahnuma on WhatsApp",
    ur: "واٹس ایپ پر کسان رہنما سے بات کریں",
    sd: "واٽس ايپ تي ڪسان رهنما سان ڳالهايو",
  },

  // hero
  heroEyebrow: {
    en: "For the farmers of {districts} and all of Sindh",
    ur: "{districts} اور پورے سندھ کے کسانوں کے لیے",
    sd: "{districts} ۽ سڄي سنڌ جي هارين لاءِ",
  },
  heroTitle: { en: "Farming advice in your pocket,", ur: "کھیتی باڑی کے مشورے آپ کی جیب میں،", sd: "پوک جا مشورا توهان جي کيسي ۾،" },
  heroTitleHighlight: { en: "in your language.", ur: "آپ کی اپنی زبان میں۔", sd: "توهان جي پنهنجي ٻوليءَ ۾." },
  heroIntro: {
    en: "KisanRahnuma is a free WhatsApp assistant for farmers. Get weather alerts, crop rates, credit and certification guidance, and answers to farming questions in Sindhi, Urdu and English.",
    ur: "کسان رہنما کسانوں کے لیے ایک مفت واٹس ایپ اسسٹنٹ ہے۔ موسم کے الرٹ، فصلوں کے نرخ، قرض اور سرٹیفیکیشن کی رہنمائی، اور کھیتی باڑی کے سوالوں کے جواب سندھی، اردو اور انگریزی میں حاصل کریں۔",
    sd: "ڪسان رهنما هارين لاءِ هڪ مفت واٽس ايپ اسسٽنٽ آهي. موسم جا الرٽ، فصلن جا اگهه، قرض ۽ سرٽيفڪيشن جي رهنمائي، ۽ پوک بابت سوالن جا جواب سنڌي، اردو ۽ انگريزي ۾ حاصل ڪريو.",
  },
  exploreServices: { en: "Explore services", ur: "سروسز دیکھیں", sd: "سروسز ڏسو" },
  heroPerks: [
    { en: "Free for every farmer", ur: "ہر کسان کے لیے مفت", sd: "هر هاريءَ لاءِ مفت" },
    { en: "No app, no sign-up", ur: "نہ کوئی ایپ، نہ رجسٹریشن", sd: "نه ڪا ايپ، نه رجسٽريشن" },
    { en: "Answers any time of day", ur: "دن ہو یا رات، کسی بھی وقت جواب", sd: "ڏينهن هجي يا رات، ڪنهن به وقت جواب" },
  ],

  // example conversation in the hero phone ({brand} and {bold} are shown in bold); the answer is from the farmer booklet
  mockLabel: {
    en: "Example WhatsApp conversation with KisanRahnuma",
    ur: "کسان رہنما کے ساتھ واٹس ایپ گفتگو کی مثال",
    sd: "ڪسان رهنما سان واٽس ايپ ڳالهه ٻولهه جو مثال",
  },
  mockOnline: { en: "online", ur: "آن لائن", sd: "آن لائن" },
  mockHi: { en: "Hi", ur: "السلام علیکم", sd: "السلام عليڪم" },
  mockWelcome: {
    en: "Welcome to {brand}! What would you like to know?",
    ur: "{brand} میں خوش آمدید! آپ کیا جاننا چاہتے ہیں؟",
    sd: "{brand} ۾ ڀليڪار! توهان ڇا ڄاڻڻ چاهيو ٿا؟",
  },
  mockBrand: { en: "KisanRahnuma", ur: "کسان رہنما", sd: "ڪسان رهنما" },
  // The same labels as the bot's menu buttons (backend app/i18n).
  mockOptions: [
    { en: "Weather", ur: "موسم", sd: "موسم" },
    { en: "Crop Rates", ur: "فصلوں کے نرخ", sd: "فصلن جا اگهه" },
    { en: "Ask Anything", ur: "کچھ بھی پوچھیں", sd: "ڪجهه به پڇو" },
  ],
  mockQuestion: { en: "Should I burn the crop residue?", ur: "کیا باقیات اور پرالی جلا دوں؟", sd: "ڇا ناڙ ۽ پلال ساڙيان؟" },
  mockAnswer: {
    en: "{bold} Mix crop residue into the soil, or make compost: dung, leaves and residue in layers in a pit.",
    ur: "{bold} باقیات زمین میں ملائیں، یا کمپوسٹ بنائیں: گوبر، پتے اور باقیات گڑھے میں تہوں میں رکھیں۔",
    sd: "{bold} فصلن جا باقيات زمين ۾ ملايو، يا ڪمپوسٽ ٺاهيو: ڇيڻو، پن ۽ ناڙ کڏ ۾ تهن ۾ رکو.",
  },
  mockAnswerBold: { en: "No, don't burn it.", ur: "نہیں، نہ جلائیں۔", sd: "نه، نه ساڙيو." },
  mockHelpful: { en: "Was this helpful?", ur: "کیا یہ مفید تھا؟", sd: "ڇا هي فائديمند هو؟" },

  // stats
  stats: [
    { value: "5", label: { en: "farmer services", ur: "کسانوں کے لیے سروسز", sd: "هارين لاءِ سروسز" } },
    {
      value: "3",
      label: { en: "languages: Sindhi, Urdu, English", ur: "زبانیں: سندھی، اردو، انگریزی", sd: "ٻوليون: سنڌي، اردو، انگريزي" },
    },
    { value: "3", label: { en: "pilot districts in Sindh", ur: "سندھ کے پائلٹ اضلاع", sd: "سنڌ جا پائلٽ ضلعا" } },
    {
      value: "0",
      label: { en: "phone numbers in usage records", ur: "استعمال کے ریکارڈ میں فون نمبر", sd: "استعمال جي رڪارڊ ۾ فون نمبر" },
    },
  ],

  // about
  aboutEyebrow: { en: "About KisanRahnuma", ur: "کسان رہنما کا تعارف", sd: "ڪسان رهنما جو تعارف" },
  aboutTitle: {
    en: "A trusted guide (rahnuma) for every kisan",
    ur: "ہر کسان کے لیے ایک قابلِ بھروسہ رہنما",
    sd: "هر هاريءَ لاءِ هڪ ڀروسي جوڳو رهنما",
  },
  aboutP1: {
    en: "Small farmers in Sindh make big decisions every season, often without timely information on weather, prices or support schemes. Extension services are stretched thin, and most digital tools are in English or need a smartphone app.",
    ur: "سندھ کے چھوٹے کسان ہر موسم میں بڑے فیصلے کرتے ہیں، اکثر موسم، قیمتوں یا امدادی اسکیموں کے بارے میں بروقت معلومات کے بغیر۔ زرعی توسیعی خدمات کے وسائل کم ہیں، اور زیادہ تر ڈیجیٹل ٹولز انگریزی میں ہیں یا اسمارٹ فون ایپ مانگتے ہیں۔",
    sd: "سنڌ جا ننڍا هاري هر موسم ۾ وڏا فيصلا ڪن ٿا، گهڻو ڪري موسم، اگهن يا امدادي اسڪيمن بابت وقت سر معلومات کان سواءِ. زرعي توسيعي خدمتن وٽ وسيلا گهٽ آهن، ۽ گهڻا ڊجيٽل اوزار انگريزي ۾ آهن يا سمارٽ فون ايپ گهرن ٿا.",
  },
  aboutP2: {
    en: "KisanRahnuma meets farmers where they already are: on WhatsApp. One message brings reliable, local advice in their own language, any time of day.",
    ur: "کسان رہنما کسانوں تک وہاں پہنچتا ہے جہاں وہ پہلے سے موجود ہیں: واٹس ایپ پر۔ ایک پیغام سے قابلِ اعتماد، مقامی مشورہ ان کی اپنی زبان میں، دن کے کسی بھی وقت مل جاتا ہے۔",
    sd: "ڪسان رهنما هارين تائين اتي پهچي ٿو جتي هو اڳ ۾ ئي موجود آهن: واٽس ايپ تي. هڪ پيغام سان ڀروسي جوڳي، مقامي صلاح سندن پنهنجي ٻوليءَ ۾، ڏينهن جي ڪنهن به وقت ملي وڃي ٿي.",
  },
  aboutP3: {
    en: "The project runs from November 2026 to March 2027. It starts with a pilot in {districts}, gathers feedback on every answer, and uses what farmers tell us to improve the service before it grows to more districts.",
    ur: "یہ منصوبہ نومبر 2026 سے مارچ 2027 تک جاری ہے۔ اس کا آغاز {districts} میں پائلٹ سے ہوتا ہے، ہر جواب پر رائے لی جاتی ہے، اور مزید اضلاع تک پھیلنے سے پہلے کسانوں کی رائے سے سروس کو بہتر بنایا جاتا ہے۔",
    sd: "هي منصوبو نومبر 2026 کان مارچ 2027 تائين هلندو. ان جي شروعات {districts} ۾ پائلٽ سان ٿئي ٿي، هر جواب تي راءِ ورتي وڃي ٿي، ۽ وڌيڪ ضلعن تائين وڌڻ کان اڳ هارين جي راءِ سان سروس کي بهتر بڻايو وڃي ٿو.",
  },
  aboutMore: { en: "More about the project", ur: "منصوبے کے بارے میں مزید", sd: "منصوبي بابت وڌيڪ" },
  pillars: [
    {
      title: { en: "In the farmer’s language", ur: "کسان کی اپنی زبان میں", sd: "هاريءَ جي پنهنجي ٻوليءَ ۾" },
      text: {
        en: "Every answer is available in Sindhi, Urdu and English, written in plain words.",
        ur: "ہر جواب سندھی، اردو اور انگریزی میں، آسان الفاظ میں دستیاب ہے۔",
        sd: "هر جواب سنڌي، اردو ۽ انگريزي ۾، سولن لفظن ۾ موجود آهي.",
      },
    },
    {
      title: { en: "Built for a changing climate", ur: "بدلتے موسم کے لیے تیار", sd: "بدلجندڙ موسم لاءِ تيار" },
      text: {
        en: "Heat waves, floods and erratic rain are hitting Sindh harder. Timely, local advice helps farmers adapt.",
        ur: "ہیٹ ویو، سیلاب اور بے ترتیب بارشیں سندھ کو پہلے سے زیادہ متاثر کر رہی ہیں۔ بروقت، مقامی مشورہ کسانوں کو ان حالات کے مطابق ڈھلنے میں مدد دیتا ہے۔",
        sd: "گرمي جون لهرون، ٻوڏون ۽ بي ترتيب مينهن سنڌ کي اڳ کان وڌيڪ متاثر ڪري رهيا آهن. وقت سر، مقامي صلاح هارين کي انهن حالتن مطابق پاڻ کي ڍالڻ ۾ مدد ڏئي ٿي.",
      },
    },
    {
      title: { en: "Private by design", ur: "رازداری کا شروع سے خیال", sd: "رازداري جو شروع کان خيال" },
      text: {
        en: "Farmers choose whether usage is recorded. Records are anonymous and never hold a phone number.",
        ur: "کسان خود طے کرتے ہیں کہ ان کا استعمال ریکارڈ ہو یا نہیں۔ ریکارڈ گمنام ہوتا ہے اور اس میں کبھی فون نمبر نہیں ہوتا۔",
        sd: "هاري پاڻ فيصلو ڪن ٿا ته سندن استعمال رڪارڊ ٿئي يا نه. رڪارڊ گمنام هوندو آهي ۽ ان ۾ ڪڏهن به فون نمبر نه هوندو آهي.",
      },
    },
  ],
  mission: { en: "Mission", ur: "مشن", sd: "مشن" },
  missionText: {
    en: "Give every small farmer in Sindh free, timely and trustworthy farming advice in their own language, through the phone they already use.",
    ur: "سندھ کے ہر چھوٹے کسان کو اس کی اپنی زبان میں، اسی فون کے ذریعے جو وہ پہلے سے استعمال کرتا ہے، مفت، بروقت اور قابلِ اعتماد زرعی مشورہ دینا۔",
    sd: "سنڌ جي هر ننڍي هاريءَ کي سندس پنهنجي ٻوليءَ ۾، ان ئي فون ذريعي جيڪو هو اڳ ۾ ئي استعمال ڪري ٿو، مفت، وقت سر ۽ ڀروسي جوڳي زرعي صلاح ڏيڻ.",
  },
  vision: { en: "Vision", ur: "وژن", sd: "ويزن" },
  visionText: {
    en: "Resilient farming communities that grow more with less water and fewer chemicals, earn fair prices, and stay ahead of climate risks.",
    ur: "مضبوط کسان برادریاں جو کم پانی اور کم کیمیکل سے زیادہ پیداوار لیں، منصفانہ قیمت پائیں، اور موسمیاتی خطرات سے پہلے تیار رہیں۔",
    sd: "مضبوط هاري برادريون جيڪي گهٽ پاڻي ۽ گهٽ ڪيميڪل سان وڌيڪ پيداوار وٺن، مناسب اگهه حاصل ڪن، ۽ موسمياتي خطرن کان اڳ ۾ تيار رهن.",
  },

  // services
  servicesTitle: { en: "Everything a farmer needs, in one chat", ur: "کسان کی ہر ضرورت، ایک ہی چیٹ میں", sd: "هاريءَ جي هر ضرورت، هڪ ئي چيٽ ۾" },
  servicesIntro: {
    en: "Five services, available in a single WhatsApp conversation. Tap a button or just type your question.",
    ur: "پانچ سروسز، ایک ہی واٹس ایپ گفتگو میں۔ بٹن دبائیں یا سیدھا اپنا سوال لکھیں۔",
    sd: "پنج سروسز، هڪ ئي واٽس ايپ ڳالهه ٻولهه ۾. بٽڻ دٻايو يا سڌو پنهنجو سوال لکو.",
  },
  tryNow: { en: "Try it now", ur: "ابھی آزمائیں", sd: "هاڻي آزمايو" },
  tryNowText: {
    en: "Say “Hi” and the assistant will guide you. It takes less than a minute to get started.",
    ur: "“Hi” لکیں اور اسسٹنٹ آپ کی رہنمائی کرے گا۔ شروع کرنے میں ایک منٹ سے بھی کم وقت لگتا ہے۔",
    sd: "“Hi” لکو ۽ اسسٽنٽ توهان جي رهنمائي ڪندو. شروع ڪرڻ ۾ هڪ منٽ کان به گهٽ وقت لڳي ٿو.",
  },
  seeServiceDetails: { en: "See service details", ur: "سروسز کی تفصیل دیکھیں", sd: "سروسز جي تفصيل ڏسو" },
  howEyebrow: { en: "How it works", ur: "یہ کیسے کام کرتا ہے", sd: "هي ڪيئن ڪم ڪري ٿو" },
  howTitle: {
    en: "From “Hi” to helpful advice in four steps",
    ur: "“Hi” سے مفید مشورے تک، چار مراحل میں",
    sd: "“Hi” کان فائديمند صلاح تائين، چئن مرحلن ۾",
  },

  // climate
  climateEyebrow: { en: "Climate & sustainability", ur: "موسم اور پائیداری", sd: "موسم ۽ پائيداري" },
  climateTitle: {
    en: "Helping farms adapt to a changing climate",
    ur: "بدلتے موسم کے مطابق کھیتی کو ڈھالنے میں مدد",
    sd: "بدلجندڙ موسم مطابق پوک کي ڍالڻ ۾ مدد",
  },
  climateIntro: {
    en: "Pakistan is among the countries most affected by climate change, and Sindh’s farmers feel it first: the 2022 floods, record heat and shifting rains. KisanRahnuma turns climate and market data into simple, timely actions.",
    ur: "پاکستان موسمیاتی تبدیلی سے سب سے زیادہ متاثر ہونے والے ممالک میں شامل ہے، اور سندھ کے کسان اسے سب سے پہلے محسوس کرتے ہیں: 2022 کے سیلاب، ریکارڈ گرمی اور بدلتی بارشیں۔ کسان رہنما موسم اور منڈی کے ڈیٹا کو آسان اور بروقت اقدامات میں بدلتا ہے۔",
    sd: "پاڪستان موسمياتي تبديليءَ کان سڀ کان وڌيڪ متاثر ملڪن ۾ شامل آهي، ۽ سنڌ جا هاري ان کي سڀ کان پهرين محسوس ڪن ٿا: 2022 جون ٻوڏون، رڪارڊ گرمي ۽ بدلجندڙ مينهن. ڪسان رهنما موسم ۽ منڊيءَ جي ڊيٽا کي سولن ۽ وقت سر قدمن ۾ بدلائي ٿو.",
  },
  climatePoints: [
    { en: "Water-smart irrigation timed to the forecast", ur: "پیش گوئی کے مطابق پانی بچانے والی آبپاشی", sd: "اڳڪٿي مطابق پاڻي بچائيندڙ آبپاشي" },
    { en: "Early alerts for heat, frost, wind and rain", ur: "گرمی، پالے، تیز ہوا اور بارش کے پیشگی الرٹ", sd: "گرمي، پاري، تيز هوا ۽ مينهن جا اڳواٽ الرٽ" },
    { en: "Guidance on organic and good-practice farming", ur: "آرگینک اور اچھے زرعی طریقوں کی رہنمائی", sd: "آرگينڪ ۽ سٺن زرعي طريقن جي رهنمائي" },
  ],
  sdgIntro: {
    en: "Contributing to the UN Sustainable Development Goals",
    ur: "اقوامِ متحدہ کے پائیدار ترقی کے اہداف میں حصہ",
    sd: "گڏيل قومن جي پائيدار ترقيءَ جي مقصدن ۾ حصو",
  },

  // timeline
  timelineEyebrow: { en: "Project timeline", ur: "منصوبے کی ٹائم لائن", sd: "منصوبي جي ٽائيم لائين" },
  timelineTitle: { en: "November 2026 to March 2027", ur: "نومبر 2026 تا مارچ 2027", sd: "نومبر 2026 کان مارچ 2027" },
  timelineIntroShort: {
    en: "Five months from field research to a working pilot with farmers.",
    ur: "فیلڈ ریسرچ سے کسانوں کے ساتھ کامیاب پائلٹ تک، پانچ مہینے۔",
    sd: "فيلڊ ريسرچ کان هارين سان هلندڙ پائلٽ تائين، پنج مهينا.",
  },
  statusDone: { en: "Completed", ur: "مکمل", sd: "مڪمل" },
  statusNow: { en: "In progress", ur: "جاری", sd: "جاري" },
  statusNext: { en: "Upcoming", ur: "آئندہ", sd: "ايندڙ" },

  // team
  teamEyebrow: { en: "Our team", ur: "ہماری ٹیم", sd: "اسان جي ٽيم" },
  teamTitle: { en: "The people behind KisanRahnuma", ur: "کسان رہنما کے پیچھے لوگ", sd: "ڪسان رهنما جي پويان ماڻهو" },
  teamIntroShort: {
    en: "Agriculture, climate, technology and language experts working with farming communities.",
    ur: "زراعت، موسم، ٹیکنالوجی اور زبان کے ماہرین جو کسان برادریوں کے ساتھ کام کرتے ہیں۔",
    sd: "زراعت، موسم، ٽيڪنالاجي ۽ ٻوليءَ جا ماهر جيڪي هاري برادرين سان گڏ ڪم ڪن ٿا.",
  },
  meetTeam: { en: "Meet the whole team", ur: "پوری ٹیم سے ملیں", sd: "سڄي ٽيم سان ملو" },

  // FAQ and call to action
  faqEyebrow: { en: "FAQ", ur: "عام سوالات", sd: "عام سوال" },
  faqTitle: { en: "Common questions", ur: "اکثر پوچھے جانے والے سوالات", sd: "اڪثر پڇيا ويندڙ سوال" },
  faqIntro: { en: "Can’t find your answer? Send us a message.", ur: "اپنا جواب نہیں ملا؟ ہمیں پیغام بھیجیں۔", sd: "پنهنجو جواب نه مليو؟ اسان کي پيغام موڪليو." },
  ctaTitle: {
    en: "Start a conversation with KisanRahnuma",
    ur: "کسان رہنما سے بات چیت شروع کریں",
    sd: "ڪسان رهنما سان ڳالهه ٻولهه شروع ڪريو",
  },
  ctaText: {
    en: "Send “Hi” on WhatsApp and get farming advice in Sindhi, Urdu or English. Free for every farmer.",
    ur: "واٹس ایپ پر “Hi” بھیجیں اور سندھی، اردو یا انگریزی میں زرعی مشورہ حاصل کریں۔ ہر کسان کے لیے مفت۔",
    sd: "واٽس ايپ تي “Hi” موڪليو ۽ سنڌي، اردو يا انگريزي ۾ زرعي صلاح حاصل ڪريو. هر هاريءَ لاءِ مفت.",
  },
  tryWebDemo: { en: "Try the web demo", ur: "ویب ڈیمو آزمائیں", sd: "ويب ڊيمو آزمايو" },

  // page banners
  aboutPageTitle: {
    en: "Reliable farming advice for the farmers of Sindh",
    ur: "سندھ کے کسانوں کے لیے قابلِ اعتماد زرعی مشورہ",
    sd: "سنڌ جي هارين لاءِ ڀروسي جوڳي زرعي صلاح",
  },
  aboutPageIntro: {
    en: "KisanRahnuma (“farmer’s guide”) is a WhatsApp chatbot that brings weather, market, credit and farming knowledge to small farmers in their own language.",
    ur: "کسان رہنما (یعنی “کسان کا رہنما”) ایک واٹس ایپ چیٹ بوٹ ہے جو موسم، منڈی، قرض اور کھیتی باڑی کی معلومات چھوٹے کسانوں تک ان کی اپنی زبان میں پہنچاتا ہے۔",
    sd: "ڪسان رهنما (يعني “هاريءَ جو رهنما”) هڪ واٽس ايپ چيٽ بوٽ آهي جيڪو موسم، منڊي، قرض ۽ پوک بابت معلومات ننڍن هارين تائين سندن پنهنجي ٻوليءَ ۾ پهچائي ٿو.",
  },
  servicesPageTitle: { en: "Five services in one WhatsApp chat", ur: "ایک واٹس ایپ چیٹ میں پانچ سروسز", sd: "هڪ واٽس ايپ چيٽ ۾ پنج سروسز" },
  servicesPageIntro: {
    en: "Every service works in Sindhi, Urdu and English. Each answer ends with a quick “Was this helpful?” so we can keep improving.",
    ur: "ہر سروس سندھی، اردو اور انگریزی میں کام کرتی ہے۔ ہر جواب کے آخر میں مختصر سوال “کیا یہ مفید تھا؟” ہوتا ہے تاکہ ہم بہتری لاتے رہیں۔",
    sd: "هر سروس سنڌي، اردو ۽ انگريزي ۾ ڪم ڪري ٿي. هر جواب جي آخر ۾ مختصر سوال “ڇا هي فائديمند هو؟” هوندو آهي ته جيئن اسان بهتري آڻيندا رهون.",
  },
  timelinePageIntro: {
    en: "From listening to farmers, to a working WhatsApp assistant, to a pilot in three districts of Sindh.",
    ur: "کسانوں کی بات سننے سے، ایک کارآمد واٹس ایپ اسسٹنٹ تک، اور پھر سندھ کے تین اضلاع میں پائلٹ تک۔",
    sd: "هارين جي ڳالهه ٻڌڻ کان، هڪ ڪارائتي واٽس ايپ اسسٽنٽ تائين، ۽ پوءِ سنڌ جي ٽن ضلعن ۾ پائلٽ تائين.",
  },
  teamPageIntro: {
    en: "A team of agriculture, climate, technology and language specialists working alongside farming communities.",
    ur: "زراعت، موسم، ٹیکنالوجی اور زبان کے ماہرین کی ٹیم جو کسان برادریوں کے ساتھ مل کر کام کرتی ہے۔",
    sd: "زراعت، موسم، ٽيڪنالاجي ۽ ٻوليءَ جي ماهرن جي ٽيم جيڪا هاري برادرين سان گڏجي ڪم ڪري ٿي.",
  },
  contactTitle: { en: "Get in touch", ur: "ہم سے رابطہ کریں", sd: "اسان سان رابطو ڪريو" },
  contactIntro: {
    en: "Farmers can reach the assistant on WhatsApp any time. For partnerships and everything else, contact the team.",
    ur: "کسان کسی بھی وقت واٹس ایپ پر اسسٹنٹ سے رابطہ کر سکتے ہیں۔ شراکت داری اور دیگر معاملات کے لیے ٹیم سے رابطہ کریں۔",
    sd: "هاري ڪنهن به وقت واٽس ايپ تي اسسٽنٽ سان رابطو ڪري سگهن ٿا. ڀائيواري ۽ ٻين معاملن لاءِ ٽيم سان رابطو ڪريو.",
  },
  contactWhatsAppText: {
    en: "Farmers: message us and the assistant replies instantly.",
    ur: "کسان: ہمیں پیغام بھیجیں اور اسسٹنٹ فوراً جواب دیتا ہے۔",
    sd: "هاري: اسان کي پيغام موڪليو ۽ اسسٽنٽ فوري جواب ڏئي ٿو.",
  },
  contactWhatsAppSoon: {
    en: "Our WhatsApp number launches soon. Until then, try the web version of the chatbot.",
    ur: "ہمارا واٹس ایپ نمبر جلد شروع ہوگا۔ تب تک چیٹ بوٹ کا ویب ورژن آزمائیں۔",
    sd: "اسان جو واٽس ايپ نمبر جلد شروع ٿيندو. تيستائين چيٽ بوٽ جو ويب ورزن آزمايو.",
  },
  email: { en: "Email", ur: "ای میل", sd: "اي ميل" },
  contactEmailText: {
    en: "Partnerships, research and media enquiries.",
    ur: "شراکت داری، تحقیق اور میڈیا سے متعلق سوالات۔",
    sd: "ڀائيواري، تحقيق ۽ ميڊيا بابت سوال.",
  },
  location: { en: "Location", ur: "مقام", sd: "هنڌ" },
  contactLocationText: {
    en: "Working with farmers in {districts}.",
    ur: "{districts} کے کسانوں کے ساتھ کام کر رہے ہیں۔",
    sd: "{districts} جي هارين سان گڏ ڪم ڪري رهيا آهيون.",
  },
} satisfies Record<string, L | L[] | { title: L; text: L }[] | { value: string; label: L }[]>;

export type Service = {
  key: "weather" | "rates" | "credit" | "certifications" | "ask";
  title: L;
  summary: L;
  points: L[];
};

export const SERVICES: Service[] = [
  {
    key: "weather",
    title: { en: "Weather & farm advice", ur: "موسم اور کھیتی کے مشورے", sd: "موسم ۽ پوک جا مشورا" },
    summary: {
      en: "A 3-day forecast for your district, with advice on when to irrigate, spray and harvest.",
      ur: "آپ کے ضلع کے لیے 3 دن کی پیش گوئی، اور یہ مشورہ کہ کب پانی دیں، کب اسپرے کریں اور کب فصل کاٹیں۔",
      sd: "توهان جي ضلعي لاءِ 3 ڏينهن جي اڳڪٿي، ۽ صلاح ته ڪڏهن پاڻي ڏيو، ڪڏهن اسپري ڪريو ۽ ڪڏهن فصل لڻو.",
    },
    points: [
      { en: "Rain, heat, frost and wind alerts", ur: "بارش، گرمی، پالے اور تیز ہوا کے الرٹ", sd: "مينهن، گرمي، پاري ۽ تيز هوا جا الرٽ" },
      { en: "Advice on when to irrigate and spray", ur: "پانی دینے اور اسپرے کے وقت کا مشورہ", sd: "پاڻي ڏيڻ ۽ اسپري جي وقت بابت صلاح" },
      { en: "District-level forecasts", ur: "ضلعی سطح کی پیش گوئی", sd: "ضلعي سطح جي اڳڪٿي" },
    ],
  },
  {
    key: "rates",
    title: { en: "Crop rates", ur: "فصلوں کے نرخ", sd: "فصلن جا اگهه" },
    summary: {
      en: "Current market rates for major crops in your local mandi, with the seasonal trend.",
      ur: "آپ کی مقامی منڈی میں بڑی فصلوں کے موجودہ نرخ، اور موسمی رجحان۔",
      sd: "توهان جي مقامي منڊيءَ ۾ وڏن فصلن جا موجوده اگهه، ۽ موسمي رجحان.",
    },
    points: [
      { en: "Cotton, wheat, rice, sugarcane and dates", ur: "کپاس، گندم، چاول، گنا اور کھجور", sd: "ڪپهه، ڪڻڪ، چانور، ڪمند ۽ کجور" },
      { en: "Summer and winter price trends", ur: "گرمی اور سردی کے موسم میں قیمتوں کا رجحان", sd: "اونهاري ۽ سياري ۾ اگهن جو رجحان" },
      { en: "Expected price range", ur: "متوقع قیمت کی حد", sd: "متوقع اگهه جي حد" },
    ],
  },
  {
    key: "credit",
    title: { en: "Credit information", ur: "قرض کی معلومات", sd: "قرض جي معلومات" },
    summary: {
      en: "Plain-language guides to farm loans and support schemes, and how to apply.",
      ur: "زرعی قرضوں اور امدادی اسکیموں کی آسان زبان میں رہنمائی، اور درخواست دینے کا طریقہ۔",
      sd: "زرعي قرضن ۽ امدادي اسڪيمن بابت سولي ٻوليءَ ۾ رهنمائي، ۽ درخواست ڏيڻ جو طريقو.",
    },
    points: [
      { en: "Benazir Hari Card", ur: "بینظیر ہاری کارڈ", sd: "بينظير هاري ڪارڊ" },
      { en: "ZTBL and bank agri-loans", ur: "زرعی ترقیاتی بینک (ZTBL) اور بینکوں کے زرعی قرض", sd: "زرعي ترقياتي بئنڪ (ZTBL) ۽ بئنڪن جا زرعي قرض" },
      { en: "Eligibility and documents needed", ur: "اہلیت اور ضروری کاغذات", sd: "اهليت ۽ گهربل ڪاغذ" },
    ],
  },
  {
    key: "certifications",
    title: { en: "Certifications", ur: "سرٹیفیکیشن", sd: "سرٽيفڪيشن" },
    summary: {
      en: "How to get organic, GAP and Better Cotton certification for better markets and prices.",
      ur: "بہتر منڈیوں اور بہتر قیمتوں کے لیے آرگینک، GAP اور Better Cotton سرٹیفیکیشن کیسے حاصل کریں۔",
      sd: "بهتر منڊين ۽ بهتر اگهن لاءِ آرگينڪ، GAP ۽ Better Cotton سرٽيفڪيشن ڪيئن حاصل ڪجي.",
    },
    points: [
      { en: "Organic, GAP and Better Cotton", ur: "آرگینک، GAP اور Better Cotton", sd: "آرگينڪ، GAP ۽ Better Cotton" },
      { en: "Steps, costs and timelines", ur: "مراحل، اخراجات اور وقت", sd: "مرحلا، خرچ ۽ وقت" },
      { en: "Where to apply", ur: "درخواست کہاں دیں", sd: "درخواست ڪٿي ڏجي" },
    ],
  },
  {
    key: "ask",
    title: { en: "Ask anything", ur: "کچھ بھی پوچھیں", sd: "ڪجهه به پڇو" },
    summary: {
      en: "Type any farming question in your own words and get an answer from the project's farmer booklet.",
      ur: "کھیتی باڑی کا کوئی بھی سوال اپنے الفاظ میں لکھیں اور منصوبے کے کسان کتابچے سے جواب پائیں۔",
      sd: "پوک بابت ڪو به سوال پنهنجن لفظن ۾ لکو ۽ منصوبي جي هاري ڪتابچي مان جواب حاصل ڪريو.",
    },
    points: [
      { en: "Healthy soil, good seed and saving water", ur: "صحت مند مٹی، اچھا بیج اور پانی کی بچت", sd: "صحتمند مٽي، سٺو ٻج ۽ پاڻيءَ جي بچت" },
      { en: "Field checks and safe pesticide use", ur: "کھیت کا معائنہ اور دوا کا محفوظ استعمال", sd: "ٻنيءَ جو جائزو ۽ زرعي زهر جو محفوظ استعمال" },
      { en: "Clean produce, better prices and certificates", ur: "صاف مال، بہتر قیمت اور سرٹیفکیٹ", sd: "صاف مال، بهتر اگهه ۽ سرٽيفڪيٽ" },
    ],
  },
];

export const STEPS: { title: L; text: L }[] = [
  {
    title: { en: "Say “Hi” on WhatsApp", ur: "واٹس ایپ پر “Hi” لکھیں", sd: "واٽس ايپ تي “Hi” لکو" },
    text: {
      en: "No app to install and no sign-up. Message the KisanRahnuma number.",
      ur: "کوئی ایپ انسٹال کرنے یا رجسٹریشن کی ضرورت نہیں۔ کسان رہنما کے نمبر پر پیغام بھیجیں۔",
      sd: "ڪا ايپ انسٽال ڪرڻ يا رجسٽريشن جي ضرورت ناهي. ڪسان رهنما جي نمبر تي پيغام موڪليو.",
    },
  },
  {
    title: { en: "Pick your language", ur: "اپنی زبان منتخب کریں", sd: "پنهنجي ٻولي چونڊيو" },
    text: {
      en: "Sindhi, Urdu or English. You choose whether your usage is recorded anonymously.",
      ur: "سندھی، اردو یا انگریزی۔ آپ خود طے کرتے ہیں کہ آپ کا استعمال گمنام طور پر ریکارڈ ہو یا نہیں۔",
      sd: "سنڌي، اردو يا انگريزي. توهان پاڻ فيصلو ڪريو ٿا ته توهان جو استعمال گمنام طور رڪارڊ ٿئي يا نه.",
    },
  },
  {
    title: { en: "Choose a service", ur: "سروس منتخب کریں", sd: "سروس چونڊيو" },
    text: {
      en: "Tap a menu button, or simply type your question.",
      ur: "مینو کا بٹن دبائیں، یا سیدھا اپنا سوال لکھیں۔",
      sd: "مينيو جو بٽڻ دٻايو، يا سڌو پنهنجو سوال لکو.",
    },
  },
  {
    title: { en: "Get advice and tell us", ur: "مشورہ لیں اور ہمیں بتائیں", sd: "صلاح وٺو ۽ اسان کي ٻڌايو" },
    text: {
      en: "Every answer asks “Was this helpful?” so the service keeps getting better.",
      ur: "ہر جواب کے بعد پوچھا جاتا ہے “کیا یہ مفید تھا؟” تاکہ سروس بہتر ہوتی رہے۔",
      sd: "هر جواب کان پوءِ پڇيو وڃي ٿو “ڇا هي فائديمند هو؟” ته جيئن سروس بهتر ٿيندي رهي.",
    },
  },
];

export type Milestone = {
  /** First and last month of the phase, as YYYY-MM. Status (done / now / next) is worked out from today's date. */
  start: string;
  end: string;
  title: L;
  text: L;
};

/** Broad project phases. Keep this short: one line per phase. */
export const TIMELINE: Milestone[] = [
  {
    start: "2026-11",
    end: "2026-12",
    title: { en: "Research & build", ur: "تحقیق اور تیاری", sd: "تحقيق ۽ تياري" },
    text: {
      en: "Field research with farmers, then the chatbot and its launch on WhatsApp.",
      ur: "کسانوں کے ساتھ فیلڈ ریسرچ، پھر چیٹ بوٹ کی تیاری اور واٹس ایپ پر اس کا آغاز۔",
      sd: "هارين سان گڏ فيلڊ ريسرچ، پوءِ چيٽ بوٽ جي تياري ۽ واٽس ايپ تي ان جي شروعات.",
    },
  },
  {
    start: "2027-01",
    end: "2027-02",
    title: { en: "Farmer pilot", ur: "کسانوں کے ساتھ پائلٹ", sd: "هارين سان پائلٽ" },
    text: {
      en: "Farmers in Sukkur, Khairpur and Ghotki use the service and tell us what works.",
      ur: "سکھر، خیرپور اور گھوٹکی کے کسان سروس استعمال کرتے ہیں اور ہمیں بتاتے ہیں کہ کیا کارآمد ہے۔",
      sd: "سکر، خيرپور ۽ گهوٽڪي جا هاري سروس استعمال ڪن ٿا ۽ اسان کي ٻڌائين ٿا ته ڇا ڪارائتو آهي.",
    },
  },
  {
    start: "2027-03",
    end: "2027-03",
    title: { en: "Evaluation & handover", ur: "جائزہ اور حوالگی", sd: "جائزو ۽ حوالگي" },
    text: {
      en: "We measure the results and hand the service over.",
      ur: "ہم نتائج کا جائزہ لیتے ہیں اور سروس آگے حوالے کر دیتے ہیں۔",
      sd: "اسان نتيجن جو جائزو وٺون ٿا ۽ سروس اڳتي حوالي ڪريون ٿا.",
    },
  },
];

export type Member = { name: string; role: L; bio: L };

const ROLE = {
  aiTeam: { en: "AI Team", ur: "اے آئی ٹیم", sd: "اي آءِ ٽيم" },
};
const BIO = {
  businessIba: {
    en: "Assistant Professor, Business Administration Department, Sukkur IBA University.",
    ur: "اسسٹنٹ پروفیسر، شعبۂ بزنس ایڈمنسٹریشن، سکھر آئی بی اے یونیورسٹی۔",
    sd: "اسسٽنٽ پروفيسر، بزنس ايڊمنسٽريشن شعبو، سکر آءِ بي اي يونيورسٽي.",
  },
  aiTeam: {
    en: "Builds the chatbot, its AI features and the WhatsApp channel.",
    ur: "چیٹ بوٹ، اس کے اے آئی فیچرز اور واٹس ایپ چینل تیار کرتے ہیں۔",
    sd: "چيٽ بوٽ، ان جا اي آءِ فيچر ۽ واٽس ايپ چينل تيار ڪن ٿا.",
  },
};

export const TEAM: Member[] = [
  {
    name: "Dr Muhammad Ismail Mangrio",
    role: { en: "Project Lead", ur: "پراجیکٹ لیڈ", sd: "پراجيڪٽ ليڊ" },
    bio: {
      en: "Assistant Professor, Computer Science Department, Sukkur IBA University, Sindh, Pakistan.",
      ur: "اسسٹنٹ پروفیسر، شعبۂ کمپیوٹر سائنس، سکھر آئی بی اے یونیورسٹی، سندھ، پاکستان۔",
      sd: "اسسٽنٽ پروفيسر، ڪمپيوٽر سائنس شعبو، سکر آءِ بي اي يونيورسٽي، سنڌ، پاڪستان.",
    },
  },
  {
    name: "Prof. Dr Altaf Hussain Samo",
    role: { en: "Co-lead", ur: "شریک لیڈ", sd: "گڏيل ليڊ" },
    bio: {
      en: "Dean, Faculty of Business and Media Science, Sukkur IBA University, Sindh, Pakistan.",
      ur: "ڈین، فیکلٹی آف بزنس اینڈ میڈیا سائنس، سکھر آئی بی اے یونیورسٹی، سندھ، پاکستان۔",
      sd: "ڊين، فيڪلٽي آف بزنس اينڊ ميڊيا سائنس، سکر آءِ بي اي يونيورسٽي، سنڌ، پاڪستان.",
    },
  },
  {
    name: "Mr Rasool Bakhsh Junejo",
    role: { en: "Agriculture Consultant", ur: "زرعی مشیر", sd: "زرعي صلاحڪار" },
    bio: {
      en: "Ex-Director, Agriculture Extension Department, Sukkur.",
      ur: "سابق ڈائریکٹر، محکمۂ زراعت (توسیع)، سکھر۔",
      sd: "اڳوڻو ڊائريڪٽر، زراعت (توسيع) کاتو، سکر.",
    },
  },
  {
    name: "Dr Mulazim Ali Khokhar",
    role: { en: "Credit Expert", ur: "قرض کے ماہر", sd: "قرض جو ماهر" },
    bio: BIO.businessIba,
  },
  {
    name: "Dr Asad Ali Qazi",
    role: { en: "Finance Expert", ur: "مالیات کے ماہر", sd: "ماليات جو ماهر" },
    bio: BIO.businessIba,
  },
  {
    name: "Uzair Ali",
    role: { en: "Research Assistant", ur: "ریسرچ اسسٹنٹ", sd: "ريسرچ اسسٽنٽ" },
    bio: {
      en: "Supports the project's research, data collection and reporting.",
      ur: "منصوبے کی تحقیق، ڈیٹا اکٹھا کرنے اور رپورٹنگ میں معاونت کرتے ہیں۔",
      sd: "منصوبي جي تحقيق، ڊيٽا گڏ ڪرڻ ۽ رپورٽنگ ۾ مدد ڪن ٿا.",
    },
  },
  {
    name: "Ghulam Mujtaba",
    role: { en: "Field Officer", ur: "فیلڈ آفیسر", sd: "فيلڊ آفيسر" },
    bio: {
      en: "Works with farmers and farmer groups in the field during the pilot.",
      ur: "پائلٹ کے دوران فیلڈ میں کسانوں اور کسان گروپوں کے ساتھ کام کرتے ہیں۔",
      sd: "پائلٽ دوران فيلڊ ۾ هارين ۽ هاري گروپن سان گڏ ڪم ڪن ٿا.",
    },
  },
  { name: "Salwa Ansari", role: ROLE.aiTeam, bio: BIO.aiTeam },
  { name: "Abdul Haseeb", role: ROLE.aiTeam, bio: BIO.aiTeam },
];

export const GOALS: { sdg: number; color: string; title: L; text: L }[] = [
  {
    sdg: 1,
    color: "#E5243B",
    title: { en: "No Poverty", ur: "غربت کا خاتمہ", sd: "غربت جو خاتمو" },
    text: {
      en: "Fair crop prices and access to credit protect farm incomes.",
      ur: "فصلوں کی منصفانہ قیمتیں اور قرض تک رسائی کسانوں کی آمدنی کا تحفظ کرتی ہیں۔",
      sd: "فصلن جا مناسب اگهه ۽ قرض تائين رسائي هارين جي آمدني جو تحفظ ڪن ٿا.",
    },
  },
  {
    sdg: 2,
    color: "#DDA63A",
    title: { en: "Zero Hunger", ur: "بھوک کا خاتمہ", sd: "بک جو خاتمو" },
    text: {
      en: "Timely sowing, fertiliser and pest advice raise yields.",
      ur: "بروقت بوائی، کھاد اور کیڑوں سے متعلق مشورے پیداوار بڑھاتے ہیں۔",
      sd: "وقت سر پوک، ڀاڻ ۽ جيتن بابت صلاح پيداوار وڌائي ٿي.",
    },
  },
  {
    sdg: 6,
    color: "#26BDE2",
    title: { en: "Clean Water", ur: "صاف پانی", sd: "صاف پاڻي" },
    text: {
      en: "Weather-aware irrigation saves scarce canal and ground water.",
      ur: "موسم کے مطابق آبپاشی نہری اور زیرِ زمین پانی کی بچت کرتی ہے۔",
      sd: "موسم مطابق آبپاشي واهن ۽ زير زمين پاڻيءَ جي بچت ڪري ٿي.",
    },
  },
  {
    sdg: 12,
    color: "#BF8B2E",
    title: { en: "Responsible Production", ur: "ذمہ دارانہ پیداوار", sd: "ذميوار پيداوار" },
    text: {
      en: "Organic and GAP guidance supports sustainable farming.",
      ur: "آرگینک اور GAP رہنمائی پائیدار کھیتی باڑی میں مدد دیتی ہے۔",
      sd: "آرگينڪ ۽ GAP رهنمائي پائيدار پوک ۾ مدد ڪري ٿي.",
    },
  },
  {
    sdg: 13,
    color: "#3F7E44",
    title: { en: "Climate Action", ur: "موسمیاتی اقدام", sd: "موسمياتي عمل" },
    text: {
      en: "Heat, rain and frost alerts help farmers adapt to a changing climate.",
      ur: "گرمی، بارش اور پالے کے الرٹ کسانوں کو بدلتے موسم کے مطابق ڈھلنے میں مدد دیتے ہیں۔",
      sd: "گرمي، مينهن ۽ پاري جا الرٽ هارين کي بدلجندڙ موسم مطابق پاڻ کي ڍالڻ ۾ مدد ڏين ٿا.",
    },
  },
];

export const FAQ: { q: L; a: L }[] = [
  {
    q: { en: "Does KisanRahnuma cost anything?", ur: "کیا کسان رہنما استعمال کرنے کی کوئی فیس ہے؟", sd: "ڇا ڪسان رهنما استعمال ڪرڻ جي ڪا في آهي؟" },
    a: {
      en: "No. The service is free for farmers. Normal WhatsApp data use applies.",
      ur: "نہیں۔ یہ سروس کسانوں کے لیے مفت ہے۔ صرف واٹس ایپ کا عام ڈیٹا استعمال ہوتا ہے۔",
      sd: "نه. هي سروس هارين لاءِ مفت آهي. رڳو واٽس ايپ جو عام ڊيٽا استعمال ٿئي ٿو.",
    },
  },
  {
    q: { en: "Do you store my phone number?", ur: "کیا آپ میرا فون نمبر محفوظ کرتے ہیں؟", sd: "ڇا توهان منهنجو فون نمبر محفوظ ڪريو ٿا؟" },
    a: {
      en: "Usage records are anonymous and never contain your phone number. If you subscribe to weekly updates, your number is kept in a separate, restricted list used only to send those updates.",
      ur: "استعمال کا ریکارڈ گمنام ہوتا ہے اور اس میں کبھی آپ کا فون نمبر نہیں ہوتا۔ اگر آپ ہفتہ وار اپ ڈیٹس کے لیے رجسٹر کریں تو آپ کا نمبر ایک الگ، محدود فہرست میں رکھا جاتا ہے جو صرف وہی اپ ڈیٹس بھیجنے کے لیے استعمال ہوتی ہے۔",
      sd: "استعمال جو رڪارڊ گمنام هوندو آهي ۽ ان ۾ ڪڏهن به توهان جو فون نمبر نه هوندو آهي. جيڪڏهن توهان هفتيوار اپڊيٽس لاءِ رجسٽر ٿيو ته توهان جو نمبر هڪ الڳ، محدود فهرست ۾ رکيو وڃي ٿو، جيڪا رڳو اهي اپڊيٽس موڪلڻ لاءِ استعمال ٿئي ٿي.",
    },
  },
  {
    q: { en: "Which languages are supported?", ur: "کون سی زبانیں دستیاب ہیں؟", sd: "ڪهڙيون ٻوليون موجود آهن؟" },
    a: {
      en: "Sindhi, Urdu and English. You can switch language at any time from the menu.",
      ur: "سندھی، اردو اور انگریزی۔ آپ مینو سے کسی بھی وقت زبان بدل سکتے ہیں۔",
      sd: "سنڌي، اردو ۽ انگريزي. توهان مينيو مان ڪنهن به وقت ٻولي بدلائي سگهو ٿا.",
    },
  },
  {
    q: { en: "Which areas are covered?", ur: "کون سے علاقے شامل ہیں؟", sd: "ڪهڙا علائقا شامل آهن؟" },
    a: {
      en: "The pilot covers Sukkur, Khairpur and Ghotki districts in Sindh, with more districts planned.",
      ur: "پائلٹ میں سندھ کے اضلاع سکھر، خیرپور اور گھوٹکی شامل ہیں، اور مزید اضلاع شامل کرنے کا منصوبہ ہے۔",
      sd: "پائلٽ ۾ سنڌ جا ضلعا سکر، خيرپور ۽ گهوٽڪي شامل آهن، ۽ وڌيڪ ضلعا شامل ڪرڻ جو منصوبو آهي.",
    },
  },
  {
    q: { en: "Can I send a voice note?", ur: "کیا میں وائس نوٹ بھیج سکتا ہوں؟", sd: "ڇا مان وائس نوٽ موڪلي سگهان ٿو؟" },
    a: {
      en: "Not yet. Voice notes are on the roadmap. For now, type your question or tap a menu button.",
      ur: "ابھی نہیں۔ وائس نوٹ کی سہولت منصوبے میں شامل ہے۔ فی الحال اپنا سوال لکھیں یا مینو کا بٹن دبائیں۔",
      sd: "اڃا نه. وائس نوٽ جي سهولت رٿا ۾ شامل آهي. هن وقت پنهنجو سوال لکو يا مينيو جو بٽڻ دٻايو.",
    },
  },
];
