import { useEffect, useState } from "react";

const useBreakpoint = (breakpoint, negative) => {
  const [isBreakpoint, setBreakpoint] = useState();

  useEffect(() => {
    const newBreakpoint =
      "innerWidth" in window
        ? window.innerWidth
        : document.documentElement.clientWidth || document.body.clientWidth;
    if (!negative) {
      setBreakpoint(newBreakpoint >= breakpoint);
    } else {
      setBreakpoint(newBreakpoint <= breakpoint);
    }
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    const newBreakpoint =
      "innerWidth" in window
        ? window.innerWidth
        : document.documentElement.clientWidth || document.body.clientWidth;
    if (!negative) {
      setBreakpoint(newBreakpoint >= breakpoint);
    } else {
      setBreakpoint(newBreakpoint < breakpoint);
    }
  };

  return isBreakpoint;
};

export default useBreakpoint;
