import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateLoading, updateLogged, sendAlert } from "../../store/actions";
import Head from "next/head";
import Script from "next/script";
import { useRouter } from "next/router";
import Alert from "./Alert";
import Floating from "../floating/Floating";
import { checkAuthToken } from "../../api/auth";
import { getUser } from "../../api/users";
import "../../api/config";

const ObsideApp = ({ children }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLoading = state.app.loading;
  const isLogged = state.profile.logged;

  useEffect(() => {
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
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
          return;
        }
        if (data) {
          const success = data.success;
          if (success) {
            const isValid = data.isValid;
            if (isValid) {
              const isTemp = data.isTemp;
              updateLogged(dispatch, isTemp);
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
      updateLoading(dispatch);
    })();
  }, []);

  useEffect(() => {
    if (isLogged) {
      let accountTimeout = null;
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getUser(authToken);
        const success = data.success;
        if (success) {
          const user = data.user;
          const isTemp = user.isTemp;
          if (isTemp) {
            const remaining = user.remaining;
            accountTimeout = setTimeout(() => {
              localStorage.removeItem("authToken");
              updateLogged(dispatch);
              router.push("/join");
              sendAlert(
                dispatch,
                "WARNING",
                "¡Tu cuenta temporal ha expirado!",
                5
              );
            }, remaining * 1000);
          }
        }
      })();
      return () => {
        if (accountTimeout) {
          clearTimeout(accountTimeout);
        }
      };
    }
  }, [isLogged]);

  return (
    <>
      <Head>
        <title>Obside | Chat libre y anonimo</title>
        <meta
          name="description"
          content="Chatea libre y anonimamente con miles de usuarios alrededor del mundo con tus mismos intereses"
        />
        <meta property="og:url" content="https://obside.net" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Obside" />
        <meta property="og:description" content="Chat libre y anonimo" />
        <meta property="og:image" content="/obside-logo.jpeg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="obside.net" />
        <meta property="twitter:url" content="https://obside.net" />
        <meta name="twitter:title" content="Obside" />
        <meta name="twitter:description" content="Chat libre y anonimo" />
        <meta name="twitter:image" content="/obside-logo.jpeg" />
        <meta name="theme-color" content="#36bfeb" />
        <link rel="manifest" href="manifest.json" />
      </Head>
      <Alert />
      <Floating />
      {!isLoading ? (
        <div className="flex flex-col w-screen h-screen">{children}</div>
      ) : null}
      {process.env.NODE_ENV === "production" ? (
        <>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-91B0LKG49X"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              
              gtag('config', 'G-91B0LKG49X');
            `}
          </Script>
          <Script
            strategy="afterInteractive"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2876115956910521"
            crossOrigin="anonymous"
          />
        </>
      ) : null}
    </>
  );
};

export default ObsideApp;
