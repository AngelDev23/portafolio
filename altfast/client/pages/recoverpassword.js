import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateVerificating, sendAlert } from "../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { recoverPassword } from "../api/auth";
import { CgPassword, CgSpinner } from "react-icons/cg";
import { IoMail } from "react-icons/io5";

const RecoverPassword = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isVerificating = state.profile.verificating.active;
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
        email: yup
          .string()
          .typeError("Your email is invalid!")
          .required("You must enter your email!")
          .test(
            "no-spaces",
            "You must enter your email!",
            (value) => value && !value.includes(" ")
          )
          .email("Your email is invalid!"),
      })
    ),
  });

  useEffect(() => {
    if (isVerificating) {
      router.push("/verification");
      sendAlert(
        dispatch,
        "SUCCESS",
        "We have sent you a verification email!",
        5
      );
    }
  }, [isVerificating]);

  const onRecoverPassword = async (details) => {
    const data = await recoverPassword({ email: details.email });
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      const email = details.email;
      updateVerificating(dispatch, "RECOVER_PASSWORD", email);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setError("email", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This email is not registered!", 5);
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
          onSubmit={handleSubmit(onRecoverPassword)}
        >
          <div className="flex justify-center items-center space-x-2">
            <CgPassword size={30} />
            <h3 className="text-2xl font-bold uppercase">Recover</h3>
          </div>
          <div className="flex flex-col">
            <div
              className={`flex flex-col space-y-1 ${
                touchedFields.email || isSubmitted
                  ? !errors.email
                    ? "text-green-500"
                    : "text-red-500"
                  : ""
              } duration-300`}
            >
              <span className="text-sm font-semibold">Email</span>
              <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                <IoMail size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="email"
                  {...register("email")}
                />
              </div>
              {(touchedFields.email || isSubmitted) &&
              errors.email &&
              errors.email.message ? (
                <p className="text-xs font-semibold">{errors.email.message}</p>
              ) : null}
            </div>
          </div>
          <div className="flex justify-center items-center">
            <button className="button" type="submit">
              {!isSubmitting ? (
                <CgPassword size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Recover</span>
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

export default RecoverPassword;
