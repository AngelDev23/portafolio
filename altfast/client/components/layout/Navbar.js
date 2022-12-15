import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import useBreakpoint from "../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import { FiHome, FiMonitor } from "react-icons/fi";
import { RiUDiskLine } from "react-icons/ri";
import { FaRegMoneyBillAlt } from "react-icons/fa";
import {
  AiOutlineQuestionCircle,
  AiOutlineTeam,
  AiOutlineUserAdd,
  AiOutlineUser,
} from "react-icons/ai";
import { HiMenuAlt4 } from "react-icons/hi";

const Navbar = () => {
  const state = useSelector((state) => state);
  const router = useRouter();
  const isLogged = state.profile.logged;
  const path = router.pathname;
  const [isMobileMenu, setMobileMenu] = useState(false);
  const [mobileMenuSize, setMobileMenuSize] = useState(0);
  const mobileMenuRef = useRef();
  const isMobileBreakpoint = useBreakpoint(520, true);

  const updateMobileMenu = () => {
    setMobileMenu((isMobileMenu) => !isMobileMenu);
  };

  useEffect(() => {
    if (isMobileMenu) {
      setMobileMenuSize(() => {
        let mobileMenuSize = 32;
        for (const children of mobileMenuRef.current.children) {
          mobileMenuSize += children.offsetHeight;
        }
        return mobileMenuSize;
      });
    }
  }, [isMobileMenu]);

  useEffect(() => {
    if (!isMobileBreakpoint) {
      setMobileMenu(false);
    }
  }, [isMobileBreakpoint]);

  return (
    <nav className="flex flex-col fixed z-40 w-full px-6 py-4 bg-white bg-opacity-70 shadow-xl">
      <div className="flex justify-between items-center space-x-2">
        <ul className="flex items-center space-x-2">
          {!isMobileBreakpoint ? (
            <>
              <li>
                <button
                  className="button"
                  onClick={() => {
                    if (path === "/") {
                      window.scroll({ top: 0, left: 0, behavior: "smooth" });
                    } else {
                      router.push("/");
                    }
                  }}
                >
                  <FiHome size={20} />
                  <span className="hidden stmd:block text-sm font-bold uppercase">
                    Home
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="button"
                  onClick={async () => {
                    if (path !== "/") {
                      await router.push("/");
                    }
                    const plansElement = document.getElementById("plans");
                    const position = plansElement.getBoundingClientRect();
                    const documentOffset =
                      (window.pageYOffset ||
                        document.documentElement.scrollTop) -
                      (document.documentElement.clientTop || 0);
                    const y = position.top + documentOffset - 100;
                    window.scroll({ top: y, left: 0, behavior: "smooth" });
                  }}
                >
                  <RiUDiskLine size={20} />
                  <span className="hidden stmd:block text-sm font-bold uppercase">
                    Plans
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="button"
                  onClick={async () => {
                    if (path !== "/") {
                      await router.push("/");
                    }
                    const earnElement = document.getElementById("earn");
                    const position = earnElement.getBoundingClientRect();
                    const documentOffset =
                      (window.pageYOffset ||
                        document.documentElement.scrollTop) -
                      (document.documentElement.clientTop || 0);
                    const y = position.top + documentOffset - 100;
                    window.scroll({ top: y, left: 0, behavior: "smooth" });
                  }}
                >
                  <FaRegMoneyBillAlt size={20} />
                  <span className="hidden stmd:block text-sm font-bold uppercase">
                    Earn
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="button"
                  onClick={async () => {
                    if (path !== "/") {
                      await router.push("/");
                    }
                    const faqElement = document.getElementById("faq");
                    const position = faqElement.getBoundingClientRect();
                    const documentOffset =
                      (window.pageYOffset ||
                        document.documentElement.scrollTop) -
                      (document.documentElement.clientTop || 0);
                    const y = position.top + documentOffset - 100;
                    window.scroll({ top: y, left: 0, behavior: "smooth" });
                  }}
                >
                  <AiOutlineQuestionCircle size={20} />
                  <span className="hidden stmd:block text-sm font-bold uppercase">
                    FAQ
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="button"
                  onClick={async () => {
                    if (path !== "/") {
                      await router.push("/");
                    }
                    const aboutUsElement = document.getElementById("aboutUs");
                    const position = aboutUsElement.getBoundingClientRect();
                    const documentOffset =
                      (window.pageYOffset ||
                        document.documentElement.scrollTop) -
                      (document.documentElement.clientTop || 0);
                    const y = position.top + documentOffset - 100;
                    window.scroll({ top: y, left: 0, behavior: "smooth" });
                  }}
                >
                  <AiOutlineTeam size={20} />
                  <span className="hidden stmd:block text-sm font-bold uppercase">
                    About Us
                  </span>
                </button>
              </li>
            </>
          ) : (
            <li>
              <button className="button" onClick={updateMobileMenu}>
                <HiMenuAlt4
                  className={`${isMobileMenu ? "rotate-180" : ""} duration-300`}
                  size={20}
                />
              </button>
            </li>
          )}
        </ul>
        <ul className="flex items-center space-x-2">
          {!isLogged ? (
            <>
              <li>
                <Link className="button" href="/register">
                  <AiOutlineUserAdd size={20} />
                  <span className="hidden lmd:block text-sm font-bold uppercase">
                    Register
                  </span>
                </Link>
              </li>
              <li>
                <Link className="button" href="/login">
                  <AiOutlineUser size={20} />
                  <span className="hidden lmd:block text-sm font-bold uppercase">
                    Login
                  </span>
                </Link>
              </li>
            </>
          ) : (
            <li>
              <Link className="button" href="/panel">
                <FiMonitor size={20} />
                <span className="hidden lmd:block text-sm font-bold uppercase">
                  Panel
                </span>
              </Link>
            </li>
          )}
        </ul>
      </div>
      <AnimatePresence>
        {isMobileMenu && isMobileBreakpoint ? (
          <motion.ul
            className="flex flex-col space-y-2 overflow-hidden"
            initial={{ height: 0 }}
            animate={{ height: mobileMenuSize, marginTop: 12 }}
            exit={{ height: 0, marginTop: 0, opacity: 0 }}
            transition={{ type: "easeInOut" }}
            ref={mobileMenuRef}
          >
            <li>
              <button
                className="button w-full"
                onClick={() => {
                  if (path === "/") {
                    window.scroll({ top: 0, left: 0, behavior: "smooth" });
                  } else {
                    router.push("/");
                  }
                }}
              >
                <FiHome size={20} />
                <span className="text-sm font-bold uppercase">Home</span>
              </button>
            </li>
            <li>
              <button
                className="button w-full"
                onClick={async () => {
                  if (path !== "/") {
                    await router.push("/");
                  }
                  const plansElement = document.getElementById("plans");
                  const position = plansElement.getBoundingClientRect();
                  const documentOffset =
                    (window.pageYOffset || document.documentElement.scrollTop) -
                    (document.documentElement.clientTop || 0);
                  const y = position.top + documentOffset - 100;
                  window.scroll({ top: y, left: 0, behavior: "smooth" });
                }}
              >
                <RiUDiskLine size={20} />
                <span className="text-sm font-bold uppercase">Plans</span>
              </button>
            </li>
            <li>
              <button
                className="button w-full"
                onClick={async () => {
                  if (path !== "/") {
                    await router.push("/");
                  }
                  const earnElement = document.getElementById("earn");
                  const position = earnElement.getBoundingClientRect();
                  const documentOffset =
                    (window.pageYOffset || document.documentElement.scrollTop) -
                    (document.documentElement.clientTop || 0);
                  const y = position.top + documentOffset - 100;
                  window.scroll({ top: y, left: 0, behavior: "smooth" });
                }}
              >
                <FaRegMoneyBillAlt size={20} />
                <span className="text-sm font-bold uppercase">Earn</span>
              </button>
            </li>
            <li>
              <button
                className="button w-full"
                onClick={async () => {
                  if (path !== "/") {
                    await router.push("/");
                  }
                  const faqElement = document.getElementById("faq");
                  const position = faqElement.getBoundingClientRect();
                  const documentOffset =
                    (window.pageYOffset || document.documentElement.scrollTop) -
                    (document.documentElement.clientTop || 0);
                  const y = position.top + documentOffset - 100;
                  window.scroll({ top: y, left: 0, behavior: "smooth" });
                }}
              >
                <AiOutlineQuestionCircle size={20} />
                <span className="text-sm font-bold uppercase">FAQ</span>
              </button>
            </li>
            <li>
              <button
                className="button w-full"
                onClick={async () => {
                  if (path !== "/") {
                    await router.push("/");
                  }
                  const aboutUsElement = document.getElementById("aboutUs");
                  const position = aboutUsElement.getBoundingClientRect();
                  const documentOffset =
                    (window.pageYOffset || document.documentElement.scrollTop) -
                    (document.documentElement.clientTop || 0);
                  const y = position.top + documentOffset - 100;
                  window.scroll({ top: y, left: 0, behavior: "smooth" });
                }}
              >
                <AiOutlineTeam size={20} />
                <span className="text-sm font-bold uppercase">About Us</span>
              </button>
            </li>
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
