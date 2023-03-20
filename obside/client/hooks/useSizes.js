import { useState, useEffect } from "react";

const useSizes = (size1, size2) => {
  const [isSizes, setSizes] = useState();

  useEffect(() => {
    setSizes(
      document.body.clientWidth >= size1 && document.body.clientWidth <= size2
    );
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    setSizes(
      document.body.clientWidth >= size1 && document.body.clientWidth <= size2
    );
  };

  return isSizes;
};

export default useSizes;
