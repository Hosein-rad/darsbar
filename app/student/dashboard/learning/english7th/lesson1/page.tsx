"use client";

import { useRef } from "react";

const sounds = [
  {
    name: "ahmad-karimi",
    url: "https://files.darsbar.ir/audios/7th/1/convo/ahmad-karimi.mp3",
  },
  {
    name: "my-name-is-ali-mohamadi",
    url: "https://files.darsbar.ir/audios/7th/1/convo/my-name-is-ali-mohamadi.mp3",
  },
  {
    name: "and-whats-your-name",
    url: "https://files.darsbar.ir/audios/7th/1/convo/and-whats-your-name.mp3",
  },
  {
    name: "fine-thank-you",
    url: "https://files.darsbar.ir/audios/7th/1/convo/fine-thank-you.mp3",
  },
  {
    name: "hello-teacher",
    url: "https://files.darsbar.ir/audios/7th/1/convo/hello-teacher.mp3",
  },
  {
    name: "hello-teacher2",
    url: "https://files.darsbar.ir/audios/7th/1/convo/hello-teacher2.mp3",
  },
  {
    name: "hi-class",
    url: "https://files.darsbar.ir/audios/7th/1/convo/hi-class.mp3",
  },
  {
    name: "how-are-you-ali",
    url: "https://files.darsbar.ir/audios/7th/1/convo/how-are-you-ali.mp3",
  },
  {
    name: "im-your-english-teacher",
    url: "https://files.darsbar.ir/audios/7th/1/convo/im-your-english-teacher.mp3",
  },
  {
    name: "karimi",
    url: "https://files.darsbar.ir/audios/7th/1/convo/karimi.mp3",
  },
  {
    name: "listen-to-the",
    url: "https://files.darsbar.ir/audios/7th/1/convo/listen-to-the.mp3",
  },
  {
    name: "my-name",
    url: "https://files.darsbar.ir/audios/7th/1/convo/my-name.mp3",
  },
  {
    name: "my-name-is(teacher)",
    url: "https://files.darsbar.ir/audios/7th/1/convo/my-name-is(teacher).mp3",
  },
  {
    name: "my-name-is(student)",
    url: "https://files.darsbar.ir/audios/7th/1/convo/my-name-is(student).mp3",
  },
  {
    name: "now-you-tell-me-your-names",
    url: "https://files.darsbar.ir/audios/7th/1/convo/now-you-tell-me-your-names.mp3",
  },
  {
    name: "sit-down-please",
    url: "https://files.darsbar.ir/audios/7th/1/convo/sit-down-please.mp3",
  },
  {
    name: "thank-you(student)",
    url: "https://files.darsbar.ir/audios/7th/1/convo/thank-you(student).mp3",
  },
  {
    name: "thank-you",
    url: "https://files.darsbar.ir/audios/7th/1/convo/thank-you.mp3",
  },
  {
    name: "whats-your-name",
    url: "https://files.darsbar.ir/audios/7th/1/convo/whats-your-name.mp3",
  },
  {
    name: "conversation",
    url: "https://files.darsbar.ir/audios/conversation.mp3",
  },
  {
    name: "lesson",
    url: "https://files.darsbar.ir/audios/lesson.mp3",
  },
  {
    name: "one",
    url: "https://files.darsbar.ir/audios/numbers/one.mp3",
  },
  {
    name: "two",
    url: "https://files.darsbar.ir/audios/numbers/two.mp3",
  },
  {
    name: "teacher",
    url: "https://files.darsbar.ir/audios/teacher.mp3",
  },
  {
    name: "student",
    url: "https://files.darsbar.ir/audios/student.mp3",
  },
  {
    name: "students",
    url: "https://files.darsbar.ir/audios/7th/1/convo/students.mp3",
  },
];

