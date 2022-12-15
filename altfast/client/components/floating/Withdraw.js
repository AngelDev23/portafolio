import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, sendAlert } from "../../store/actions";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { requestPayment } from "../../api/user";
import { formatNumber } from "../../utils/utils";
import { IoIosWallet } from "react-icons/io";
import { FaMoneyBillWaveAlt } from "react-icons/fa";
import { GrPaypal } from "react-icons/gr";
import { CgSpinner } from "react-icons/cg";

const Withdraw = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const { balance } = state.profile.user;
  const [formattedBalance] = useState(formatNumber(balance));
  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    defaultValues: { method: "PAYPAL" },
    resolver: yupResolver(
      yup.object().shape({
        amount: yup
          .number()
          .typeError("This amount is invalid!")
          .positive("This amount is invalid!")
          .max(balance, `Your balance is only $${formattedBalance} USD!`)
          .transform((value) => (isNaN(value) ? undefined : value))
          .required("You must enter the amount!"),
        method: yup
          .string()
          .typeError("This method is invalid!")
          .required("You must enter the method!"),
      })
    ),
  });

  const onWithdraw = async (details) => {
    const data = await requestPayment(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      updateUser(dispatch, { balance: balance - details.amount });
      router.push("/panel/payments");
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Your payment has been successfully requested!",
        3
      );
    }
    if (error) {
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  return (
    <div
      className={`flex flex-col px-10 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-4"
        onSubmit={handleSubmit(onWithdraw)}
      >
        <div className="flex justify-center items-center space-x-2">
          <IoIosWallet size={30} />
          <h3 className="text-2xl font-bold uppercase">Withdraw</h3>
        </div>
        <div className="flex flex-col space-y-4">
          <div
            className={`flex flex-col space-y-1 ${
              touchedFields.amount || isSubmitted
                ? !errors.amount
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <span className="text-sm font-semibold">Amount</span>
            <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
              <FaMoneyBillWaveAlt size={22} />
              <input
                className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                type="number"
                step="0.01"
                min={1}
                max={balance}
                {...register("amount")}
              />
            </div>
            {(touchedFields.amount || isSubmitted) && errors.amount ? (
              <p className="text-xs font-semibold">{errors.amount.message}</p>
            ) : null}
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-sm font-semibold">Method</span>
            <label
              className={`flex items-center space-x-2 px-3 py-2 ${
                watch("method") === "PAYPAL"
                  ? "bg-grey-200 text-blue-500"
                  : "hover:bg-grey-300"
              } rounded-md shadow-card-1 cursor-pointer duration-300`}
              htmlFor="paypal"
            >
              <GrPaypal size={20} />
              <span className="text-sm font-bold">PayPal</span>
              <input
                id="paypal"
                className="hidden"
                type="radio"
                value="PAYPAL"
                {...register("method")}
              />
            </label>
          </div>
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" type="submit" disabled={isSubmitting}>
            {!isSubmitting ? (
              <IoIosWallet size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Withdraw</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Withdraw;
