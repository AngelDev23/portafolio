import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateFloating } from "../../store/actions";
import { Transition } from "react-transition-group";
import DownloadReport from "./DownloadReport";
import Filter from "./Filter";
import CreateFolder from "./CreateFolder";
import Upload from "./Upload";
import UserEditAvatar from "./UserEdit/Avatar";
import UserEditUsername from "./UserEdit/Username";
import UserEditEmail from "./UserEdit/Email";
import UserEditPassword from "./UserEdit/Password";
import Withdraw from "./Withdraw";
import Payment from "./Payment";
import Wallet from "./Wallet";
import User from "./User";
import Report from "./Report";
import AdminPayment from "./AdminPayment";
import Information from "./Information";
import Search from "./Search";

const Floating = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const isFloating = state.app.floating.active;
  const [floatingType, setFloatingType] = useState();
  const [isClosing, setClosing] = useState(false);
  const [lastWriting, setLastWriting] = useState(0);

  useEffect(() => {
    if (isFloating) {
      setFloatingType(state.app.floating.type);
    }
  }, [isFloating]);

  const closeFloating = (event) => {
    if (
      !event ||
      (event.target === event.currentTarget &&
        !isClosing &&
        Date.now() - lastWriting >= 300)
    ) {
      setClosing(true);
      updateFloating(dispatch);
    }
  };

  return (
    <Transition
      in={isFloating}
      timeout={{
        appear: 0,
        enter: 50,
        exit: 300,
      }}
      mountOnEnter
      unmountOnExit
      onExited={() => {
        setClosing(false);
        setFloatingType(state.app.floating.type);
      }}
    >
      {(state) => (
        <div
          className={`flex flex-col justify-center items-center absolute inset-0 z-40 bg-black ${
            state === "entered" ? "bg-opacity-50" : "bg-opacity-0"
          } duration-300`}
          onClick={closeFloating}
          onBlur={(event) => {
            if (event.target.tagName === "INPUT") {
              setLastWriting(Date.now());
            }
          }}
        >
          {floatingType === "DOWNLOAD_REPORT" ? (
            <DownloadReport
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "FILTER" ? (
            <Filter
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "CREATE_FOLDER" ? (
            <CreateFolder
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "UPLOAD" ? (
            <Upload
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "USER_EDIT:AVATAR" ? (
            <UserEditAvatar
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "USER_EDIT:USERNAME" ? (
            <UserEditUsername
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "USER_EDIT:EMAIL" ? (
            <UserEditEmail
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "USER_EDIT:PASSWORD" ? (
            <UserEditPassword
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "WITHDRAW" ? (
            <Withdraw
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "PAYMENT" ? (
            <Payment
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
            />
          ) : null}
          {floatingType === "WALLET" ? (
            <Wallet
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "USER" ? (
            <User
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
            />
          ) : null}
          {floatingType === "REPORT" ? (
            <Report
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
            />
          ) : null}
          {floatingType === "ADMIN_PAYMENT" ? (
            <AdminPayment
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
          {floatingType === "INFORMATION" ? (
            <Information
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
            />
          ) : null}
          {floatingType === "SEARCH" ? (
            <Search
              className="duration-300"
              style={
                state === "entering"
                  ? { transform: "scale(0.1)", opacity: 0 }
                  : state === "entered"
                  ? { transform: "scale(1)", opacity: 1 }
                  : { transform: "scale(0.1)", opacity: 0 }
              }
              closeFloating={closeFloating}
            />
          ) : null}
        </div>
      )}
    </Transition>
  );
};

export default Floating;