export default function Lesson1Seventh() {
  const audios = useRef<Record<string, HTMLAudioElement | null>>({});

  // how to make infinite optional props?
  const play = (key: string, key2?: string, key3?: string) => {
    const first = audios.current[key];
    const second = key2 ? audios.current[key2] : null;
    const third = key3 ? audios.current[key3] : null;

    if (!first) return;
    if (first) first?.play().catch(console.error);

    first.onended = second ? () => second.play().catch(console.error) : null;
    if (second)
      second.onended = third ? () => third.play().catch(console.error) : null;
  };

  return (
    <div className="w-dvw h-dvh ">
      {sounds.map((sound) => (
        <audio
          key={sound.name}
          className="hidden"
          ref={(el) => {
            audios.current[sound.name] = el;
          }}
          src={sound.url}
        />
      ))}

      <div className="w-[90%] h-full mx-auto bg-contain bg-no-repeat bg-[url(https://files.darsbar.ir/pics/7th/lesson1-7th.png)]">
        <p
          onClick={() => {
            play("lesson", "one");
          }}
          className="w-fit h-12 pt-4 mx-auto text-5xl text-center text-transparent"
        >
          Lesson 1
        </p>
        <p
          onClick={() => play("my-name")}
          className="w-fit mx-auto h-6 mt-5 text-3xl text-transparent text-center"
        >
          My Name
        </p>
        <p
          onClick={() => play("conversation")}
          className="w-fit h-6 mr-auto mt-3 text-xl text-transparent text-left"
        >
          Conversation
        </p>
        <p
          onClick={() => play("listen-to-the")}
          className="w-fit h-4 mr-auto mt-2 text-[12px] text-transparent text-left"
        >
          Listen to the English teacher greeting his students in class.
        </p>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-3 mr-auto mt-34 text-[12px] text-transparent text-left"
        >
          teacherrr
        </p>
        <p
          onClick={() => play("hi-class")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          Hi, Class!
        </p>
        <p
          onClick={() => play("students")}
          className="w-fit h-3 ml-3 mr-auto mt-[-2] text-[12px] text-transparent text-left"
        >
          studentss
        </p>
        <p
          onClick={() => {
            play("hello-teacher");
            play("hello-teacher2");
          }}
          className="w-fit h-3 ml-13 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          hello teacher....
        </p>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          teacherrr
        </p>
        <p
          onClick={() => play("thank-you")}
          className="w-fit h-3 ml-13 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          thank you.
        </p>
        <p
          onClick={() => play("sit-down-please")}
          className="w-fit h-3 ml-23 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          sit down please..
        </p>
        <p
          onClick={() => play("im-your-english-teacher")}
          className="w-fit h-3 ml-39 mr-auto mt-[-12] text-[12px] text-transparent text-left"
        >
          Im your English teacher.
        </p>
        <p
          onClick={() => play("my-name-is(teacher)", "ahmad-karimi")}
          className="w-fit h-3 ml-13 mr-auto text-[12px] text-transparent text-left"
        >
          my name is ahmad karimi.
        </p>
        <p
          onClick={() => play("now-you-tell-me-your-names")}
          className="w-fit h-3 ml-13 mr-auto text-[12px] text-transparent text-left"
        >
          now you tell me your names.
        </p>
        <p
          onClick={() => play("whats-your-name")}
          className="w-fit h-3 ml-13 mr-auto text-[12px] text-transparent text-left"
        >
          whats your name ?
        </p>
        <p
          onClick={() => play("student", "one")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          student 1:
        </p>
        <p
          onClick={() => play("my-name-is-ali-mohamadi")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          my name is Ali Mohamadi
        </p>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          teacherrr
        </p>
        <p
          onClick={() => play("how-are-you-ali")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          how are you Ali?
        </p>
        <p
          onClick={() => play("student", "one")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          student 1:
        </p>
        <p
          onClick={() => play("fine-thank-you")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          fine, thank you.
        </p>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          teacherrr
        </p>
        <p
          onClick={() => play("and-whats-your-name")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          and whats your name?
        </p>
        <p
          onClick={() => play("student", "two")}
          className="w-fit h-3 ml-3 mr-auto text-[12px] text-transparent text-left"
        >
          student 1 ...
        </p>
        <p
          onClick={() => play("my-name-is(student)")}
          className="w-fit h-3 ml-14 mr-auto mt-[-11] text-[12px] text-transparent text-left"
        >
          my name is.............
        </p>
      </div>
    </div>
  );
}
