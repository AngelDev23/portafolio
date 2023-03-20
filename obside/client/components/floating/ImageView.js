import { useState, useEffect } from "react";

const ImageView = ({ imageViewImage, style }) => {
  const [image, setImage] = useState("/");

  useEffect(() => {
    setImage(imageViewImage);
  }, []);

  return (
    <div
      className="flex flex-col bg-white h-full m-6 p-6 shadow-card-1 rounded-md duration-300 select-none"
      style={style}
    >
      <img
        className="h-full bg-gray-300 ring-1 ring-black/5 shadow-card-2 rounded-md"
        src={image}
        alt=""
      />
    </div>
  );
};

export default ImageView;
