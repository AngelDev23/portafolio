import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";

const Home = () => {
  const state = useSelector((state) => state);
  const router = useRouter();
  const isLogged = state.profile.logged;

  useEffect(() => {
    if (isLogged) {
      router.push("/chat");
    } else {
      router.push("/join");
    }
  }, []);

  return null;
};

export default Home;
