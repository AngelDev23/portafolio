import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateMobilePanelMenu,
  updateFloating,
  sendAlert,
} from "../../../store/actions";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { getPayments, deletePayment } from "../../../api/admin";
import { formatNumber, formatDate } from "../../../utils/utils";
import { HiMenuAlt1 } from "react-icons/hi";
import { AiFillFilter, AiFillDelete } from "react-icons/ai";
import { ImPaypal } from "react-icons/im";
import { CgSpinner } from "react-icons/cg";

const Payment = ({ details, dispatch, setPayments }) => {
  const { uuid, username, amount, method, status, createdAt } = details;
  const [formattedAmount] = useState(formatNumber(amount));
  const [formattedDate] = useState(formatDate(Date.parse(createdAt), true));
  const [isDeleting, setDeleting] = useState(false);

  const openPayment = () => {
    updateFloating(dispatch, "ADMIN_PAYMENT", {
      ...details,
      setPayments: setPayments,
    });
  };

  const handleDeletePayment = async (event) => {
    event.stopPropagation();
    setDeleting(true);
    const data = await deletePayment(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setPayments((payments) =>
        payments.filter((payment) => payment.uuid !== uuid)
      );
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
        setPayments((payments) =>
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
      className="flex flex-col tm:flex-row tm:justify-between items-center space-y-4 tm:space-x-4 tm:space-y-0 px-6 py-3 hover:bg-grey-300 rounded-md shadow-card-1 duration-300 cursor-pointer"
      onClick={openPayment}
    >
      <div className="flex items-center space-x-6">
        {method === "PAYPAL" ? (
          <ImPaypal
            className={`${
              status === "PENDING"
                ? "text-cyan-400"
                : status === "COMPLETE"
                ? "text-light-green-400-accent"
                : ""
            }`}
            size={30}
          />
        ) : null}
        <div className="flex flex-col items-start">
          <h3 className="text-sm font-bold line-clamp-1 break-all">
            {username}
          </h3>
          <h5 className="text-sm">{`$${formattedAmount}`} USD</h5>
          <span className="text-xs line-clamp-1 break-all">
            {formattedDate}
          </span>
          <span
            className={`text-xs font-bold uppercase mt-1 px-1.5 py-1 rounded-md shadow-md ${
              status === "PENDING"
                ? "bg-cyan-400"
                : status === "COMPLETE"
                ? "bg-light-green-400-accent"
                : ""
            }`}
          >
            {status}
          </span>
        </div>
      </div>
      <div className="flex items-center">
        <button
          className="button"
          onClick={handleDeletePayment}
          disabled={isDeleting}
        >
          {!isDeleting ? (
            <AiFillDelete size={20} />
          ) : (
            <CgSpinner className="animate-spin" size={20} />
          )}
          <span className="text-sm font-bold uppercase">Delete</span>
        </button>
      </div>
    </div>
  );
};

const PaymentLoading = () => {
  return (
    <div className="flex flex-col tm:flex-row tm:justify-between items-center space-y-4 tm:space-x-4 tm:space-y-0 px-6 py-3 rounded-md shadow-card-1">
      <div className="flex items-center space-x-6">
        <div className="w-[40px] h-[40px] shrink-0 bg-grey-300 rounded-md animate-pulse" />
        <div className="flex flex-col items-start">
          <div className="w-[115px] h-[20px] bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[95px] h-[20px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[75px] h-[16px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[80px] h-[24px] mt-1.5 bg-grey-300 rounded-md animate-pulse" />
        </div>
      </div>
      <div className="flex items-center">
        <div className="w-[116px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

const Payments = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [page, setPage] = useState(0);
  const [timeFilter, setTimeFilter] = useState("MOST_RECENT");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const update = state.app.update;
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [isHoveringFilterButton, setHoveringFilterButton] = useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    (async () => {
      const data = await getPayments(page + 1);
      const success = data.success;
      const error = data.error;
      if (success) {
        const payments = data.payments;
        if (payments.length !== 0) {
          setPage((page) => page + 1);
          setPayments(payments);
        } else {
          setPage(0);
        }
        setLoading(false);
      }
      if (error) {
        sendAlert(
          dispatch,
          "ERROR",
          "An unexpected error has occurred, please try again!",
          5
        );
      }
    })();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      window.addEventListener("scroll", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }
  }, [isLoading]);

  const handleScroll = () => {
    const scroll =
      (document.scrollTop / (document.scrollHeight - document.clientHeight)) *
      100;
    if (scroll <= -85 && page !== 0) {
      (async () => {
        const data = await getPayments(page + 1);
        const success = data.success;
        const error = data.error;
        if (success) {
          const payments = data.payments;
          if (payments.length !== 0) {
            setPage(page + 1);
            setPayments((currentPayments) => [...currentPayments, ...payments]);
          } else {
            setPage(0);
          }
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "An unexpected error has occurred, please try again!",
            5
          );
        }
      })();
    }
  };

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const updatePaymentsFilter = () => {
    updateFloating(dispatch, "FILTER", {
      type: "PAYMENTS",
      filters: { time: timeFilter, status: statusFilter },
    });
  };

  useEffect(() => {
    if (update && update.type === "PAYMENTS") {
      const filters = update.data.filters;
      setTimeFilter(filters.time);
      setStatusFilter(filters.status);
    }
  }, [update]);

  return (
    <div className="flex flex-col h-screen select-none">
      <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
        <div className="flex items-center space-x-2">
          {isMobileBreakpoint ? (
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={updateMobilePanelMenuOpen}
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
              >
                <HiMenuAlt1 size={24} />
              </button>
              <AnimatePresence>
                {isHoveringMobilePanelMenuButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Menu
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          ) : null}
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={updatePaymentsFilter}
              onMouseEnter={() => setHoveringFilterButton(true)}
              onMouseLeave={() => setHoveringFilterButton(false)}
            >
              <AiFillFilter size={24} />
            </button>
            <AnimatePresence>
              {isHoveringFilterButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Filter
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="flex flex-col h-full space-y-4 p-5 tm:p-10 overflow-y-auto">
        {!isLoading ? (
          payments
            .sort((firstEl, secondEl) => {
              if (timeFilter === "MOST_RECENT") {
                return (
                  Date.parse(secondEl.createdAt) - Date.parse(firstEl.createdAt)
                );
              }
              if (timeFilter === "MOST_OLDEST") {
                return (
                  Date.parse(firstEl.createdAt) - Date.parse(secondEl.createdAt)
                );
              }
            })
            .filter((payment) => {
              if (statusFilter === "PENDING") {
                return payment.status === "PENDING";
              }
              if (statusFilter === "COMPLETE") {
                return payment.status === "COMPLETE";
              }
              return true;
            })
            .map((payment) => (
              <Payment
                details={payment}
                dispatch={dispatch}
                setPayments={setPayments}
                key={payment.uuid}
              />
            ))
        ) : (
          <>
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
            <PaymentLoading />
          </>
        )}
      </div>
    </div>
  );
};

export default Payments;
