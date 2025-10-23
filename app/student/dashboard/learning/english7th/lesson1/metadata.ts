import {
  AUDIOS_BASE_URL,
  PARAGRAPHS_BASE_STYLES,
  BUTTONS_BASE_STYLES,
} from "@/lib/constants";

export const metadata = {
  imgURL: "https://files.darsbar.ir/pics/lesson1-7th.png",
  sentencesAudio: [
    {
      name: "my-name-is-ali-mohamadi",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/my-name-is-ali-mohamadi.mp3`,
    },
    {
      name: "and-whats-your-name",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/and-whats-your-name.mp3`,
    },
    {
      name: "fine-thank-you",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/fine-thank-you.mp3`,
    },
    {
      name: "hello-teacher",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/hello-teacher.mp3`,
    },
    {
      name: "hello-teacher2",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/hello-teacher2.mp3`,
    },
    {
      name: "hi-class",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/hi-class.mp3`,
    },
    {
      name: "how-are-you-ali",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/how-are-you-ali.mp3`,
    },
    {
      name: "im-your-english-teacher",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/im-your-english-teacher.mp3`,
    },
    {
      name: "karimi",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/karimi.mp3`,
    },
    {
      name: "listen-to-the",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/listen-to-the.mp3`,
    },
    {
      name: "my-name",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/myname.mp3`,
    },
    {
      name: "my-name-is-ahmad-karimi",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/my-name-is-ahmad-karimi.mp3`,
    },
    {
      name: "my-name-is(student)",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/my-name-is(student).mp3`,
    },
    {
      name: "now-you-tell-me-your-names",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/now-you-tell-me-your-names.mp3`,
    },
    {
      name: "sit-down-please",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/sit-down-please.mp3`,
    },
    {
      name: "thank-you(student)",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/thank-you(student).mp3`,
    },
    {
      name: "thank-you",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/thank-you.mp3`,
    },
    {
      name: "whats-your-name",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/whats-your-name.mp3`,
    },
    {
      name: "conversation",
      url: `${AUDIOS_BASE_URL}/conversation.mp3`,
    },
    {
      name: "lesson",
      url: `${AUDIOS_BASE_URL}/lesson.mp3`,
    },
    {
      name: "one",
      url: `${AUDIOS_BASE_URL}/numbers/one.mp3`,
    },
    {
      name: "two",
      url: `${AUDIOS_BASE_URL}/numbers/two.mp3`,
    },
    {
      name: "teacher",
      url: `${AUDIOS_BASE_URL}/teacher.mp3`,
    },
    {
      name: "student",
      url: `${AUDIOS_BASE_URL}/student.mp3`,
    },
    {
      name: "students",
      url: `${AUDIOS_BASE_URL}/7th/1/convo/students.mp3`,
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
      name: "two",
      url: `${AUDIOS_BASE_URL}/number/two.mp3`,
      meaning: "دو",
    },
    {
      name: "my",
      url: `${AUDIOS_BASE_URL}/word/my.mp3`,
      meaning: "دو",
    },
    {
      name: "name",
      url: `${AUDIOS_BASE_URL}/word/name.mp3`,
      meaning: "دو",
    },
    {
      name: "names",
      url: `${AUDIOS_BASE_URL}/word/names.mp3`,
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
      name: "student",
      url: `${AUDIOS_BASE_URL}/word/student.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "students",
      url: `${AUDIOS_BASE_URL}/word/students.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "hi",
      url: `${AUDIOS_BASE_URL}/word/hi.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "class",
      url: `${AUDIOS_BASE_URL}/word/class.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "hello",
      url: `${AUDIOS_BASE_URL}/word/hello.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "thank-you",
      url: `${AUDIOS_BASE_URL}/word/thank-you.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "sit-down",
      url: `${AUDIOS_BASE_URL}/word/sit-down.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "please",
      url: `${AUDIOS_BASE_URL}/word/please.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "im",
      url: `${AUDIOS_BASE_URL}/word/im.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "your",
      url: `${AUDIOS_BASE_URL}/word/your.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "english",
      url: `${AUDIOS_BASE_URL}/word/english.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "is",
      url: `${AUDIOS_BASE_URL}/word/is.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "ahmad",
      url: `${AUDIOS_BASE_URL}/name/ahmad.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "karimi",
      url: `${AUDIOS_BASE_URL}/name/karimi.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "ali",
      url: `${AUDIOS_BASE_URL}/name/ali.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "mohamadi",
      url: `${AUDIOS_BASE_URL}/name/mohamadi.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "now",
      url: `${AUDIOS_BASE_URL}/word/now.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "you",
      url: `${AUDIOS_BASE_URL}/word/you.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "tell",
      url: `${AUDIOS_BASE_URL}/word/tell.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "me",
      url: `${AUDIOS_BASE_URL}/word/me.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "whats",
      url: `${AUDIOS_BASE_URL}/word/whats.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "how",
      url: `${AUDIOS_BASE_URL}/word/how.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "are",
      url: `${AUDIOS_BASE_URL}/word/are.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "fine",
      url: `${AUDIOS_BASE_URL}/word/fine.mp3`,
      meaning: "دانش‌آموز",
    },
    {
      name: "and",
      url: `${AUDIOS_BASE_URL}/word/and.mp3`,
      meaning: "دانش‌آموز",
    },
  ],
  meanings: {
    Lesson: "درس",
    one: "(1) یک",
    two: "(2) دو",
    conversation: "گفتگو",
    "listen to the...":
      "به معلم انگلیسی گوش کنید که درحال خوش‌آمدگویی به دانش‌آموزانش در کلاس است.",
    teacher: "معلم",
    student: "دانش‌آموز",
    students: "دانش‌آموز‌ها",
    my: "من",
    name: "اسم",
    Hi: "سلام",
    class: "کلاس",
    Hello: "سلام",
    "thank you": "ممنون",
    "sit down": "بشینید",
    please: "لطفا",
    "I'm": "من هستم",
    your: "تو",
    English: "انگلیسی",
    is: "هست",
    Ahmad: "احمد",
    Karimi: "کریمی",
    Now: "حالا",
    you: "تو",
    tell: "گفتن (بگو)",
    me: "من",
    names: "اسم‌ها",
    "what's": "چی هست",
    Ali: "علی",
    Mohamadi: "محمدی",
    How: "چطور",
    are: "هستی-هستیم-هستید-هستند",
    Fine: "خوب",
    And: "وَ",
    "....": "اسم خودت",
  },
  pageData: {
    p: [
      {
        text: "Lesson 1 ..",
        onClick: ["Lesson", "one"],
        className: `h-13 pt-5 ml-23 text-5xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "my name",
        onClick: ["my", "name"],
        className: `h-7 mt-6 ml-31 text-3xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "conversation",
        onClick: ["conversation"],
        className: `h-5  mt-3 ml-2 text-xl ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Listen to the English teacher greeting his students in class.",
        onClick: ["listen to the..."],
        className: `h-4 ml-1 mt-4 text-[13px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacherrr",
        onClick: ["teacher"],
        className: `h-3 ml-4 mt-38 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Hi, Classs!",
        onClick: ["Hi", "class"],
        className: `h-3 ml-15 mt-[-13] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "students......",
        onClick: ["students"],
        className: `h-3 ml-3 mt-1 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "hello teacher.......",
        onClick: ["Hello", "teacher"],
        className: `h-3 ml-15 mt-[-13] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacher.....",
        onClick: ["teacher"],
        className: `h-4 ml-4 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "thank you.",
        onClick: ["thank you"],
        className: `h-3 ml-15 mt-[-14] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "sit down, please...",
        onClick: ["sit down", "please"],
        className: `h-3 ml-26 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "Im your English teacher.......",
        onClick: ["I'm", "your", "English", "teacher"],
        className: `h-3 ml-43 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "my name is ahmad karimi....",
        onClick: ["my", "name", "is", "Ahmad", "Karimi"],
        className: `h-4 ml-15 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "now you tell me your names......",
        onClick: ["Now", "you", "tell", "me", "your", "names"],
        className: `h-3 ml-15 mt-[-1] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "whats your name ....?",
        onClick: ["what's", "your", "name"],
        className: `h-4 ml-15 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "student 1...:",
        onClick: ["student", "one"],
        className: `h-3 ml-4 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "my name is Ali Mohamadi........",
        onClick: ["my", "name", "is", "Ali", "Mohamadi"],
        className: `h-3 ml-15 mt-[-12] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacherr..",
        onClick: ["teacher"],
        className: `h-4 ml-4 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "how are you Ali......?",
        onClick: ["How", "are", "you", "Ali"],
        className: `h-4 ml-15 mt-[-14] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "student 1.. :",
        onClick: ["student", "one"],
        className: `h-3.5 ml-4 mt-[-1] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "fine, thank you.....",
        onClick: ["Fine", "thank you"],
        className: `h-3.5 ml-15 mt-[-15] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "teacher......",
        onClick: ["teacher"],
        className: `h-4 ml-4 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "and whats your name....?",
        onClick: ["And", "what's", "your", "name"],
        className: `h-3.5 ml-15 mt-[-14] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "student 2 ...",
        onClick: ["student", "two"],
        className: `h-3.5 ml-4 text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
      {
        text: "my name is.............",
        onClick: ["my", "name", "is", "...."],
        className: `h-3.5 ml-16 mt-[-14] text-[12px] ${PARAGRAPHS_BASE_STYLES}`,
      },
    ],
    button: [
      {
        onClick: ["lesson", "one"],
        className: `top-7 right-16 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["my-name"],
        className: `top-20 right-21 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["conversation"],
        className: `top-30 left-24 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["listen-to-the"],
        className: `top-37.5 right-13 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["hi-class"],
        className: `top-79.5 left-25 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["hello-teacher"],
        onClick2: ["hello-teacher2"],
        className: `top-83 left-31 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["thank-you", "sit-down-please", "im-your-english-teacher"],
        className: `top-86.5 right-6 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["my-name-is-ahmad-karimi"],
        className: `top-90 right-33 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["now-you-tell-me-your-names"],
        className: `top-93.5 right-31 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["whats-your-name"],
        className: `top-97 left-35 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["my-name-is-ali-mohamadi"],
        className: `top-100.5 left-44 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["how-are-you-ali"],
        className: `top-104 left-33.5 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["fine-thank-you"],
        className: `top-107.5 left-32 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["and-whats-your-name"],
        className: `top-111 left-39 ${BUTTONS_BASE_STYLES}`,
      },
      {
        onClick: ["my-name-is(student)"],
        className: `top-115 left-35 ${BUTTONS_BASE_STYLES}`,
      },
    ],
  },
};
