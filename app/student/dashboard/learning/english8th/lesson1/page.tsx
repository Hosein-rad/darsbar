"use client";

import { useRef } from "react";
import { eighth } from "@/lib/audios";

const words = [
  {
    name: "lesson",
    url: "https://files.darsbar.ir/audios/word/lesson.mp3",
  },
  {
    name: "one",
    url: "https://files.darsbar.ir/audios/number/one.mp3",
  },
  {
    name: "conversation",
    url: "https://files.darsbar.ir/audios/word/conversation.mp3",
  },
  {
    name: "teacher",
    url: "https://files.darsbar.ir/audios/word/teacher.mp3",
  },
];

export default function Lesson1eighth() {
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
    <div className="w-dvw h-dvh">
      {eighth.map((audio) => (
        <audio
          key={audio.name}
          className="hidden"
          ref={(el) => {
            audios.current[audio.name] = el;
          }}
          src={audio.url}
        />
      ))}
      {words.map((audio) => (
        <audio
          key={audio.name}
          className="hidden"
          ref={(el) => {
            audios.current[audio.name] = el;
          }}
          src={audio.url}
        />
      ))}

      {/* the main picture is set as background. */}
      <div className="w-80 h-[460px] mx-auto relative bg-contain bg-no-repeat bg-[url(https://files.darsbar.ir/pics/8th/Lesson1-8th.png)]">
        {/* meanings & pointers below */}
        {/* <Image
          className={`pt-11 absolute pointer-events-none duration-500 ${
            showPointers ? "opacity-100" : "opacity-0"
          }`}
          src={"https://files.darsbar.ir/pics/7th/lesson1-7th-cover.png"}
          width={320}
          height={480}
          alt="7th lesson1 pointers"
        /> */}

        {/* pronounciations below */}
        <p
          onClick={() => {
            play("lesson", "one");
          }}
          className="w-fit h-8 pt-2 ml-12 mr-auto text-3xl text-transparent select-none text-left"
        >
          Lesson 1
        </p>
        <button
          onClick={() => play("lesson", "one")}
          className="absolute top-3 left-31 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("my-nationality")}
          className="w-fit h-6 mt-1 ml-10 mr-auto text-3xl text-transparent select-none text-left"
        >
          MyNationality
        </p>
        <button
          onClick={() => play("my-nationality")}
          className="absolute top-10 left-46 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("conversation")}
          className="w-fit h-3 mt-2 ml-12 mr-auto text-xl text-transparent select-none text-left"
        >
          Conversation
        </p>
        <button
          onClick={() => play("conversation")}
          className="absolute top-17 left-33 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("listen-to-the")}
          className="w-fit h-8 mt-1 ml-8 mr-auto text-[13px] text-transparent select-none text-left"
        >
          Listen to the conversation, Shayan is intreducing his cousin ..
        </p>
        <button
          onClick={() => play("listen-to-the")}
          className="absolute top-24.5 left-16 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("shayan")}
          className="w-fit h-3 ml-8 mt-37 mr-auto text-[12px] text-transparent select-none text-left"
        >
          shayan..
        </p>
        <button
          onClick={() => play("shayan")}
          className="absolute top-65.5 left-4 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("mr-chaichi")}
          className="w-fit h-3 ml-21 mr-auto mt-[-13] text-[12px] text-transparent select-none text-left"
        >
          mr. Chaychi,
        </p>
        <p
          onClick={() => play("this-is-my-cousin-sam")}
          className="w-fit h-3 ml-33 mt-[-13] mr-auto text-[12px] text-transparent select-none text-left"
        >
          this is my cousin sam
        </p>
        <p
          onClick={() => play("he-speaks-french")}
          className="w-fit h-3 ml-54 mt-[-13] mr-auto text-[12px] text-transparent select-none text-left"
        >
          he speaks french,
        </p>
        <p
          onClick={() => play("he-speaks-french-english")}
          className="w-fit h-3.5 mt-[2] ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          English and a luttle persian
        </p>
        <button
          onClick={() =>
            play(
              "mr-chaichi",
              "this-is-mycousin-sam",
              "he-speaks-french-english"
            )
          }
          className="absolute top-68.5 left-47 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("oh-nice-to-meet-u-sam")}
          className="w-fit h-2.5 mt-[2] ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          oh, nice to meet you sam...
        </p>
        <button
          onClick={() => play("oh-nice-to-meet-u-sam")}
          className="absolute top-72 left-46 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("nice-to-meet-you-too")}
          className="w-fit h-3 ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          nice to meet you too....
        </p>
        <button
          onClick={() => play("nice-to-meet-you-too")}
          className="absolute top-75 left-42 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("are-you-from-iran")}
          className="w-fit h-3 ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          are you from Iran??
        </p>
        <button
          onClick={() => play("are-you-from-iran")}
          className="absolute top-78 left-40 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("yes-im-originally")}
          className="w-fit h-3 ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          yes Im originally Irania, but I live in France....
        </p>
        <button
          onClick={() => play("yes-im-originally-iranian")}
          className="absolute top-81 right-11.5 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("welcome-to-our-class")}
          className="w-fit h-3 ml-21 mt-1 mr-auto text-[12px] text-transparent select-none text-left"
        >
          welcome to our class,
        </p>
        <p
          onClick={() => play("how-do-u-like-it-in-iran")}
          className="w-fit h-3 ml-42 mt-[-12] mr-auto text-[12px] text-transparent select-none text-left"
        >
          how do you like it in Iran?
        </p>
        <button
          onClick={() =>
            play("welcome-to-our-class", "how-do-u-like-it-in-iran")
          }
          className="absolute top-84.5 right-9.5 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("iran-is-great")}
          className="w-fit h-3 ml-21 mr-auto text-[12px] text-transparent select-none text-left"
        >
          Iran is great!!
        </p>
        <p
          onClick={() => play("i-love-it")}
          className="w-fit h-3 ml-34 mt-[-12] mr-auto text-[12px] text-transparent select-none text-left"
        >
          I love it!!
        </p>
        <p
          onClick={() => play("its-a-beautiful-country")}
          className="w-fit h-3 ml-43 mt-[-12] mr-auto text-[12px] text-transparent select-none text-left"
        >
          Its a beautiful country.
        </p>
        <button
          onClick={() =>
            play("irans-great", "i-love-it", "itsa-beautiful-country")
          }
          className="absolute top-88 right-11.5 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-8 mt-[-76] mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacher...:
        </p>
        <button
          onClick={() => play("teacher")}
          className="absolute top-71.5 left-4.5 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("sam")}
          className="w-fit h-3 ml-8 mr-auto text-[12px] text-transparent select-none text-left"
        >
          sam....:
        </p>
        <button
          onClick={() => play("sam")}
          className="absolute top-75.5 left-4.5 text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-8 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacher....:
        </p>
        <p
          onClick={() => play("sam")}
          className="w-fit h-3 ml-8 mr-auto text-[12px] text-transparent select-none text-left"
        >
          sam....:
        </p>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 mt-1 ml-8 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacher....:
        </p>
        <p
          onClick={() => play("sam")}
          className="w-fit h-3 ml-8 mr-auto text-[12px] text-transparent select-none text-left"
        >
          sam....:
        </p>
      </div>

      <div className="border-t-2 border-t-blue-400 border-dashed text-center">
        <p className="mx-3 my-1">**برای شنیدن تلفظ، روی متن ضربه بزنید.</p>
      </div>
    </div>
  );
}
