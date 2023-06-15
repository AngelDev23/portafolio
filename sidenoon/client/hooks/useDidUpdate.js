import { useState, useEffect } from "react";

const useDidUpdate = (value, dependencies) => {
  const [isMounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (isMounted) {
      value();
    }
  }, [...dependencies]);
};

export default useDidUpdate;
