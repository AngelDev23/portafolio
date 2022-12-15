import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { formatDate, formatNumber } from "../../utils/utils";
import { IoCopyOutline } from "react-icons/io5";

const Payment = ({ className, style }) => {
  const state = useSelector((state) => state);
  const [data, setData] = useState({});
  const { uuid, status, method } = data;
  const [formattedAmount, setFormattedAmount] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const [isCopied, setCopied] = useState(false);
  const [isHoveringCopyButton, setHoveringCopyButton] = useState(false);

  useEffect(() => {
    const data = state.app.floating.data;
    setData(data);
    setFormattedAmount(formatNumber(data.amount));
    setFormattedDate(formatDate(Date.parse(data.createdAt), true));
  }, []);

  return (
    <div
      className={`flex flex-col space-y-4 w-[250px] xmsmx:w-[270px] xsms:w-[290px] xm:w-[310px] msx:w-[340px] xmstx:w-[390px] txms:w-[430px] mstd:w-[500px] p-6 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <div className="flex justify-center items-center space-x-2">
        <h3 className="text-xl font-bold line-clamp-1 break-all select-all">
          {uuid}
        </h3>
        <div className="flex flex-col items-center relative">
          <CopyToClipboard text={uuid} onCopy={() => setCopied(true)}>
            <button
              className="p-2 hover:bg-grey-300 rounded-full duration-300"
              onMouseEnter={() => setHoveringCopyButton(true)}
              onMouseLeave={() => {
                setHoveringCopyButton(false);
                setCopied(false);
              }}
            >
              <IoCopyOutline size={24} />
            </button>
          </CopyToClipboard>
          <AnimatePresence>
            {isHoveringCopyButton ? (
              <motion.span
                className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 43, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ type: "easeInOut" }}
              >
                {!isCopied ? "Copy" : "Copied"}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col items-start space-y-1">
          <h6 className="text-sm font-bold">Status</h6>
          <span
            className={`text-xs font-bold uppercase mt-1 px-1.5 py-1 rounded-md shadow-md ${
              status === "PENDING"
                ? "bg-cyan-400"
                : status === "COMPLETE"
                ? "bg-light-green-400-accent"
                : ""
            }`}
          >
            {status
              ? status
                  .replace("PENDING", "Pending")
                  .replace("COMPLETE", "Complete")
              : null}
          </span>
        </div>
        <div className="flex flex-col space-y-1">
          <h6 className="text-sm font-bold">Amount</h6>
          <span className="text-sm">{`$${formattedAmount}`} USD</span>
        </div>
        <div className="flex flex-col space-y-1">
          <h6 className="text-sm font-bold">Method</h6>
          <span className="text-sm">
            {method ? method.replace("PAYPAL", "PayPal") : null}
          </span>
        </div>
        <div className="flex flex-col space-y-1">
          <h6 className="text-sm font-bold">Date</h6>
          <span className="text-sm">{formattedDate}</span>
        </div>
      </div>
    </div>
  );
};

export default Payment;
