import axios from "axios";

export const getFiles = async (folder, trash) => {
  try {
    const response = await axios.post("/files/getFiles", {
      folder: folder,
      trash: trash,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getFileInfo = async (uuid) => {
  try {
    const response = await axios.post("/files/getFileInfo", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getFileDownloadToken = async (uuid, authToken) => {
  try {
    const response = await axios.post("/files/getFileDownloadToken", {
      uuid: uuid,
      ...(authToken && { authToken: authToken }),
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const createFolder = async (details) => {
  try {
    const response = await axios.post("/files/createFolder", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const uploadFiles = async (details, onUploadProgress) => {
  try {
    const response = await axios.post("/files/uploadFiles", details, {
      onUploadProgress: onUploadProgress,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const uploadFolder = async (details, onUploadProgress) => {
  try {
    const response = await axios.post("/files/uploadFolder", details, {
      onUploadProgress: onUploadProgress,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const toggleFolderLink = async (uuid) => {
  try {
    const response = await axios.post("/files/toggleFolderLink", {
      uuid: uuid,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const toggleFileLink = async (uuid) => {
  try {
    const response = await axios.post("/files/toggleFileLink", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const disableFoldersAndFilesLinks = async (uuids) => {
  try {
    const response = await axios.post("/files/disableFoldersAndFilesLinks", {
      uuids: uuids,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteFolder = async (uuid, mode) => {
  try {
    const response = await axios.post("/files/deleteFolder", {
      uuid: uuid,
      mode: mode,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteFile = async (uuid, mode) => {
  try {
    const response = await axios.post("/files/deleteFile", {
      uuid: uuid,
      mode: mode,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteFoldersAndFiles = async (uuids, mode) => {
  try {
    const response = await axios.post("/files/deleteFoldersAndFiles", {
      uuids: uuids,
      mode: mode,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const emptyTrash = async () => {
  try {
    const response = await axios.post("/files/emptyTrash");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const recoverFolder = async (uuid) => {
  try {
    const response = await axios.post("/files/recoverFolder", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const recoverFile = async (uuid) => {
  try {
    const response = await axios.post("/files/recoverFile", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const recoverFoldersAndFiles = async (uuids) => {
  try {
    const response = await axios.post("/files/recoverFoldersAndFiles", {
      uuids: uuids,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
