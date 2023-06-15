import { useState, useEffect } from "react";

const useLocalStorage = (name, defaultValue) => {
  const [value, setValue] = useState(defaultValue);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    if (!isReady) {
      let value;
      try {
        value = JSON.parse(localStorage.getItem(name));
      } catch (_) {
        value = localStorage.getItem(name);
      }
      setValue(value ? value : defaultValue);
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      if (value) {
        localStorage.setItem(name, value);
      } else {
        localStorage.setItem(name, defaultValue);
      }
    }
  }, [isReady, value]);

  return [value, setValue, isReady];
};

export default useLocalStorage;
