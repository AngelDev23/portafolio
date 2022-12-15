import * as types from "./types";

export const updateLoading = (dispatch) => {
  dispatch({
    type: types.UPDATE_LOADING,
  });
};

export const updateLogged = (dispatch, user) => {
  dispatch({
    type: types.UPDATE_LOGGED,
    payload: {
      user: user,
    },
  });
};

export const updateVerificating = (dispatch, mode, email, code) => {
  dispatch({
    type: types.UPDATE_VERIFICATING,
    payload: {
      mode: mode,
      email: email,
      code: code,
    },
  });
};

export const updateChangingPassword = (dispatch, email, code, updateMode) => {
  dispatch({
    type: types.UPDATE_CHANGING_PASSWORD,
    payload: {
      email: email,
      code: code,
      updateMode: updateMode,
    },
  });
};

export const updateUser = (dispatch, details) => {
  dispatch({
    type: types.UPDATE_USER,
    payload: {
      details: details,
    },
  });
};

export const updateMobilePanelMenu = (dispatch) => {
  dispatch({
    type: types.UPDATE_MOBILE_PANEL_MENU,
  });
};

export const updateFloating = (dispatch, type, data) => {
  dispatch({
    type: types.UPDATE_FLOATING,
    payload: {
      type: type,
      data: data,
    },
  });
};

export const sendAlert = (dispatch, type, message, duration) => {
  dispatch({
    type: types.SEND_ALERT,
    payload: {
      type: type,
      message: message,
      duration: duration,
    },
  });
};

export const removeAlert = (dispatch) => {
  dispatch({
    type: types.REMOVE_ALERT,
  });
};

export const sendUpdate = (dispatch, payload) => {
  dispatch({
    type: types.SEND_UPDATE,
    payload: {
      payload: payload,
    },
  });
};
