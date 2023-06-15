import User from "../models/User";
import Search from "../models/Search";
import Error from "../models/Error";
import S3 from "aws-sdk/clients/s3";
import { v4 as uuid } from "uuid";

export const getObject = (location) => {
  // return fs.promises.readFile(`public/${location}`);
  const s3 = new S3({
    region: process.env.S3_STORAGE_REGION,
    accessKeyId: process.env.S3_STORAGE_ACCESS_KEY,
    secretAccessKey: process.env.S3_STORAGE_SECRET_ACCESS_KEY,
  });
  const promise = new Promise((resolve, reject) =>
    s3.getObject(
      {
        Bucket: process.env.S3_STORAGE_BUCKET_NAME,
        Key: location,
      },
      (error, data) => (!error ? resolve(data.Body) : reject(error))
    )
  );
  return promise;
};

export const uploadObject = (file, location) => {
  //todo: revisar si file. variables existen
  // const promise = new Promise(async (resolve, reject) => {
  //   try {
  //     const locations = location.split("/");
  //     const folderLocation = location.replace(
  //       `/${locations[locations.length - 1]}`,
  //       ""
  //     );
  //     await fs.promises.mkdir(`public/${folderLocation}`, { recursive: true });
  //     await fs.promises.writeFile(`public/${location}`, file);
  //     resolve();
  //   } catch (error) {
  //     reject(error);
  //   }
  // });
  // return promise;
  const s3 = new S3({
    region: process.env.S3_STORAGE_REGION,
    accessKeyId: process.env.S3_STORAGE_ACCESS_KEY,
    secretAccessKey: process.env.S3_STORAGE_SECRET_ACCESS_KEY,
  });
  const promise = new Promise((resolve, reject) =>
    s3.putObject(
      {
        ACL: "public-read",
        Body: file,
        Bucket: process.env.S3_STORAGE_BUCKET_NAME,
        Key: location,
      },
      (error, data) => (!error ? resolve(data) : reject(error))
    )
  );
  return promise;
  // const promise = new Promise(async (resolve, reject) => {
  //   let selectedGoogleDriveAccount = null;
  //   for (const googleDriveAccount of googleDriveAccounts) {
  //     const { client_secret, client_id, redirect_uris } = googleDriveAccount;
  //     const oAuth2Client = new google.auth.OAuth2(
  //       client_id,
  //       client_secret,
  //       redirect_uris[0]
  //     );
  //     const drive = google.drive({ version: "v3", auth: oAuth2Client });
  //     drive.about.get(
  //       {
  //         fields: "storageQuota",
  //       },
  //       (error, res) => {
  //         if (!error) {
  //           const { storageQuota } = res.data;
  //           //dev
  //           console.log(storageQuota);
  //           if (file.size > storageQuota.remaining) {
  //             selectedGoogleDriveAccount = googleDriveAccount;
  //           }
  //         } else {
  //           reject(error);
  //         }
  //       }
  //     );
  //     //dev
  //     selectedGoogleDriveAccount = googleDriveAccount;
  //     if (selectedGoogleDriveAccount) {
  //       break;
  //     }
  //   }
  //   if (!selectedGoogleDriveAccount) {
  //     reject("No space available!");
  //     return;
  //   }
  //   const fileMetadata = {
  //     name: location.split("/")[location.length - 1],
  //   };
  //   const media = {
  //     mimeType: file.mimeType,
  //     body: file.data,
  //   };
  //   const { client_secret, client_id, redirect_uris } =
  //     selectedGoogleDriveAccount;
  //   const oAuth2Client = new google.auth.OAuth2(
  //     client_id,
  //     client_secret,
  //     redirect_uris[0]
  //   );
  //   const drive = google.drive({ version: "v3", auth: oAuth2Client });
  //   drive.files.create(
  //     {
  //       resource: fileMetadata,
  //       media: media,
  //       fields: "id",
  //     },
  //     (error, file) => {
  //       if (!error) {
  //         resolve();
  //       } else {
  //         //dev
  //         console.log(error);
  //         reject(error);
  //       }
  //     }
  //   );
  // });
  // return promise;
  // const promise = new Promise(async (resolve, reject) => {
  //   try {
  //     const formData = new FormData();
  //     formData.append("location", location);
  //     // formData.append("file", new Blob([file]), "file");
  //     const response = await axios.post(
  //       `${process.env.GOOGLE_COLAB_PROCESS_URL}/uploadFile`,
  //       { location: location }
  //     );
  //     const data = response.data;
  //     const success = data.success;
  //     const error = data.error;
  //     if (success) {
  //       resolve();
  //     }
  //     if (error) {
  //       reject(data.message);
  //     }
  //   } catch (error) {
  //     //dev
  //     console.log(error);
  //     reject(error);
  //   }
  // });
  // return promise;
};

