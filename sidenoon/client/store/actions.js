import * as types from "./types";

export const updateLoading = (dispatch) => {
  dispatch({
    type: types.UPDATE_LOADING,
  });
};

export const updateAppError = (dispatch) => {
  dispatch({
    type: types.UPDATE_APP_ERROR,
  });
};

export const updateWritting = (dispatch) => {
  dispatch({
    type: types.UPDATE_WRITTING,
  });
};

export const updateSearching = (dispatch) => {
  dispatch({
    type: types.UPDATE_SEARCHING,
  });
};

export const updateSearch = (dispatch, mode, search, setSubmitting) => {
  dispatch({
    type: types.UPDATE_SEARCH,
    payload: {
      mode: mode,
      search: search,
      setSubmitting: setSubmitting,
    },
  });
};

export const updateEditing = (dispatch, type, mode, uuid, email) => {
  dispatch({
    type: types.UPDATE_EDITING,
    payload: {
      type: type,
      mode: mode,
      uuid: uuid,
      email: email,
    },
  });
};

export const updateLogged = (dispatch, uuid) => {
  dispatch({
    type: types.UPDATE_LOGGED,
    payload: {
      uuid: uuid,
    },
  });
};

export const updateRegistering = (dispatch) => {
  dispatch({
    type: types.UPDATE_REGISTERING,
  });
};

export const updateLogging = (dispatch) => {
  dispatch({
    type: types.UPDATE_LOGGING,
  });
};

export const updateVerificating = (dispatch, mode, email) => {
  dispatch({
    type: types.UPDATE_VERIFICATING,
    payload: {
      mode: mode,
      email: email,
    },
  });
};

export const updateRecoveringPassword = (dispatch) => {
  dispatch({
    type: types.UPDATE_RECOVERING_PASSWORD,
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

export const resetAvatarImageCache = (dispatch) => {
  dispatch({
    type: types.RESET_AVATAR_IMAGE_CACHE,
  });
};

export const sendAlert = (dispatch, type, message, time) => {
  dispatch({
    type: types.SEND_ALERT,
    payload: {
      type: type,
      message: message,
      time: time,
    },
  });
};

export const deleteAlert = (dispatch) => {
  dispatch({
    type: types.DELETE_ALERT,
  });
};
