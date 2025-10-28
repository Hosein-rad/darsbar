export default function studentProfile() {
  return (
    <div className="w-screen pt-4">
      <div className="mx-4 flex flex-col gap-1">
        <div className="flex justify-between">
          <label htmlFor="name">نام و نام‌خانوادگی: </label>
          <input
            id="name"
            type="text"
            value={"بلغور"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">کدملی: </label>
          <input
            id="name"
            type="text"
            value={"4213215544"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">سن: </label>
          <input
            id="name"
            type="text"
            value={"16"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">شهر: </label>
          <input
            id="name"
            type="text"
            value={"یاسوج"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">مدرسه: </label>
          <input
            id="name"
            type="text"
            value={"تنگاری"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">کلاس: </label>
          <input
            id="name"
            type="text"
            value={"هفتم"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">شعبه: </label>
          <input
            id="name"
            type="text"
            value={"ج"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">شماره: </label>
          <input
            id="name"
            type="text"
            value={"09173213456"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">کلاس: </label>
          <input
            id="name"
            type="text"
            value={"هفتم"}
            className="px-2 pb-1 bg-gray-300 rounded-full"
          />
        </div>
      </div>
      <div className="mt-8 text-center">
        <button className="px-10 pb-3 bg-red-600 rounded-2xl text-2xl text-white">
          تغییر
        </button>
      </div>
    </div>
  );
}
