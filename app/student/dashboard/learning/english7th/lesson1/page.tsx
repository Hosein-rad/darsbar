"use client";

import { useRef } from "react";

const sounds = [
  {
    name: "ahmad",
    url: "https://files.darsbar.ir/audios/7th/1/convo/ahmad.mp3",
  },
  {
    name: "ali-mohammadi",
    url: "https://files.darsbar.ir/audios/7th/1/convo/ali-mohammadi.mp3",
  },
  {
    name: "and-whats-your-name",
    url: "https://files.darsbar.ir/audios/7th/1/convo/and-whats-your-name.mp3",
  },
  {
    name: "fine",
    url: "https://files.darsbar.ir/audios/7th/1/convo/fine.mp3",
  },
  {
    name: "hello-teacher",
    url: "https://files.darsbar.ir/audios/7th/1/convo/hello-teacher.mp3",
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
          className="w-fit mx-auto text-5xl text-center text-transparent"
        >
          Lesson 1
        </p>
        <p
          onClick={() => play("my-name")}
          className="w-fit mx-auto mt-2 text-3xl text-black text-center"
        >
          My Name
        </p>
      </div>
    </div>
  );
}
