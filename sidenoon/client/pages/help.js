import { MdOutlineSupportAgent } from "react-icons/md";

const Help = () => {
  return (
    <div className="flex flex-col flex-1 justify-center items-center p-4 select-none">
      <div className="flex items-center space-x-2">
        <MdOutlineSupportAgent size={40} />
        <h3 className="text-3xl font-bold uppercase">Ayuda</h3>
      </div>
      <p className="text-lg text-center">
        Para obtener ayuda escribenos a nuestro correo de soporte
      </p>
      <span className="font-semibold">support@sidenoon.com</span>
    </div>
  );
};

export default Help;
