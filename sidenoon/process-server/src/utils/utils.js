import axios from "axios";
import FormData from "form-data";
import { v4 as uuid } from "uuid";

export const getObject = (location) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await axios.post(
        "/file/getObject",
        {
          location: location,
        },
        { responseType: "arraybuffer" }
      );
      const data = response.data;
      const error = data.error;
      if (error) {
        reject(data.message);
        return;
      }
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const uploadObject = (file, location) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const formData = new FormData();
      formData.append("file", file, uuid());
      formData.append("location", location);
      const response = await axios.post("/file/uploadObject", formData, {
        headers: { processSecretKey: process.env.PROCESS_SECRET_KEY },
      });
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        resolve();
      }
      if (error) {
        reject(data.message);
      }
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const deleteObject = (location) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await axios.post(
        "/file/deleteObject",
        {
          location: location,
        },
        { headers: { processSecretKey: process.env.PROCESS_SECRET_KEY } }
      );
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        resolve();
      }
      if (error) {
        reject(data.message);
      }
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const deleteFolder = (location) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const response = await axios.post(
        "/file/deleteFolder",
        {
          location: location,
        },
        { headers: { processSecretKey: process.env.PROCESS_SECRET_KEY } }
      );
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        resolve();
      }
      if (error) {
        reject(data.message);
      }
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};
