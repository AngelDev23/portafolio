import { useState, useEffect } from "react";

const useBreakPoint = (breakpoint) => {
  const [isBreakpoint, setBreakpoint] = useState();

  useEffect(() => {
    setBreakpoint(document.body.clientWidth >= breakpoint);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    setBreakpoint(document.body.clientWidth >= breakpoint);
  };

  return isBreakpoint;
};

export default useBreakPoint;
