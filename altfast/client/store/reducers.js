import { combineReducers } from "redux";
import * as types from "./types";
import { v4 as uuid } from "uuid";

const initialAppState = {
  loading: true,
  alert: undefined,
  isMobilePanelMenu: false,
  floating: {
    active: false,
    type: undefined,
    data: undefined,
  },
  update: undefined,
};

const appReducer = (appState = initialAppState, { type, payload }) => {
  switch (type) {
    case types.UPDATE_LOADING:
      return {
        ...appState,
        loading: !appState.loading,
      };
    case types.SEND_ALERT:
      return {
        ...appState,
        alert: {
          uuid: uuid(),
          type: payload.type,
          message: payload.message,
          duration: payload.duration,
        },
      };
    case types.REMOVE_ALERT:
      return {
        ...appState,
        alert: undefined,
      };
    case types.UPDATE_MOBILE_PANEL_MENU:
      return {
        ...appState,
        isMobilePanelMenu: !appState.isMobilePanelMenu,
      };
    case types.UPDATE_FLOATING:
      return {
        ...appState,
        floating: {
          active: !appState.floating.active,
          type: payload.type,
          data: payload.data,
        },
      };
    case types.SEND_UPDATE:
      return {
        ...appState,
        update: payload.payload,
      };
    default:
      return appState;
  }
};

const initialProfileState = {
  user: undefined,
  logged: false,
  changingPassword: {
    active: false,
    email: undefined,
    code: undefined,
    updateMode: undefined,
  },
  verificating: {
    active: false,
    mode: undefined,
    email: undefined,
    code: undefined,
  },
};

const profileReducer = (
  profileState = initialProfileState,
  { type, payload }
) => {
  switch (type) {
    case types.UPDATE_USER:
      return {
        ...profileState,
        user: {
          ...profileState.user,
          ...payload.details,
        },
      };
    case types.UPDATE_LOGGED:
      return {
        ...profileState,
        user: payload.user,
        logged: !profileState.logged,
      };
    case types.UPDATE_VERIFICATING:
      return {
        ...profileState,
        verificating: {
          ...profileState.verificating,
          active: !profileState.verificating.active,
          mode: payload?.mode,
          email: payload?.email,
          code: payload?.code,
        },
      };
    case types.UPDATE_CHANGING_PASSWORD:
      return {
        ...profileState,
        changingPassword: {
          active: !profileState.changingPassword.active,
          email: payload?.email,
          code: payload?.code,
          updateMode: payload?.updateMode,
        },
      };
    default:
      return profileState;
  }
};

const reducers = {
  app: appReducer,
  profile: profileReducer,
};

export default combineReducers(reducers);
