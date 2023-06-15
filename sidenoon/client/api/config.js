import axios from "axios";
import Router from "next/router";
import { checkAuthToken } from "./auth";

axios.defaults.baseURL = process.env.API_URL;

axios.interceptors.request.use(async (config) => {
  const authToken = config.headers.Authorization;
  if (authToken) {
    const isAuthTokenValid = await checkAuthToken(authToken);
    if (isAuthTokenValid) {
      if (
        isAuthTokenValid === "User not found" ||
        isAuthTokenValid === "Auth Token expired" ||
        isAuthTokenValid === "Passwords not match"
      ) {
        localStorage.removeItem("authToken");
        Router.push("/");
        return false;
      }
    }
  }
  return config;
});
