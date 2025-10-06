import Image from "next/image";

export default function Homework() {
  return (
    <div>
      <ul>
        <li className="bg-red-300">
          <Image
            src="https://c329615.parspack.net/c329615/pics/darksiders-2-darksiders-ii.jpg"
            width={300}
            height={300}
            alt="darksiders 2"
          ></Image>
        </li>
      </ul>
    </div>
  );
}
