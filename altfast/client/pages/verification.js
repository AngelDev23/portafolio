import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateLogged,
  updateVerificating,
  updateChangingPassword,
  sendAlert,
} from "../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import axios from "axios";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { verificate, resendVerificationEmail } from "../api/auth";
import { BsKey } from "react-icons/bs";
import { FaKeyboard } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Verification = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isVerificating = state.profile.verificating.active;
  const isChangingPassword = state.profile.changingPassword.active;
  const updateMode = state.profile.changingPassword.updateMode;
  const mode = state.profile.verificating.mode;
  const email = state.profile.verificating.email;
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape({
        code: yup
          .string()
          .typeError("This code is invalid!")
          .required("You must enter your code!")
          .test(
            "no-spaces",
            "You must enter your code!",
            (value) => value && !value.includes(" ")
          ),
      })
    ),
  });
  const [isResendingEmail, setResendingEmail] = useState(false);

  useEffect(() => {
    if (!isVerificating) {
      router.push("/login");
    }
  }, []);

  useEffect(() => {
    if (isChangingPassword) {
      if (updateMode === "NORMAL") {
        (async () => {
          await router.push("/changepassword");
          updateVerificating(dispatch);
          sendAlert(dispatch, "SUCCESS", "Enter your new password!", 5);
        })();
      }
      if (updateMode === "RESEND_EMAIL") {
        router.push("/changepassword");
        sendAlert(dispatch, "SUCCESS", "Enter your new password!", 5);
      }
    }
  }, [isChangingPassword]);

  const onVerification = async (details) => {
    const data =
      mode === "REGISTER" || mode === "RECOVER_PASSWORD"
        ? await verificate({
            mode: mode,
            email: email,
            code: details.code,
          })
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      if (mode === "REGISTER") {
        const authToken = data.authToken;
        const user = data.user;
        localStorage.setItem("authToken", authToken);
        axios.defaults.headers.common.Authorization = authToken;
        updateLogged(dispatch, user);
        await router.push("/panel");
        updateVerificating(dispatch);
        sendAlert(dispatch, "SUCCESS", "You have successfully logged in!", 3);
      }
      if (mode === "RECOVER_PASSWORD") {
        const code = details.code;
        updateChangingPassword(dispatch, email, code, "NORMAL");
      }
    }
    if (error) {
      const errorMessage = data.message;
      if (
        (mode === "REGISTER" || mode === "RECOVER_PASSWORD") &&
        errorMessage === "User not found"
      ) {
        await router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "This user no longer exists!", 5);
        return;
      }
      if (mode === "REGISTER" && errorMessage === "User already verificated") {
        await router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "You are already verified!", 5);
        return;
      }
      if (errorMessage === "Verification not found") {
        setError("code", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This code has expired!", 5);
        return;
      }
      if (errorMessage === "Invalid code") {
        setError("code", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This code is wrong!", 5);
        return;
      }
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleResendVerificationEmail = async () => {
    setResendingEmail(true);
    const data =
      mode === "REGISTER" || mode === "RECOVER_PASSWORD"
        ? await resendVerificationEmail({ mode: mode, email: email })
        : null;
    setResendingEmail(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      sendAlert(
        dispatch,
        "SUCCESS",
        "We have resent your verification email!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        router.push("/login");
        sendAlert(dispatch, "ERROR", "This user no longer exists!", 5);
        return;
      }
      if (mode === "REGISTER" && errorMessage === "User already verificated") {
        router.push("/login");
        sendAlert(dispatch, "ERROR", "This user no longer exists!", 5);
        return;
      }
      if (
        mode === "RECOVER_PASSWORD" &&
        errorMessage === "User changing password"
      ) {
        updateChangingPassword(
          dispatch,
          email,
          error.verificationCode,
          "RESEND_EMAIL"
        );
        return;
      }
      if (errorMessage === "Resend email cooldown not expired") {
        sendAlert(dispatch, "ERROR", "You must wait one more moment!", 3);
        return;
      }
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  if (!isVerificating) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-r from-default to-default-300 select-none">
      <div className="flex flex-col flex-grow justify-center items-center mt-20">
        <form
          className="flex flex-col space-y-4 p-8 bg-white bg-opacity-50 rounded-md shadow-md"
          onSubmit={handleSubmit(onVerification)}
        >
          <div className="flex justify-center items-center space-x-2">
            <BsKey size={30} />
            <h3 className="text-2xl font-bold uppercase">Verification</h3>
          </div>
          <div className="flex flex-col space-y-2">
            <div className="flex flex-col">
              <div
                className={`flex flex-col space-y-1 ${
                  touchedFields.code || isSubmitted
                    ? !errors.code
                      ? "text-green-500"
                      : "text-red-500"
                    : ""
                } duration-300`}
              >
                <span className="text-sm font-semibold">Code</span>
                <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                  <FaKeyboard size={22} />
                  <input
                    className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                    type="code"
                    {...register("code")}
                  />
                </div>
                {(touchedFields.code || isSubmitted) &&
                errors.code &&
                errors.code.message ? (
                  <p className="text-xs font-semibold">{errors.code.message}</p>
                ) : null}
              </div>
            </div>
            <button
              className={`text-sm font-semibold text-center ${
                isResendingEmail ? "opacity-70 cursor-not-allowed" : ""
              } duration-300`}
              onClick={handleResendVerificationEmail}
              disabled={isResendingEmail}
            >
              Resend verification email
            </button>
          </div>
          <div className="flex justify-center items-center">
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <BsKey size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Verificate</span>
            </button>
          </div>
        </form>
      </div>
      <div className="relative w-full h-[100px] mt-6">
        <Image
          className="rotate-180"
          src="/svgs/curveseparator2.svg"
          alt=""
          fill
        />
      </div>
    </div>
  );
};

export default Verification;
