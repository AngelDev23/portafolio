import { useState, useEffect } from "react";

const useBreakpoint = (breakpoint, negative) => {
  const [isBreakpoint, setBreakpoint] = useState();

  useEffect(() => {
    if (!negative) {
      setBreakpoint(document.body.clientWidth >= breakpoint);
    } else {
      setBreakpoint(document.body.clientWidth <= breakpoint);
    }
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    if (!negative) {
      setBreakpoint(document.body.clientWidth >= breakpoint);
    } else {
      setBreakpoint(document.body.clientWidth <= breakpoint);
    }
  };

  return isBreakpoint;
};

export default useBreakpoint;
