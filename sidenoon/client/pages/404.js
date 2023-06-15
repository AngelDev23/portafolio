import { useEffect } from "react";
import { useRouter } from "next/router";
import { BiMessageSquareError } from "react-icons/bi";
import { AiOutlineHome } from "react-icons/ai";
import { MdOutlineSupportAgent } from "react-icons/md";

const Error404 = () => {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/help");
  }, []);

  return (
    <div className="flex flex-col flex-1 justify-center items-center space-y-4 p-4 select-none">
      <div className="flex items-center space-x-2">
        <BiMessageSquareError size={40} />
        <h3 className="text-3xl font-bold uppercase">Error</h3>
      </div>
      <p className="text-center text-lg">
        ¡No hemos encontrado lo que estabas buscando!
      </p>
      <div className="flex flex-col xms:flex-row justify-center space-y-4 xms:space-x-4 xms:space-y-0">
        <button className="button" onClick={() => router.push("/")}>
          <AiOutlineHome size={20} />
          <span className="text-sm font-bold uppercase">Volver al inicio</span>
        </button>
        <button className="button" onClick={() => router.push("/help")}>
          <MdOutlineSupportAgent size={20} />
          <span className="text-sm font-bold uppercase">Obten ayuda</span>
        </button>
      </div>
    </div>
  );
};

export default Error404;
