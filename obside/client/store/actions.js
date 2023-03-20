import * as types from "./types";

export const updateLoading = (dispatch) => {
  dispatch({
    type: types.UPDATE_LOADING,
  });
};

export const updateLogged = (dispatch, temp) => {
  dispatch({
    type: types.UPDATE_LOGGED,
    payload: {
      temp: temp,
    },
  });
};

export const updateVerificating = (dispatch, active, mode, email, code) => {
  dispatch({
    type: types.UPDATE_VERIFICATING,
    payload: {
      active: active,
      mode: mode,
      email: email,
      code: code,
    },
  });
};

export const updateChangingPassword = (dispatch, email, code) => {
  dispatch({
    type: types.UPDATE_CHANGING_PASSWORD,
    payload: {
      email: email,
      code: code,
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

export const updateImageView = (dispatch, image) => {
  dispatch({
    type: types.UPDATE_IMAGE_VIEW,
    payload: {
      image: image,
    },
  });
};

export const updateSendImage = (dispatch, details) => {
  dispatch({
    type: types.UPDATE_SEND_IMAGE,
    payload: {
      details: details,
    },
  });
};
