import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMobilePanelMenu } from "../../../store/actions";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { HiMenuAlt1 } from "react-icons/hi";
import { AiOutlineUserAdd } from "react-icons/ai";
import { BsCart3 } from "react-icons/bs";

const Plans = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const { plan } = state.profile.user;
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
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
      <div className="flex flex-col lmd:justify-center space-y-12 h-full p-5 tm:p-10 overflow-y-auto">
        <div className="flex flex-col items-center space-y-1">
          <h3 className="font-bold uppercase">Your current plan is</h3>
          <span className="text-sm font-bold uppercase px-3 py-1 bg-default rounded-md shadow-md">
            {plan}
          </span>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-10 lmd:gap-8 h-[3000px]">
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Basic</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>5GB of space</li>
                <li>Tier I support priority</li>
                <li>Antivirus protection</li>
                <li className="line-through">Files with password</li>
                <li className="line-through">Files with custom icons</li>
                <li className="line-through">Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg uppercase">Free</span>
                <span className="text-xs -mt-1">Forever</span>
              </div>
              <span className="button">
                <AiOutlineUserAdd size={20} />
                <span className="text-sm font-bold uppercase">
                  You have this plan
                </span>
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Pro</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>500GB of space</li>
                <li>Tier II support priority</li>
                <li>Antivirus protection</li>
                <li>Files with password</li>
                <li>Files with custom icons</li>
                <li>Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg">$5 USD</span>
                <span className="text-xs -mt-1">Billed Monthly</span>
              </div>
              <Link
                className="button"
                href="https://www.buymeacoffee.com/altfastdonate"
                target="_blank"
              >
                <BsCart3 size={20} />
                <span className="text-sm font-bold uppercase">Buy</span>
              </Link>
            </div>
          </div>
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Enterprise</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>1TB of space</li>
                <li>Tier III support priority</li>
                <li>Antivirus protection</li>
                <li>Files with password</li>
                <li>Files with custom icons</li>
                <li>Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg">$150 USD</span>
                <span className="text-xs -mt-1">Billed Monthly</span>
              </div>
              <Link
                className="button"
                href="https://www.buymeacoffee.com/altfastdonate"
                target="_blank"
              >
                <BsCart3 size={20} />
                <span className="text-sm font-bold uppercase">Buy</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Plans;
