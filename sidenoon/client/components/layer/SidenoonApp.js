import { useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  updateLoading,
  updateAppError,
  updateLogged,
} from "../../store/actions";
import { useRouter } from "next/router";
import Head from "next/head";
import Layout from "./Layout";
import Alerts from "../alerts/Alerts";
import Floating from "./Floating";
import jwtDecode from "jwt-decode";
import { checkAuthToken } from "../../api/auth";
import { logVisit } from "../../api/logs";
import "../../api/config";

const SidenoonApp = ({ children }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const routerReady = router.isReady;

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      if (authToken) {
        const isAuthTokenValid = await checkAuthToken(authToken);
        if (isAuthTokenValid) {
          if (
            isAuthTokenValid === "User not found" ||
            isAuthTokenValid === "Auth Token expired" ||
            isAuthTokenValid === "Passwords not match"
          ) {
            localStorage.removeItem("authToken");
          } else {
            const uuid = jwtDecode(authToken.replace("Bearer ", "")).uuid;
            updateLogged(dispatch, uuid);
          }
        } else {
          updateAppError(dispatch);
        }
      }
      updateLoading(dispatch);
    })();
  }, []);

  useEffect(() => {
    if (routerReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const from = router.asPath;
        await logVisit(from, authToken);
      })();
    }
  }, [routerReady]);

  return (
    <>
      <Head>
        <title>{process.env.APP_TITLE}</title>
        <meta
          name="description"
          content="Mira peliculas, series, animes y mas en un solo lugar rapido seguro y sin publcidad excesiva"
        />
        <meta property="og:title" content="Sidenoon" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://sidenoon.com" />
        <meta property="og:image" content="/sidenoon-logo-icon.png" />
        <link rel="icon" type="image/x-icon" href="/sidenoon-favicon.ico" />
        <link rel="manifest" href="manifest.json" />
        <meta name="theme-color" content="#36bfeb" />
      </Head>
      <Alerts />
      <Floating />
      <Layout>{children}</Layout>
    </>
  );
};

export default SidenoonApp;
