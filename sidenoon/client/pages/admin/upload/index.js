import { useEffect } from "react";
import { useRouter } from "next/router";
import { RiMovie2Fill } from "react-icons/ri";
import { MdMovie, MdOutlineCreateNewFolder } from "react-icons/md";
import { FiUploadCloud } from "react-icons/fi";

const Upload = () => {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/admin/upload/movie");
    router.prefetch("/admin/upload/serie");
  }, []);

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        <FiUploadCloud size={34} />
        <h1 className="text-2xl font-bold uppercase">Subir</h1>
      </div>
      <div className="flex flex-col items-center p-6 rounded-md shadow-card-2">
        <div className="flex items-center space-x-2">
          <RiMovie2Fill size={24} />
          <h3 className="text-lg font-bold">Pelicula</h3>
        </div>
        <p className="text-sm font-semibold text-center mt-1">
          Sube una pelicula interesante y deslumbra a todos
        </p>
        <button
          className="button mt-2"
          onClick={() => router.push("/admin/upload/movie")}
        >
          <FiUploadCloud size={20} />
          <span className="text-sm font-bold uppercase">Subir</span>
        </button>
      </div>
      <div className="flex flex-col items-center p-6 rounded-md shadow-card-2">
        <div className="flex items-center space-x-2">
          <MdMovie size={24} />
          <h3 className="text-lg font-bold">Serie</h3>
        </div>
        <p className="text-sm font-semibold text-center mt-1">
          Sube una serie interesante y deslumbra a todos
        </p>
        <button
          className="button mt-2"
          onClick={() => router.push("/admin/upload/serie")}
        >
          <MdOutlineCreateNewFolder size={20} />
          <span className="text-sm font-bold uppercase">Crear serie</span>
        </button>
      </div>
    </div>
  );
};

export default Upload;
