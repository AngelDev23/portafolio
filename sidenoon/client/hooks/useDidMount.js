import { useState, useEffect } from "react";

const useDidMount = (value) => {
  const [isMounted, setMounted] = useState(false);

  useEffect(() => {
    if (!isMounted) {
      setMounted(true);
      value();
    }
  }, [isMounted]);
};

export default useDidMount;
