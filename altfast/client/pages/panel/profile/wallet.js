import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMobilePanelMenu, updateFloating } from "../../../store/actions";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { formatNumber } from "../../../utils/utils";
import { HiMenuAlt1 } from "react-icons/hi";
import { FaCoins, FaWallet } from "react-icons/fa";
import { ImPaypal } from "react-icons/im";

const Wallet = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const { balance } = state.profile.user;
  const [formattedBalance] = useState(formatNumber(balance));
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const openWithdraw = () => {
    updateFloating(dispatch, "WITHDRAW");
  };

  const openPayPalEdit = () => {
    updateFloating(dispatch, "WALLET", { type: "PAYPAL" });
  };

  return (
    <div className="flex flex-col h-screen select-none">
      {isMobileBreakpoint ? (
        <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
          <div className="flex items-center space-x-2">
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
                onClick={updateMobilePanelMenuOpen}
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
          </div>
        </div>
      ) : null}
      <div className="flex flex-col space-y-8 h-full p-5 tm:p-10 overflow-y-auto">
        <div className="flex flex-col items-center space-y-2 p-6 bg-gradient-to-r from-default to-default-100 rounded-md shadow-md">
          <div className="flex flex-col items-center">
            <h3 className="text-xl font-bold uppercase">Balance</h3>
            <div className="flex items-center space-x-2">
              <FaCoins size={20} />
              <span className="text-lg line-clamp-1 break-all">
                ${formattedBalance} USD
              </span>
            </div>
          </div>
          <button
            className="button hover:bg-default-300 shadow-card-1"
            onClick={openWithdraw}
          >
            <FaWallet size={20} />
            <span className="text-sm font-bold uppercase">Withdraw</span>
          </button>
        </div>
        <div className="grid grid-cols-1 smtxd:grid-cols-2 lgxmd:grid-cols-1 lmd:grid-cols-2 xl:grid-cols-3 gap-4">
          <button
            className="flex flex-col items-center space-y-5 py-10 hover:bg-grey-300 text-blue-500 rounded-md shadow-card-1 duration-300"
            onClick={openPayPalEdit}
          >
            <ImPaypal size={95} />
            <h3 className="font-bold uppercase">Configure PayPal</h3>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
