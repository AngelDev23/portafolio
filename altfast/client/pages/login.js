import { useDispatch } from "react-redux";
import { updateLogged, updateVerificating, sendAlert } from "../store/actions";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import axios from "axios";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { login } from "../api/auth";
import { AiOutlineUser, AiOutlineUserAdd } from "react-icons/ai";
import { FaUserEdit } from "react-icons/fa";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const Login = () => {
  const dispatch = useDispatch();
  const router = useRouter();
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
        usernameOrEmail: yup
          .string()
          .typeError("Your username or email is invalid!")
          .required("You must enter your username or email!")
          .test(
            "no-spaces",
            "You must enter your username or email!",
            (value) => value && !value.includes(" ")
          ),
        password: yup
          .string()
          .typeError("Your password is invalid!")
          .required("You must enter your password!")
          .test(
            "no-spaces",
            "You must enter your password!",
            (value) => value && value.replace(/ /g, "")
          ),
      })
    ),
  });

  const onLogin = async (details) => {
    const data = await login(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      const authToken = data.authToken;
      const user = data.user;
      localStorage.setItem("authToken", authToken);
      axios.defaults.headers.common.Authorization = authToken;
      updateLogged(dispatch, user);
      router.push("/panel");
      sendAlert(dispatch, "SUCCESS", "You have successfully logged in!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setError("usernameOrEmail", { type: "custom" }, { shouldFocus: true });
        setError("password", { type: "custom" }, { shouldFocus: false });
        sendAlert(
          dispatch,
          "ERROR",
          "This username or email does not exist!",
          5
        );
        return;
      }
      if (errorMessage === "Invalid password") {
        setError("password", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This password is wrong!", 5);
        return;
      }
      if (errorMessage === "User is verificating") {
        const email = data.email;
        updateVerificating(dispatch, "REGISTER", email);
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

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-r from-default to-default-300 select-none">
      <div className="flex flex-col flex-grow justify-center items-center mt-20">
        <form
          className="flex flex-col space-y-4 p-8 bg-white bg-opacity-50 rounded-md shadow-md"
          onSubmit={handleSubmit(onLogin)}
        >
          <div className="flex justify-center items-center space-x-2">
            <AiOutlineUser size={30} />
            <h3 className="text-2xl font-bold uppercase">Login</h3>
          </div>
          <div className="flex flex-col space-y-2">
            <div className="flex flex-col space-y-2">
              <div
                className={`flex flex-col space-y-1 ${
                  touchedFields.usernameOrEmail || isSubmitted
                    ? !errors.usernameOrEmail
                      ? "text-green-500"
                      : "text-red-500"
                    : ""
                } duration-300`}
              >
                <span className="text-sm font-semibold">Username or email</span>
                <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                  <FaUserEdit size={22} />
                  <input
                    className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                    type="usernameOrEmail"
                    {...register("usernameOrEmail")}
                  />
                </div>
                {(touchedFields.usernameOrEmail || isSubmitted) &&
                errors.usernameOrEmail &&
                errors.usernameOrEmail.message ? (
                  <p className="text-xs font-semibold">
                    {errors.usernameOrEmail.message}
                  </p>
                ) : null}
              </div>
              <div
                className={`flex flex-col space-y-1 ${
                  touchedFields.password || isSubmitted
                    ? !errors.password
                      ? "text-green-500"
                      : "text-red-500"
                    : ""
                } duration-300`}
              >
                <span className="text-sm font-semibold">Password</span>
                <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                  <MdPassword size={22} />
                  <input
                    className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                    type="password"
                    {...register("password")}
                  />
                </div>
                {(touchedFields.password || isSubmitted) &&
                errors.password &&
                errors.password.message ? (
                  <p className="text-xs font-semibold">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>
            </div>
            <Link
              className="text-sm font-semibold text-center"
              href="/recoverpassword"
            >
              I forgot my password
            </Link>
          </div>
          <div className="flex flex-col xm:flex-row justify-center items-center space-y-2 xm:space-x-2 xm:space-y-0">
            <Link className="button" href="/register">
              <AiOutlineUserAdd size={20} />
              <span className="text-sm font-bold uppercase">Register</span>
            </Link>
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <AiOutlineUser size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Login</span>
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

export default Login;
