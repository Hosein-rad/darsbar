"use client";

import { useRef } from "react";
import { ninth } from "@/lib/audios";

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
    name: "personality",
    url: "https://files.darsbar.ir/audios/word/personality.mp3",
  },
  {
    name: "conversation",
    url: "https://files.darsbar.ir/audios/word/conversation.mp3",
  },
  {
    name: "ehsan",
    url: "https://files.darsbar.ir/audios/name/ehsan.mp3",
  },
  {
    name: "parham",
    url: "https://files.darsbar.ir/audios/name/parham.mp3",
  },
];

export default function Lesson1ninth() {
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
      {ninth.map((audio) => (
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
      <div className="w-80 h-[460px] mx-auto relative bg-contain bg-no-repeat bg-[url(https://files.darsbar.ir/pics/9th/Lesson1-9th.png)]">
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
        <p className="w-fit h-11 pt-5 ml-21 mr-auto text-3xl text-transparent select-none text-left">
          Lesson 1: Personality
        </p>
        <button
          onClick={() => play("lesson", "one", "personality")}
          className="absolute top-6 right-5 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-5 mt-8 ml-4 mr-auto text-xl text-transparent select-none text-left">
          conversation...
        </p>
        <button
          onClick={() => play("conversation")}
          className="absolute top-19.5 left-27 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-4 mt-1 ml-3 mr-auto text-xs text-transparent select-none text-left">
          listen to the conversation between two cousins.......
        </p>
        <button
          onClick={() => play("listen-to-the")}
          className="absolute top-24.5 right-25 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <button
          onClick={() => play("ehsan")}
          className="absolute top-28.5 left-2 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3.5 ml-18 mr-auto text-transparent select-none text-left">
          who is your best friend at sc
        </p>
        <button
          onClick={() => play("who-is-you-best")}
          className="absolute top-28.5 right-22 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <button
          onClick={() => play("parham")}
          className="absolute top-32.5 left-2 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-0.5 ml-18 mr-auto text-transparent select-none text-left">
          Reza
        </p>
        <button
          onClick={() => play("reza")}
          className="absolute top-32.5 left-24 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-0.5 ml-18 mr-auto text-transparent select-none text-left">
          whats he like
        </p>
        <button
          onClick={() => play("whats-he-like")}
          className="absolute top-36 left-34.5 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-0.5 ml-18 mr-auto text-transparent select-none text-left">
          oh, hes really great. hes clever kind
        </p>
        <button
          onClick={() => play("oh-he-is-really-great", "hes-clevel-and-kind")}
          className="absolute top-39.5 right-13 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-0.5 ml-18 mr-auto text-transparent select-none text-left">
          is he hardworking t
        </p>
        <button
          onClick={() => play("is-he-hard-working-too")}
          className="absolute top-43 right-32.5 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-0.5 ml-18 mr-auto text-transparent select-none text-left">
          yes and hes always very he
        </p>
        <button
          onClick={() => play("yes", "and-hes-always")}
          className="absolute top-46.5 right-22.5 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-1 ml-18 mr-auto text-transparent select-none text-left">
          how
        </p>
        <button
          onClick={() => play("how")}
          className="absolute top-50.5 left-24 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-3 mt-1 ml-18 mr-auto text-transparent select-none text-left">
          he always helps
        </p>
        <p className="w-fit h-4 ml-18 mr-auto text-transparent select-none text-left">
          with my less
        </p>
        <button
          onClick={() => play("he-always-helps-me")}
          className="absolute top-57.5 left-35 bg-white text-blue-800 text-[10px] size-4 border-black border-1 rounded-full"
        >
          🕪
        </button>
      </div>

      <div className="border-t-2 border-t-blue-400 border-dashed text-center">
        <p className="mx-3 my-1">**برای شنیدن تلفظ، روی متن ضربه بزنید.</p>
      </div>
    </div>
  );
}
