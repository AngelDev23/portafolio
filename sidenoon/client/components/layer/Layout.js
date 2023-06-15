import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "./Navbar";
import AdminMenu from "../layer/AdminMenu";
import { checkStaff, checkAdmin } from "../../api/auth";
import { Transition } from "react-transition-group";

const Layout = ({ children }) => {
  const state = useSelector((state) => state);
  const isLoading = state.app.loading;
  const isLogged = state.profile.logged;
  const [isStaff, setStaff] = useState(false);
  const [isAdmin, setAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const isStaff = await checkStaff(authToken);
      const isAdmin = await checkAdmin(authToken);
      setStaff(isStaff);
      setAdmin(isAdmin);
    })();
  }, [isLogged]);

  return (
    <div className="flex flex-col min-h-screen mx-2 xms:mx-6">
      <Navbar />
      <div className="flex flex-col flex-1 bg-white rounded-md shadow-card my-2 xms:my-6">
        {!isLoading ? children : null}
      </div>
      <Transition
        in={isStaff || isAdmin}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
        appear
        mountOnEnter
        unmountOnExit
      >
        {(state) => (
          <AdminMenu
            className={`${
              state === "entered" ? "opacity-100" : "opacity-0"
            } duration-150`}
            isAdmin={isAdmin}
          />
        )}
      </Transition>
    </div>
  );
};

export default Layout;
