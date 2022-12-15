import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, sendAlert } from "../../store/actions";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { updatePaymentMethods } from "../../api/user";
import { GrPaypal } from "react-icons/gr";
import { FaPaypal, FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Wallet = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const { paymentMethods } = state.profile.user;
  const { paypal } = paymentMethods;
  const [data, setData] = useState({});
  const { type } = data;
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    defaultValues: { paypal: paypal },
    resolver: yupResolver(
      yup.object().shape({
        paypal: yup
          .string()
          .typeError("Your paypal email is invalid!")
          .email("Your paypal email is invalid!")
          .required("You must enter your paypal email!"),
      })
    ),
  });

  useEffect(() => {
    setData(state.app.floating.data);
  }, []);

  const onWallet = async (details) => {
    const paypal = details.paypal;
    const data = await updatePaymentMethods({
      paypal: paypal,
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      updateUser(dispatch, {
        paymentMethods: { ...paymentMethods, paypal: paypal },
      });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        `Your ${
          type === "PAYPAL" ? "PayPal" : ""
        } has been sucessfully edited!`,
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
      className={`flex flex-col px-12 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      {type === "PAYPAL" ? (
        <form
          className="flex flex-col space-y-4"
          onSubmit={handleSubmit(onWallet)}
        >
          <div className="flex justify-center items-center space-x-2">
            <GrPaypal size={30} />
            <h3 className="text-2xl font-bold uppercase">Edit PayPal</h3>
          </div>
          <div className="flex flex-col">
            <div
              className={`flex flex-col space-y-1 ${
                touchedFields.paypal || isSubmitted
                  ? !errors.paypal
                    ? "text-green-500"
                    : "text-red-500"
                  : ""
              } duration-300`}
            >
              <span className="text-sm font-semibold">PayPal</span>
              <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
                <FaPaypal size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="paypal"
                  {...register("paypal")}
                />
              </div>
              {(touchedFields.paypal || isSubmitted) && errors.paypal ? (
                <p className="text-xs font-semibold">{errors.paypal.message}</p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-col justify-center items-center">
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <FaSave size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Save</span>
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
};

export default Wallet;
