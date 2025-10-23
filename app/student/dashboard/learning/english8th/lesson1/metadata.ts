import {
  AUDIOS_BASE_URL,
  PARAGRAPHS_BASE_STYLES,
  BUTTONS_BASE_STYLES,
} from "@/lib/constants";

export const metadata = {
  imgURL: "https://files.darsbar.ir/pics/lesson1-8th.png",
  sentencesAudio: [
    {
      name: "my-nationality",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/my-nationality.mp3`,
    },
    {
      name: "listen-to-the",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/listen-to-the.mp3`,
    },
    {
      name: "mr-chaichi",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/mr-chaichi.mp3`,
    },
    {
      name: "this-is-mycousin-sam",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/this-is-mycousin-sam.mp3`,
    },
    {
      name: "he-speaks-french-english",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/he-speaks-french-english.mp3`,
    },
    {
      name: "oh-nice-to-meet-u-sam",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/oh-nice-to-meet-u-sam.mp3`,
    },
    {
      name: "nice-to-meet-you-too",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/nice-to-meet-you-too.mp3`,
    },
    {
      name: "are-you-from-iran",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/are-you-from-iran.mp3`,
    },
    {
      name: "yes-im-originally-iranian",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/yes-im-originally-iranian.mp3`,
    },
    {
      name: "welcome-to-our-class",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/welcome-to-our-class.mp3`,
    },
    {
      name: "how-do-u-like-it-in-iran",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/how-do-u-like-it-in-iran.mp3`,
    },
    {
      name: "irans-great",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/irans-great.mp3`,
    },
    {
      name: "i-love-it",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/i-love-it.mp3`,
    },
    {
      name: "itsa-beautiful-country",
      url: `${AUDIOS_BASE_URL}/8th/1/convo/itsa-beautiful-country.mp3`,
    },
  ],
  wordsAudio: [
    {
      name: "lesson",
      url: `${AUDIOS_BASE_URL}/word/lesson.mp3`,
      meaning: "درس",
    },
    {
      name: "one",
      url: `${AUDIOS_BASE_URL}/number/one.mp3`,
      meaning: "یک",
    },
    {
      name: "my",
      url: `${AUDIOS_BASE_URL}/word/my.mp3`,
      meaning: "دو",
    },
    {
      name: "nationality",
      url: `${AUDIOS_BASE_URL}/word/nationality.mp3`,
      meaning: "دو",
    },
    {
      name: "conversation",
      url: `${AUDIOS_BASE_URL}/word/conversation.mp3`,
      meaning: "گفتگو",
    },
    {
      name: "teacher",
      url: `${AUDIOS_BASE_URL}/word/teacher.mp3`,
      meaning: "معلم",
    },
    {
      name: "shayan",
      url: `${AUDIOS_BASE_URL}/name/shayan.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "sam",
      url: `${AUDIOS_BASE_URL}/name/sam.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "mr",
      url: `${AUDIOS_BASE_URL}/word/mr.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "chaychi",
      url: `${AUDIOS_BASE_URL}/name/chaychi.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "this",
      url: `${AUDIOS_BASE_URL}/word/this.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "is",
      url: `${AUDIOS_BASE_URL}/word/is.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "cousin",
      url: `${AUDIOS_BASE_URL}/word/cousin.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "he",
      url: `${AUDIOS_BASE_URL}/word/he.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "speaks",
      url: `${AUDIOS_BASE_URL}/word/speaks.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "english",
      url: `${AUDIOS_BASE_URL}/name/english.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "french",
      url: `${AUDIOS_BASE_URL}/name/french.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "and",
      url: `${AUDIOS_BASE_URL}/word/and.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "a",
      url: `${AUDIOS_BASE_URL}/word/a.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "little",
      url: `${AUDIOS_BASE_URL}/word/little.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "persian",
      url: `${AUDIOS_BASE_URL}/name/persian.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "oh",
      url: `${AUDIOS_BASE_URL}/word/oh.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "nice",
      url: `${AUDIOS_BASE_URL}/word/nice.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "to",
      url: `${AUDIOS_BASE_URL}/word/to.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "meet",
      url: `${AUDIOS_BASE_URL}/word/meet.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "you",
      url: `${AUDIOS_BASE_URL}/word/you.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "nice-to-meet-you",
      url: `${AUDIOS_BASE_URL}/word/nice-to-meet-you.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "too",
      url: `${AUDIOS_BASE_URL}/word/too.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "are",
      url: `${AUDIOS_BASE_URL}/word/are.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "from",
      url: `${AUDIOS_BASE_URL}/word/from.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "iran",
      url: `${AUDIOS_BASE_URL}/name/iran.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "yes",
      url: `${AUDIOS_BASE_URL}/word/yes.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "im",
      url: `${AUDIOS_BASE_URL}/word/im.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "originally",
      url: `${AUDIOS_BASE_URL}/word/originally.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "iranian",
      url: `${AUDIOS_BASE_URL}/name/iranian.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "but",
      url: `${AUDIOS_BASE_URL}/word/but.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "i",
      url: `${AUDIOS_BASE_URL}/word/i.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "live-",
      url: `${AUDIOS_BASE_URL}/word/live-.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "in",
      url: `${AUDIOS_BASE_URL}/word/in.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "france",
      url: `${AUDIOS_BASE_URL}/name/france.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "welcome",
      url: `${AUDIOS_BASE_URL}/word/welcome.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "our",
      url: `${AUDIOS_BASE_URL}/word/our.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "class",
      url: `${AUDIOS_BASE_URL}/word/class.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "how",
      url: `${AUDIOS_BASE_URL}/word/how.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "do",
      url: `${AUDIOS_BASE_URL}/word/do.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "like",
      url: `${AUDIOS_BASE_URL}/word/like.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "it",
      url: `${AUDIOS_BASE_URL}/word/it.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "great",
      url: `${AUDIOS_BASE_URL}/word/great.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "love",
      url: `${AUDIOS_BASE_URL}/word/love.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "its",
      url: `${AUDIOS_BASE_URL}/word/its.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "beautiful",
      url: `${AUDIOS_BASE_URL}/word/beautiful.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "country",
      url: `${AUDIOS_BASE_URL}/word/country.mp3`,
      meaning: "دانش‌آموز",
    },
  ],
  meanings: {
    Lesson: "درس",
    one: "(1) یک",
    nationality: "ملیّت",
    conversation: "گفتگو",
    "listen to the...":
      "به گفتگو گوش کنید. شایان درحال معرفی پسرخاله‌اش سام به معلمش است.",
    teacher: "معلم",
    Sam: "سام",
    Shayan: "شایان",
    Mr: "آقا",
    Chaychi: "چایچی",
    this: "این",
    cousin: "پسرخاله*",
    he: "او (پسر)",
    speaks: "صحبت میکنه",
    French: "فرانسوی",
    a: "یک",
    little: "کم",
    Persian: "فارسی",
    oh: "اوه",
    "nice to meet you": "از دیدنت خوشبختم",
    too: "همچنین",
    from: "از",
    Iran: "ایران",
    yes: "آره",
    originally: "اصالتاً",
    Iranian: "ایرانی",
    but: "ولی-اما",
    I: "من",
    "live-": "زندگی کردن",
    in: "در",
    France: "فرانسه",
    Welcome: "خوش‌آمدید",
    to: "به",
    our: "ما",
    do: "✗",
    like: "دوست داشتن",
    it: "آن",
    great: "عالی",
    love: "عاشق",
    "It's": "آن هست",
    beautiful: "زیبا",
    country: "کشور",
    my: "من",
    class: "کلاس",
    "I'm": "من هستم",
    English: "انگلیسی",
    is: "هست",
    you: "تو",
    How: "چطور",
    are: "هستی-هستیم-هستید-هستند",
    and: "وَ",
  },
  pageData: {
    p: [
      {
        text: "Lesson 1",
        onClick: ["Lesson", "one"],
        className: `h-8 pt-2 ml-12 text-3xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "my nationality",
        onClick: ["my", "nationality"],
        className: `h-6 mt-1 ml-10 text-3xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "conversation",
        onClick: ["conversation"],
        className: `h-4 mt-2 ml-12 text-xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Listen to the conversation. Shayan is introducing his cousin",
        onClick: ["listen to the..."],
        className: `h-7 mt-1 ml-8 text-[13px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Shayan:",
        onClick: ["Shayan"],
        className: `h-3 ml-8 mt-37 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Mr. Chaychi",
        onClick: ["Mr", "Chaychi"],
        className: `h-3 ml-21 mt-[-13] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "this is my cousin Sam",
        onClick: ["this", "is", "my", "cousin", "Sam"],
        className: `h-3 ml-33 mt-[-13] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "he speaks French,",
        onClick: [
          "he",
          "speaks",
          "French",
          "English",
          "and",
          "a",
          "little",
          "Persian",
        ],
        className: `h-3 ml-54 mt-[-13] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "English, and a little Persian",
        onClick: [
          "he",
          "speaks",
          "French",
          "English",
          "and",
          "a",
          "little",
          "Persian",
        ],
        className: `h-3.5 ml-21 mt-[2] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "oh, nice to meet you, Sam.",
        onClick: ["oh", "nice to meet you", "Sam"],
        className: `h-2.5 mt-[2] ml-21 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "nice to meet you too...",
        onClick: ["nice to meet you", "too"],
        className: `h-3 ml-21 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "are  you from Iran..?",
        onClick: ["are", "you", "from", "Iran"],
        className: `h-3 ml-21 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "yes, I'm originally Iranian, but I live in France.",
        onClick: [
          "yes",
          "I'm",
          "originally",
          "Iranian",
          "but",
          "I",
          "live-",
          "in",
          "France",
        ],
        className: `h-3 ml-21 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "welcome to our class.",
        onClick: ["welcome", "to", "our", "class"],
        className: `h-3 ml-21 mt-1 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "How do you like it in Iran?",
        onClick: ["How", "do", "you", "like", "it", "in", "Iran"],
        className: `h-3 ml-42 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Iran is great..!",
        onClick: ["Iran", "is", "great"],
        className: `h-3 ml-21 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "I love it!!",
        onClick: ["I", "love", "it"],
        className: `h-3 ml-34 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "It's a beautiful country",
        onClick: ["It's", "a", "beautiful", "country"],
        className: `h-3 ml-43 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacher...:",
        onClick: ["teacher"],
        className: `h-3 ml-8 mt-[-76] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Sam....: ",
        onClick: ["Sam"],
        className: `h-3 ml-8 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacher....",
        onClick: ["teacher"],
        className: `h-3 ml-8 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Sam....",
        onClick: ["Sam"],
        className: `h-3 ml-8 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacher...: ",
        onClick: ["teacher"],
        className: `h-3 mt-1 ml-8 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Sam...: ",
        onClick: ["Sam"],
        className: `h-3 ml-8 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
    ],
    button: [
      {
        onClick: ["lesson", "one"],
        className: `top-3 left-31 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["my-nationality"],
        className: `top-10 left-46 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["conversation"],
        className: `top-17 left-33 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["listen-to-the"],
        className: `top-24.5 left-16 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: [
          "mr-chaichi",
          "this-is-mycousin-sam",
          "he-speaks-french-english",
        ],
        className: `top-68.5 left-47 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["oh-nice-to-meet-u-sam"],
        className: `top-72 left-46 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["nice-to-meet-you-too"],
        className: `top-75 left-42 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["are-you-from-iran"],
        className: `top-78 left-40 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["yes-im-originally-iranian"],
        className: `top-81 right-11.5 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["welcome-to-our-class", "how-do-u-like-it-in-iran"],
        className: `top-84.5 right-9.5 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["irans-great", "i-love-it", "itsa-beautiful-country"],
        className: `top-88 right-11.5 ${BUTTONS_BASE_STYLES}`,
      },
    ],
  },
};
