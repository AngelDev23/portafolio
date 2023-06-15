import { useState, useEffect } from "react";

const useNavigatorLanguage = () => {
  const [navigatorLanguage, setNavigatorLanguage] = useState();

  useEffect(() => {
    setNavigatorLanguage(
      navigator.languages && navigator.languages.length
        ? navigator.languages[0]
        : navigator.language
    );
  }, []);

  return navigatorLanguage;
};

export default useNavigatorLanguage;
