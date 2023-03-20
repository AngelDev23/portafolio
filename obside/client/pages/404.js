import Link from "next/link";
import { BiMessageSquareError, BiHomeAlt } from "react-icons/bi";

const Error404 = () => {
  return (
    <div className="flex flex-col grow justify-center items-center m-3">
      <div className="flex flex-col items-center p-6 smx:p-7 xm:p-10 sm:p-16 rounded-md bg-white shadow-card-1 select-none">
        <div className="flex items-center space-x-2">
          <BiMessageSquareError className="shrink-0" size={32} />
          <h1 className="text-2xl font-bold uppercase">Error</h1>
        </div>
        <p className="text-lg text-center mt-2">
          No hemos podido encontrar lo que estabas buscando
        </p>
        <div className="flex items-center space-x-2 mt-5">
          <Link className="button" href="/">
            <BiHomeAlt size={20} />
            <span className="text-sm font-bold uppercase">
              Volver al inicio
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Error404;
