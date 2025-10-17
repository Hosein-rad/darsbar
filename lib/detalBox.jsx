
export default function DetailBox({ text }) {
  return createPortal(
    // <div className=" flex items-center justify-center backdrop-blur-sm backdrop-brightness-60">
    <div className="absolute inset-0 m-auto w-3/5 h-fit px-4 py-7 bg-amber-200  rounded-xl text-center z-20">
      {text}
    </div>,
    // </div>
    document.body
  );
}
