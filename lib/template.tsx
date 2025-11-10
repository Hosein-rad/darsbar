"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";

type Metadata = {
  imgURL: string;
  sentencesAudio: { name: string; url: string }[];
  wordsAudio: { name: string; url: string }[];
  meanings: Record<string, string>;
  pageData: {
    p: { text: string; onClick: string[] | null; className: string }[];
    button: {
      onClick: string[];
      onClick2?: string[];
      className: string;
    }[];
  };
};

export default function Template({ metadata }: { metadata: Metadata }) {
  const audios = useRef<Record<string, HTMLAudioElement | null>>({});
  const [text, setText] = useState<string[] | null>(null);

  // how to make infinite optional props?
  // plays the first property audio, then at the end of it, plays the 2nd prop, then 3rd
  //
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
    <div>
      {/* mapping over audio files all at once with 1 call (pooling) */}
      {metadata.sentencesAudio.map((audio) => (
        <audio
          key={audio.name}
          ref={(el) => {
            audios.current[audio.name] = el;
          }}
          src={`https://files.darsbar.ir/audios${audio.url}`}
        />
      ))}
      {metadata.wordsAudio.map((audio) => (
        <audio
          key={audio.name}
          ref={(el) => {
            audios.current[audio.name] = el;
          }}
          src={`https://files.darsbar.ir/audios${audio.url}`}
        />
      ))}

      <div className={"w-80 h-[480px] mx-auto relative"}>
        <Image
          src={metadata.imgURL}
          alt="background"
          fill
          style={{ objectFit: "cover" }}
          priority={true}
          className="-z-10"
        />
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
                className="w-full h-full absolute inset-0 backdrop-blur-sm backdrop-brightness-60 flex items-center justify-center z-20"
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
                  className="absolute inset-0 m-auto w-3/5 h-fit px-4 py-7 bg-[linear-gradient(90deg,rgba(255,255,255,1)0%,rgba(0,0,0,1)100%)]  rounded-xl text-left shadow-[0_0_60px_20px_rgba(0,100,200,0.75)] z-30"
                >
                  {text.map((item) => (
                    <div
                      key={item}
                      onClick={() => play(item.toLocaleLowerCase())}
                      className="flex justify-between px-3 text-xl select-none z-40"
                    >
                      <p
                        onClick={() =>
                          play(
                            item
                              .toLocaleLowerCase()
                              .replaceAll(" ", "-")
                              .replaceAll("'", "")
                              .replaceAll(".", "")
                          )
                        }
                      >
                        {item}:
                      </p>
                      <p className="text-white">{metadata.meanings[item]}</p>
                    </div>
                  ))}
                </motion.div>,
                document.body
              )}
            </>
          )}
        </AnimatePresence>
        {/* below the page data renders --paragraphs and audios-- */}
        {metadata.pageData.p.map((item) => (
          <p
            key={crypto.randomUUID()}
            className={`w-fit mr-auto text-transparent select-none text-left ${item.className}`}
            onClick={() => {
              setText(item.onClick);
            }}
          >
            {item.text}
          </p>
        ))}
        {metadata.pageData.button.map((item) => (
          <button
            key={crypto.randomUUID()}
            className={`absolute text-green-200 text-[10px] size-4 bg-blue-500 border-blue-500 border-1 rounded-full ${item.className}`}
            onClick={() => {
              if (item.onClick)
                play(item.onClick[0], item.onClick[1], item.onClick[2]);
              if (item.onClick2)
                play(item.onClick2[0], item.onClick2[1], item.onClick2[2]);
            }}
          >
            🕪
          </button>
        ))}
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
