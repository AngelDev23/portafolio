import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateLoading,
  updateLogged,
  updateUser,
  updateMobilePanelMenu,
  sendAlert,
} from "../store/actions";
import Head from "next/head";
import { useRouter } from "next/router";
import axios from "axios";
import Alert from "./layout/Alert";
import Floating from "./floating/Floating";
import Navbar from "./layout/Navbar";
import PanelMenu from "./layout/PanelMenu";
import MobilePanelMenu from "./layout/MobilePanelMenu";
import smoothscroll from "smoothscroll-polyfill";
import useBreakpoint from "../hooks/useBreakpoint";
import { checkAuthToken } from "../api/auth";
import { socketInstance } from "../api/socket";
import { logVisit } from "../api/logs";
import "../api/config";

const AltFastApp = ({ children }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLoading = state.app.loading;
  const isLogged = state.profile.logged;
  const user = state.profile.user;
  const isRouterReady = router.isReady;
  const path = router.pathname;
  const [canShow, setCanShow] = useState(false);
  const [isLanding, setLanding] = useState(false);
  const [isAuth, setAuth] = useState(false);
  const [isPanel, setPanel] = useState(false);
  const isMobilePanelMenu = state.app.isMobilePanelMenu;
  const isMobileBreakpoint = !useBreakpoint(880);

  useEffect(() => {
    if (isRouterReady) {
      smoothscroll.polyfill();
      (async () => {
        const authToken = localStorage.getItem("authToken");
        if (authToken) {
          const data = await checkAuthToken(authToken);
          const error = data.error;
          const isNetworkError =
            error && data.message.message === "Network Error";
          if (isNetworkError) {
            sendAlert(
              dispatch,
              "ERROR",
              "An unexpected error has occurred, please try again!",
              5
            );
            return;
          }
          if (data) {
            const success = data.success;
            if (success) {
              const isValid = data.isValid;
              if (isValid) {
                const user = data.user;
                axios.defaults.headers.common.Authorization = authToken;
                updateLogged(dispatch, user);
              }
            }
            if (error) {
              const errorMessage = data.message;
              if (
                errorMessage === "User not found" ||
                errorMessage === "Auth Token expired" ||
                errorMessage === "Passwords not match"
              ) {
                localStorage.removeItem("authToken");
              }
            }
          }
        }
        setLanding(
          path === "/" ||
            path === "/register" ||
            path === "/login" ||
            path === "/recoverpassword" ||
            path === "/verification" ||
            path === "/changepassword"
        );
        setAuth(
          path === "/register" ||
            path === "/login" ||
            path === "/recoverpassword" ||
            path === "/verification" ||
            path === "/changepassword"
        );
        setPanel(path === "/panel" || path.startsWith("/panel/"));
        setCanShow(true);
      })();
      router.events.on("routeChangeStart", handleRouteChange);
      return () => {
        router.events.off("routeChangeStart", handleRouteChange);
      };
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (canShow) {
      updateLoading(dispatch);
    }
  }, [canShow]);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const from = router.asPath;
        await logVisit(from, authToken);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (!isLoading) {
      if (!isLogged && isPanel) {
        router.push("/login");
      }
      if (isLogged && isAuth) {
        router.push("/panel");
      }
    }
  }, [isLoading, isPanel]);

  useEffect(() => {
    if (isLogged) {
      const authToken = localStorage.getItem("authToken");
      const socket = socketInstance(authToken);
      socket.on("newAnnouncement", handleNewAnnouncement);
      return () => {
        socket.off("newAnnouncement", handleNewAnnouncement);
      };
    }
  }, [isLogged]);

  const handleRouteChange = (url) => {
    setLanding(
      url === "/" ||
        url === "/register" ||
        url === "/login" ||
        url === "/recoverpassword" ||
        url === "/verification" ||
        url === "/changepassword"
    );
    setAuth(
      url === "/register" ||
        url === "/login" ||
        url === "/recoverpassword" ||
        url === "/verification" ||
        url === "/changepassword"
    );
    setPanel(url === "/panel" || url.startsWith("/panel/"));
  };

  const handleNewAnnouncement = () => {
    updateUser(dispatch, { newAnnouncements: user.newAnnouncements + 1 });
  };

  useEffect(() => {
    if (!isMobileBreakpoint && isMobilePanelMenu) {
      updateMobilePanelMenu(dispatch);
    }
  }, [isMobileBreakpoint]);

  return (
    <>
      <Head>
        <title>Altfast</title>
        <meta
          name="description"
          content="Fast and secure file hosting service"
        />
        <meta property="og:title" content="Altfast" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://altfast.net" />
        <meta property="og:image" content="/altfast-logo-icon.png" />
        <link rel="icon" type="image/x-icon" href="/altfast-favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ffea00" />
      </Head>
      <Alert />
      {!isLoading ? (
        <>
          <Floating />
          {isLanding ? (
            !isAuth || !isLogged ? (
              <>
                <Navbar />
                <div className="flex flex-col">{children}</div>
              </>
            ) : null
          ) : isPanel ? (
            isLogged ? (
              <div className="flex">
                {!isMobileBreakpoint ? <PanelMenu /> : <MobilePanelMenu />}
                <div
                  className="flex flex-col"
                  style={{
                    width: !isMobileBreakpoint ? "calc(100% - 300px)" : "100%",
                  }}
                >
                  {children}
                </div>
              </div>
            ) : null
          ) : (
            <div className="flex flex-col">{children}</div>
          )}
        </>
      ) : null}
    </>
  );
};

export default AltFastApp;
