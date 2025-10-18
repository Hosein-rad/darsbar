"use client";

import { useRef, useState } from "react";
import { seventh } from "@/lib/audios";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { meanings, words } from "./data";

export default function Lesson1Seventh() {
  const audios = useRef<Record<string, HTMLAudioElement | null>>({});
  const [text, setText] = useState<string[] | null>(null);

  // how to make infinite optional props?
  // plays the first property audio, then at the end of it, plays the 2nd prop, then 3rd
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
      {/* mapping over audio files all at once with 1 call (pooling) */}
      {seventh.map((audio) => (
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

      <div className="w-80 h-[480px] mx-auto relative bg-contain bg-no-repeat bg-[url(https://files.darsbar.ir/pics/7th/lesson1-7th.png)] ">
        {/* meanings & pointers below */}
        {/* {detailBox(text)} */}
        <AnimatePresence>
          {text && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ ease: "easeOut", duration: 0.5 }}
                className="w-dvw h-dvh absolute inset-0 backdrop-blur-sm backdrop-brightness-60 flex items-center justify-center z-10"
                onClick={() => setText(null)}
              />
              {createPortal(
                <motion.div
                  dir="ltr"
                  initial={{
                    opacity: 0,
                    scale: 0,
                    originY: -5,
                  }}
                  animate={{ opacity: 1, scale: 1, originY: -3 }}
                  exit={{ opacity: 0, scale: 0, originY: 20 }}
                  transition={{ ease: "easeInOut", duration: 0.5 }}
                  className="absolute inset-0 m-auto w-3/5 h-fit px-4 py-7 bg-[linear-gradient(90deg,rgba(255,255,255,1)0%,rgba(0,0,0,1)100%)]  rounded-xl text-left shadow-[0_0_60px_20px_rgba(0,100,200,0.75)] z-50"
                >
                  {text?.map((item) => (
                    <div
                      key={item}
                      onClick={() => play(item.toLocaleLowerCase())}
                      className="flex justify-between px-3 text-xl"
                    >
                      <p>{item}:</p>
                      <p className="text-white">{meanings[item]}</p>
                    </div>
                  ))}
                </motion.div>,
                document.body
              )}
            </>
          )}
        </AnimatePresence>

        {/* pronounciations below */}
        <p
          onClick={() => {
            setText(["Lesson", "one"]);
            console.log(text);
          }}
          className="w-fit h-13 pt-5 ml-23 mr-auto text-5xl text-transparent select-none text-left"
        >
          Lesson 1 ..
        </p>
        <button
          onClick={() => play("lesson", "one")}
          className="absolute top-7 right-16 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full origin-`"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["my", "name"]);
            console.log(text);
          }}
          className="w-fit h-7 mt-6 ml-31 mr-auto text-3xl text-transparent select-none text-left"
        >
          My Name
        </p>
        <button
          onClick={() => play("my-name")}
          className="absolute top-20 right-21 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["conversation"]);
            console.log(text);
          }}
          className="w-fit h-5  mt-3 ml-2 mr-auto text-xl text-transparent select-none text-left"
        >
          Conversation
        </p>
        <button
          onClick={() => play("conversation")}
          className="absolute top-30 left-24 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p className="w-fit h-4 ml-1 mt-4 mr-auto text-[13px] text-transparent select-none text-left">
          Listen to the English teacher greeting his students in class.
        </p>
        <button
          onClick={() => play("listen-to-the")}
          className="absolute top-37.5 right-13 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-3 ml-4 mt-38 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacherrr
        </p>
        <button
          onClick={() => play("teacher")}
          className="absolute top-79.5 left-0 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["Hi", "class"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-15 mr-auto mt-[-13] text-[12px] text-transparent select-none text-left"
        >
          Hi, Classs!
        </p>
        <button
          onClick={() => play("hi-class")}
          className="absolute top-79.5 left-25 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("students")}
          className="w-fit h-3 ml-3 mr-auto mt-1 text-[12px] text-transparent select-none text-left"
        >
          students......
        </p>
        <button
          onClick={() => play("students")}
          className="absolute top-83.5 left-0 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["Hello", "teacher"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-15 mr-auto mt-[-13] text-[12px] text-transparent select-none text-left"
        >
          hello teacher.......
        </p>
        <button
          onClick={() => {
            play("hello-teacher");
            play("hello-teacher2");
          }}
          className="absolute top-83 left-31 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-4 ml-4 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacher.....
        </p>
        <p
          onClick={() => {
            setText(["thank you"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-15 mr-auto mt-[-14] text-[12px] text-transparent select-none text-left"
        >
          thank you.
        </p>
        <p
          onClick={() => {
            setText(["sit down", "please"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-26 mr-auto mt-[-12] text-[12px] text-transparent select-none text-left"
        >
          sitdown please.....
        </p>
        <p
          onClick={() => {
            setText(["I'm", "your", "English", "teacher"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-43 mr-auto mt-[-12] text-[12px] text-transparent select-none text-left"
        >
          Im your English teacher.......
        </p>
        <button
          onClick={() =>
            play("thank-you", "sit-down-please", "im-your-english-teacher")
          }
          className="absolute top-86.5 right-6 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["my", "name", "is", "Ahmad", "Karimi"]);
            console.log(text);
          }}
          className="w-fit h-4 ml-15 mr-auto text-[12px] text-transparent select-none text-left"
        >
          my name is ahmad karimi....
        </p>
        <button
          onClick={() => play("my-name-is-ahmad-karimi")}
          className="absolute top-90 right-33 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["Now", "you", "tell", "me", "your", "names"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-15 mr-auto mt-[-1] text-[12px] text-transparent select-none text-left"
        >
          now you tell me your names......
        </p>
        <button
          onClick={() => play("now-you-tell-me-your-names")}
          className="absolute top-93.5 right-31 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["what's", "your", "name"]);
            console.log(text);
          }}
          className="w-fit h-4 ml-15 mr-auto text-[12px] text-transparent select-none text-left"
        >
          whats your name ....?
        </p>
        <button
          onClick={() => play("whats-your-name")}
          className="absolute top-97 left-35 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("student", "one")}
          className="w-fit h-3 ml-4 mr-auto text-[12px] text-transparent select-none text-left"
        >
          student 1...:
        </p>
        <button
          onClick={() => play("student", "one")}
          className="absolute top-100.5 left-0 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["my", "name", "is", "Ali", "Mohammadi"]);
            console.log(text);
          }}
          className="w-fit h-3 ml-15 mr-auto mt-[-12] text-[12px] text-transparent select-none text-left"
        >
          my name is Ali Mohamadi........
        </p>
        <button
          onClick={() => play("my-name-is-ali-mohamadi")}
          className="absolute top-100.5 left-44 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-4 ml-4 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacherrr
        </p>
        <p
          onClick={() => {
            setText(["How", "are", "you", "Ali"]);
            console.log(text);
          }}
          className="w-fit h-4 ml-15 mr-auto mt-[-14] text-[12px] text-transparent select-none text-left"
        >
          how are you Ali......?
        </p>
        <button
          onClick={() => play("how-are-you-ali")}
          className="absolute top-104 left-33.5 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("student", "one")}
          className="w-fit h-3.5 ml-4 mr-auto mt-[-1] text-[12px] text-transparent select-none text-left"
        >
          student 1.. :
        </p>
        <p
          onClick={() => {
            setText(["Fine", "thank you"]);
            console.log(text);
          }}
          className="w-fit h-3.5 ml-15 mr-auto mt-[-15] text-[12px] text-transparent select-none text-left"
        >
          fine, thank you.....
        </p>
        <button
          onClick={() => play("fine-thank-you")}
          className="absolute top-107.5 left-32 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("teacher")}
          className="w-fit h-4 ml-4 mr-auto text-[12px] text-transparent select-none text-left"
        >
          teacher......
        </p>
        <p
          onClick={() => {
            setText(["And", "what's", "your", "name"]);
            console.log(text);
          }}
          className="w-fit h-3.5 ml-15 mr-auto mt-[-14] text-[12px] text-transparent select-none text-left"
        >
          and whats your name....?
        </p>
        <button
          onClick={() => play("and-whats-your-name")}
          className="absolute top-111 left-39 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => play("student", "two")}
          className="w-fit h-3.5 ml-4 mr-auto text-[12px] text-transparent select-none text-left"
        >
          student 2 ...
        </p>
        <button
          onClick={() => play("student", "two")}
          className="absolute top-114.5 left-0 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
        <p
          onClick={() => {
            setText(["my", "name", "is", "...."]);
            console.log(text);
          }}
          className="w-fit h-3.5 ml-16 mr-auto mt-[-14] text-[12px] text-transparent select-none text-left"
        >
          my name is.............
        </p>
        <button
          onClick={() => play("my-name-is(student)")}
          className="absolute top-115 left-35 text-blue-800 text-[10px] size-4 bg-purple-200 border-black border-1 rounded-full"
        >
          🕪
        </button>
      </div>

      <div className="border-t-2 border-t-blue-400 border-dashed text-center">
        <p className="mx-3 my-1">
          **برای شنیدن تلفظ جمله، روی <i className="text-blue-800">🕪</i>
          بزنید.
        </p>
      </div>
    </div>
  );
}