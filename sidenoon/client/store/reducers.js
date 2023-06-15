import { combineReducers } from "redux";
import * as types from "./types";
import { v4 as uuid } from "uuid";

const initialAppState = {
  loading: true,
  error: false,
  writting: false,
  searching: false,
  search: {
    mode: undefined,
    search: undefined,
    setSubmitting: undefined,
  },
  editing: {
    enabled: false,
    type: undefined,
    mode: undefined,
  },
};

const appReducer = (appState = initialAppState, { type, payload }) => {
  switch (type) {
    case types.UPDATE_LOADING:
      return {
        ...appState,
        loading: !appState.loading,
      };
    case types.UPDATE_APP_ERROR:
      return {
        ...appState,
        error: !appState.error,
      };
    case types.UPDATE_WRITTING:
      return {
        ...appState,
        writting: !appState.writting,
      };
    case types.UPDATE_SEARCHING:
      return {
        ...appState,
        searching: !appState.searching,
      };
    case types.UPDATE_SEARCH:
      return {
        ...appState,
        search: {
          mode: payload?.mode,
          search: payload?.search,
          setSubmitting: payload?.setSubmitting,
        },
      };
    case types.UPDATE_EDITING:
      return {
        ...appState,
        editing: {
          enabled: !appState.editing.enabled,
          type: payload?.type,
          mode: payload?.mode,
          ...(payload.uuid && { uuid: payload.uuid }),
          ...(payload.email && { email: payload.email }),
        },
      };
    default:
      return appState;
  }
};

const initialProfileState = {
  logged: false,
  uuid: undefined,
  registering: false,
  logging: false,
  verificating: false,
  recoveringPassword: false,
  changingPassword: false,
  verificatingMode: undefined,
  verificatingEmail: undefined,
  verificatingCode: undefined,
  avatarImageCache: uuid(),
};

const profileReducer = (
  profileState = initialProfileState,
  { type, payload }
) => {
  switch (type) {
    case types.UPDATE_LOGGED:
      return {
        ...profileState,
        logged: !profileState.logged,
        uuid: payload?.uuid,
      };
    case types.UPDATE_REGISTERING:
      return {
        ...profileState,
        registering: !profileState.registering,
      };
    case types.UPDATE_LOGGING:
      return {
        ...profileState,
        logging: !profileState.logging,
      };
    case types.UPDATE_VERIFICATING:
      return {
        ...profileState,
        verificating: !profileState.verificating,
        verificatingMode: payload?.mode,
        verificatingEmail: payload?.email,
      };
    case types.UPDATE_RECOVERING_PASSWORD:
      return {
        ...profileState,
        recoveringPassword: !profileState.recoveringPassword,
      };
    case types.UPDATE_CHANGING_PASSWORD:
      return {
        ...profileState,
        changingPassword: !profileState.changingPassword,
        verificatingEmail: payload?.email,
        verificatingCode: payload?.code,
      };
    case types.UPDATE_CHANGING_PASSWORD:
      return {
        ...profileState,
        changingPassword: !profileState.changingPassword,
        verificatingEmail: payload?.email,
        verificatingCode: payload?.code,
      };
    case types.RESET_AVATAR_IMAGE_CACHE:
      return {
        ...profileState,
        avatarImageCache: uuid(),
      };
    default:
      return profileState;
  }
};

const initialAlertsState = {
  alert: undefined,
};

const alertsReducer = (alertsState = initialAlertsState, { type, payload }) => {
  switch (type) {
    case types.SEND_ALERT:
      return {
        alert: {
          uuid: uuid(),
          type: payload.type,
          message: payload.message,
          time: payload.time,
        },
      };
    case types.DELETE_ALERT:
      return {
        alert: undefined,
      };
    default:
      return alertsState;
  }
};

const reducers = {
  app: appReducer,
  profile: profileReducer,
  alerts: alertsReducer,
};

export default combineReducers(reducers);