export const deleteObject = (location) => {
  // return fs.promises.rm(`public/${location}`, { force: true, recursive: true });
  const s3 = new S3({
    region: process.env.S3_STORAGE_REGION,
    accessKeyId: process.env.S3_STORAGE_ACCESS_KEY,
    secretAccessKey: process.env.S3_STORAGE_SECRET_ACCESS_KEY,
  });
  const promise = new Promise((resolve, reject) =>
    s3.deleteObject(
      {
        Bucket: process.env.S3_STORAGE_BUCKET_NAME,
        Key: location,
      },
      (error, data) => (!error ? resolve(data) : reject(error))
    )
  );
  return promise;
  // const promise = new Promise(async (resolve, reject) => {
  //   try {
  //     await fs.promises.rm(`public/${location}`, {
  //       force: true,
  //       recursive: true,
  //     });
  //     const fileUUID = location.split("/")[location.length - 1];
  //     const media =
  //       (await Movie.findOne({
  //         uuid: fileUUID,
  //       })) ||
  //       (await Chapter.findOne({
  //         uuid: fileUUID,
  //       }));
  //     if (!media) {
  //       reject("Media not found!");
  //       return;
  //     }
  //     const storageServer = media.storageServer;
  //     const googleDriveAccount = googleDriveAccounts.find(
  //       (account) => account.client_id === storageServer
  //     );
  //     if (!googleDriveAccount) {
  //       reject("Storage server not found!");
  //       return;
  //     }
  //     const { client_secret, client_id, redirect_uris } = googleDriveAccount;
  //     const oAuth2Client = new google.auth.OAuth2(
  //       client_id,
  //       client_secret,
  //       redirect_uris[0]
  //     );
  //     const drive = google.drive({ version: "v3", auth: oAuth2Client });
  //     drive.files.delete(
  //       {
  //         fileId: fileUUID,
  //       },
  //       (error) => {
  //         if (!error) {
  //           resolve();
  //         } else {
  //           reject(error);
  //         }
  //       }
  //     );
  //   } catch (error) {
  //     reject(error);
  //   }
  // });
  // // return promise;
  // const promise = new Promise(async (resolve, reject) => {
  //   try {
  //     const formData = new FormData();
  //     formData.append("location", location);
  //     const response = await axios.post(
  //       `${process.env.GOOGLE_COLAB_PROCESS_URL}/deleteFile`,
  //       formData
  //     );
  //     const data = response.data;
  //     const success = data.success;
  //     const error = data.error;
  //     if (success) {
  //       resolve();
  //     }
  //     if (error) {
  //       reject(data.message);
  //     }
  //   } catch (error) {
  //     reject(error);
  //   }
  // });
  // return promise;
};

export const deleteFolder = (location) => {
  // return fs.promises.rm(`public/${location}`, { force: true, recursive: true });
  const s3 = new S3({
    region: process.env.S3_STORAGE_REGION,
    accessKeyId: process.env.S3_STORAGE_ACCESS_KEY,
    secretAccessKey: process.env.S3_STORAGE_SECRET_ACCESS_KEY,
  });
  const promise = new Promise(async (resolve, reject) => {
    s3.listObjects(
      {
        Bucket: process.env.S3_STORAGE_BUCKET_NAME,
        Prefix: location,
      },
      (error, data) => {
        if (!error) {
          s3.deleteObjects(
            {
              Bucket: process.env.S3_STORAGE_BUCKET_NAME,
              Delete: {
                Objects: data.Contents.reduce(
                  (previous, current) => [...previous, { Key: current.Key }],
                  []
                ),
              },
            },
            async (error, _) => {
              if (!error) {
                if (data.IsTruncated) {
                  await deleteFolder(location);
                }
                resolve();
              } else {
                reject(error);
              }
            }
          );
        } else {
          reject(error);
        }
      }
    );
  });
  return promise;
  // const promise = new Promise(async (resolve, reject) => {
  //   try {
  //     const formData = new FormData();
  //     formData.append("location", location);
  //     const response = await axios.post(
  //       `${process.env.GOOGLE_COLAB_PROCESS_URL}/deleteFolder`,
  //       formData
  //     );
  //     const data = response.data;
  //     const success = data.success;
  //     const error = data.error;
  //     if (success) {
  //       resolve();
  //     }
  //     if (error) {
  //       reject(data.message);
  //     }
  //   } catch (error) {
  //     reject(error);
  //   }
  // });
  // return promise;
};

export const deleteHistoryMovie = (uuid) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const users = await User.find({ [`history.${uuid}`]: { $exists: true } });
      for (const user of users) {
        const history = user.history;
        delete history[uuid];
        await User.updateOne(
          { uuid: user.uuid },
          { $set: { history: history } }
        );
      }
      resolve();
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const deleteHistorySerie = (uuid) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const users = await User.find({ [`history.${uuid}`]: { $exists: true } });
      for (const user of users) {
        const history = user.history;
        delete history[uuid];
        await User.updateOne(
          { uuid: user.uuid },
          { $set: { history: history } }
        );
      }
      resolve();
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const deleteHistorySeason = (uuid, serie) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const users = await User.find({
        [`history.${serie}.${uuid}`]: { $exists: true },
      });
      for (const user of users) {
        const history = user.history;
        delete history[serie][uuid];
        await User.updateOne(
          { uuid: user.uuid },
          { $set: { history: history } }
        );
      }
      resolve();
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const deleteHistoryChapter = (uuid, season, serie) => {
  const promise = new Promise(async (resolve, reject) => {
    try {
      const users = await User.find({
        [`history.${serie}.${season}.${uuid}`]: { $exists: true },
      });
      for (const user of users) {
        const history = user.history;
        delete history[serie][season][uuid];
        if (Object.keys(history[serie][season]).length === 0) {
          delete history[serie][season];
        }
        if (Object.keys(history[serie]).length === 0) {
          delete history[serie];
        }
        await User.updateOne(
          { uuid: user.uuid },
          { $set: { history: history } }
        );
      }
      resolve();
    } catch (error) {
      reject(error);
    }
  });
  return promise;
};

export const logSearch = async (detail) => {
  const search = await Search.findOne({ detail: detail });
  if (search) {
    await Search.updateOne({ uuid: search.uuid }, { $inc: { count: 1 } });
  } else {
    await new Search({ uuid: uuid(), detail: detail }).save();
  }
};

export const logError = async (detail) => {
  await new Error({ uuid: uuid(), detail: JSON.stringify(detail) }).save();
};

export const generateMediaId = () => {
  return uuid().split("-")[4];
};
