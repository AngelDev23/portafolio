import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendAlert } from "../../store/actions";
import { completePayment, deletePayment } from "../../api/admin";
import { formatNumber, formatDate } from "../../utils/utils";
import { ImPaypal } from "react-icons/im";
import { BsCreditCard2FrontFill } from "react-icons/bs";
import { AiFillDelete } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const AdminPayment = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const [floatingData, setFloatingData] = useState({});
  const { uuid, username, method, status } = floatingData;
  const [formattedAmount, setFormattedAmount] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const [isCompleting, setCompleting] = useState(false);
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    const data = state.app.floating.data;
    setFloatingData(data);
    setFormattedAmount(formatNumber(data.amount));
    setFormattedDate(formatDate(Date.parse(data.createdAt), true));
  }, []);

  const handleCompletePayment = async (event) => {
    event.stopPropagation();
    setCompleting(true);
    const data = await completePayment(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      floatingData.setPayments((payments) =>
        payments.map((payment) => {
          if (payment.uuid === uuid) {
            payment.status === "COMPLETE";
          }
          return payment;
        })
      );
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Payment has been successfully completed!",
        3
      );
    }
    if (error) {
      setCompleting(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleDeletePayment = async (event) => {
    event.stopPropagation();
    setDeleting(true);
    const data = await deletePayment(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      floatingData.setPayments((payments) =>
        payments.filter((payment) => payment.uuid !== uuid)
      );
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Payment has been successfully deleted!",
        3
      );
    }
    if (error) {
      setDeleting(false);
      const errorMessage = data.message;
      if (errorMessage === "Payment not found") {
        floatingData.setPayments((payments) =>
          payments.filter((payment) => payment.uuid !== uuid)
        );
        sendAlert(
          dispatch,
          "SUCCESS",
          "Payment has been successfully deleted!",
          3
        );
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
    <div
      className={`flex flex-col items-center space-y-6 m-2 px-10 ms:px-14 tm:px-24 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <div className="flex flex-col items-center space-y-3">
        {method === "PAYPAL" ? (
          <ImPaypal className="text-blue-500" size={50} />
        ) : null}
        <div className="flex flex-col items-center">
          <h3 className="font-bold line-clamp-1 break-all">{username}</h3>
          <h5>{`$${formattedAmount}`} USD</h5>
          <span
            className={`text-xs font-bold uppercase mt-1 px-1.5 py-1 ${
              status === "PENDING"
                ? "bg-cyan-400"
                : status === "COMPLETE"
                ? "bg-light-green-400-accent"
                : ""
            } rounded-md shadow-md`}
          >
            {status
              ? status
                  .replace("PENDING", "Pending")
                  .replace("COMPLETE", "Complete")
              : null}
          </span>
          <span className="text-xs font-semibold mt-2">{formattedDate}</span>
        </div>
      </div>
      <div className="flex flex-col items-center space-y-2">
        {status === "PENDING" ? (
          <button
            className="button"
            onClick={handleCompletePayment}
            disabled={isCompleting || isDeleting}
          >
            {!isCompleting ? (
              <BsCreditCard2FrontFill size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">
              Complete payment
            </span>
          </button>
        ) : null}
        <button
          className="button"
          onClick={handleDeletePayment}
          disabled={isDeleting || isCompleting}
        >
          {!isDeleting ? (
            <AiFillDelete size={20} />
          ) : (
            <CgSpinner className="animate-spin" size={20} />
          )}
          <span className="text-sm font-bold uppercase">Delete payment</span>
        </button>
      </div>
    </div>
  );
};

export default AdminPayment;
