import { combineReducers } from "redux";
import * as types from "./types";
import { v4 as uuid } from "uuid";

const initialAppState = {
  loading: true,
  alert: undefined,
  imageView: {
    active: false,
    image: undefined,
  },
  sendImage: {
    active: false,
    details: undefined,
  },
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
    case types.UPDATE_IMAGE_VIEW:
      return {
        ...appState,
        imageView: {
          active: !appState.imageView.active,
          image: payload.image,
        },
      };
    case types.UPDATE_SEND_IMAGE:
      return {
        ...appState,
        sendImage: {
          active: !appState.sendImage.active,
          details: payload.details,
        },
      };
    default:
      return appState;
  }
};

const initialProfileState = {
  logged: false,
  temp: false,
  changingPassword: false,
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
    case types.UPDATE_LOGGED:
      return {
        ...profileState,
        logged: !profileState.logged,
        temp: payload.temp ? true : false,
      };
    case types.UPDATE_TEMP:
      return {
        ...profileState,
        temp: !profileState.temp,
      };
    case types.UPDATE_VERIFICATING:
      return {
        ...profileState,
        verificating: {
          ...profileState.verificating,
          active: payload.active ? true : false,
          mode: payload?.mode,
          email: payload?.email,
          code: payload?.code,
        },
      };
    case types.UPDATE_CHANGING_PASSWORD:
      return {
        ...profileState,
        changingPassword: !profileState.changingPassword,
        verificating: {
          ...profileState.verificating,
          email: payload?.email,
          code: payload?.code,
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
