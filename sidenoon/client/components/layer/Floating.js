import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateSearching,
  updateSearch,
  updateEditing,
  updateRegistering,
  updateLogging,
  updateVerificating,
  updateRecoveringPassword,
  updateChangingPassword,
} from "../../store/actions";
import Search from "./Search";
import Register from "../auth/Register";
import Login from "../auth/Login";
import Verification from "../auth/Verification";
import RecoverPassword from "../auth/RecoverPassword";
import ChangePassword from "../auth/ChangePassword";
import AvatarUser from "../edit/user/AvatarUser";
import UsernameUser from "../edit/user/UsernameUser";
import EmailUser from "../edit/user/EmailUser";
import PhoneUser from "../edit/user/PhoneUser";
import PasswordUser from "../edit/user/PasswordUser";
import AvatarAdmin from "../edit/admin/AvatarAdmin";
import UsernameAdmin from "../edit/admin/UsernameAdmin";
import EmailAdmin from "../edit/admin/EmailAdmin";
import PhoneAdmin from "../edit/admin/PhoneAdmin";
import PasswordAdmin from "../edit/admin/PasswordAdmin";
import RolesAdmin from "../edit/admin/RolesAdmin";
import { Transition } from "react-transition-group";

const Floating = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const isSearching = state.app.searching;
  const isEditing = state.app.editing.enabled;
  const isRegistering = state.profile.registering;
  const isLogging = state.profile.logging;
  const isVerificating = state.profile.verificating;
  const isRecoveringPassword = state.profile.recoveringPassword;
  const isChangingPassword = state.profile.changingPassword;
  const isFloating =
    isSearching ||
    isRegistering ||
    isLogging ||
    isVerificating ||
    isRecoveringPassword ||
    isChangingPassword ||
    isEditing;
  const editingType = state.app.editing.type;
  const editingMode = state.app.editing.mode;
  const verificatingMode = state.profile.verificatingMode;
  const verificatingEmail = state.profile.verificatingEmail;
  const verificatingCode = state.profile.verificatingCode;
  const [isWritting, setWritting] = useState(false);
  const [lastWritting, setLastWritting] = useState(0);

  const closeAuth = (event) => {
    if (
      event.target === event.currentTarget &&
      !isWritting &&
      new Date() - lastWritting >= 300
    ) {
      if (isSearching) {
        updateSearch(dispatch);
        updateSearching(dispatch);
      }
      if (isEditing) {
        updateEditing(dispatch);
      }
      if (isRegistering) {
        updateRegistering(dispatch);
      }
      if (isLogging) {
        updateLogging(dispatch);
      }
      if (isVerificating) {
        updateVerificating(dispatch);
      }
      if (isRecoveringPassword) {
        updateRecoveringPassword(dispatch);
      }
      if (isChangingPassword) {
        updateChangingPassword(dispatch);
      }
    }
  };

  return (
    <Transition
      in={isFloating}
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
        <div
          className={`flex flex-col justify-center items-center fixed inset-0 z-40 bg-grey-700 ${
            state === "entered" ? "bg-opacity-40" : "bg-opacity-0"
          } duration-300`}
          onClick={closeAuth}
          onFocus={(event) => {
            const type = event.target.type;
            if (type !== "button" && type !== "submit") {
              setWritting(true);
            }
          }}
          onBlur={(event) => {
            const type = event.target.type;
            if (type !== "button" && type !== "submit") {
              setWritting(false);
              setLastWritting(new Date());
            }
          }}
        >
          <Transition
            in={isSearching}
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
              <Search
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isRegistering}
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
              <Register
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isLogging}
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
              <Login
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isVerificating}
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
              <Verification
                mode={verificatingMode}
                email={verificatingEmail}
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isRecoveringPassword}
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
              <RecoverPassword
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isChangingPassword}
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
              <ChangePassword
                email={verificatingEmail}
                code={verificatingCode}
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "AVATAR" && editingMode === "USER"}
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
              <AvatarUser
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={
              isEditing && editingType === "USERNAME" && editingMode === "USER"
            }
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
              <UsernameUser
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "EMAIL" && editingMode === "USER"}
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
              <EmailUser
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "PHONE" && editingMode === "USER"}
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
              <PhoneUser
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={
              isEditing && editingType === "PASSWORD" && editingMode === "USER"
            }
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
              <PasswordUser
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={
              isEditing && editingType === "AVATAR" && editingMode === "ADMIN"
            }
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
              <AvatarAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={
              isEditing && editingType === "USERNAME" && editingMode === "ADMIN"
            }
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
              <UsernameAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "EMAIL" && editingMode === "ADMIN"}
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
              <EmailAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "PHONE" && editingMode === "ADMIN"}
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
              <PhoneAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={
              isEditing && editingType === "PASSWORD" && editingMode === "ADMIN"
            }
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
              <PasswordAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isEditing && editingType === "ROLES" && editingMode === "ADMIN"}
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
              <RolesAdmin
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
        </div>
      )}
    </Transition>
  );
};

export default Floating;
