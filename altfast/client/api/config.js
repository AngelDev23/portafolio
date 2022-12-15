import axios from "axios";
import Router from "next/router";
import { checkAuthToken } from "./auth";

axios.defaults.baseURL = process.env.API_URL;

axios.interceptors.request.use(async (config) => {
  const authToken = config.headers.Authorization;
  if (authToken) {
    const data = await checkAuthToken(authToken);
    if (data) {
      const error = data.error;
      if (error) {
        const errorMessage = data.message;
        if (
          errorMessage === "User not found" ||
          errorMessage === "Auth Token expired" ||
          errorMessage === "Passwords not match"
        ) {
          localStorage.removeItem("authToken");
          Router.push("/login");
          return false;
        }
      }
    }
  }
  return config;
});
