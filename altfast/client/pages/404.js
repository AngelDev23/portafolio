import Link from "next/link";
import Image from "next/image";
import { BiMessageSquareError } from "react-icons/bi";
import { FiHome } from "react-icons/fi";

const Error404 = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-r from-default to-default-300">
      <div className="relative w-full h-[100px] mb-6">
        <Image src="/svgs/curveseparator1.svg" alt="" fill />
      </div>
      <div className="flex flex-col flex-grow justify-center items-center p-4">
        <div className="flex flex-col space-y-4 p-8 bg-white bg-opacity-50 rounded-md shadow-md">
          <div className="flex flex-col items-center space-y-1">
            <div className="flex items-center space-x-2">
              <BiMessageSquareError size={30} />
              <h3 className="text-2xl font-bold uppercase">Error</h3>
            </div>
            <p className="text-center">
              We have not found what you were looking for!
            </p>
          </div>
          <Link className="button" href="/">
            <FiHome size={20} />
            <span className="text-sm font-bold uppercase line-clamp-1 break-all">
              Back to home
            </span>
          </Link>
        </div>
      </div>
      <div className="relative w-full h-[100px] mt-6">
        <Image
          className="rotate-180"
          src="/svgs/curveseparator2.svg"
          alt=""
          fill
        />
      </div>
    </div>
  );
};

export default Error404;
