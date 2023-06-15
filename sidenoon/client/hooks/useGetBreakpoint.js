import { useEffect, useState } from "react";

const useGetBreakpoint = () => {
  const [breakpoint, setBreakpoint] = useState();

  useEffect(() => {
    const breakpoint =
      "innerWidth" in window
        ? window.innerWidth
        : document.documentElement.clientWidth || document.body.clientWidth;
    setBreakpoint(breakpoint);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    const breakpoint =
      "innerWidth" in window
        ? window.innerWidth
        : document.documentElement.clientWidth || document.body.clientWidth;
    setBreakpoint(breakpoint);
  };

  return breakpoint;
};

export default useGetBreakpoint;
