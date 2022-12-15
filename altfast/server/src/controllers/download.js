import Folder from "../models/Folder";
import File from "../models/File";
import DownloadToken from "../models/DownloadToken";
import fs from "fs";
import admzip from "adm-zip";
import { v4 as uuidv4 } from "uuid";

export const download = async (req, res) => {
  const { token, uuid } = req.params;
  try {
    const downloadToken = await DownloadToken.findOne({
      token: token,
      file: uuid,
      private: false,
    });
    if (!downloadToken) {
      res.redirect(`${process.env.CLIENT_URL}/${uuid}`);
      return;
    }
    const folder = await Folder.findOne({
      uuid: uuid,
      link: true,
      trash: false,
      banned: false,
    });
    const file = await File.findOne({
      uuid: uuid,
      link: true,
      trash: false,
      banned: false,
    });
    if (!folder && !file) {
      res.redirect(`${process.env.CLIENT_URL}/${uuid}`);
      return;
    }
    if (folder) {
      const zipName = uuidv4();
      const zip = new admzip();
      await fs.promises.mkdir(`storage/temp/${zipName}`);
      await zipFolderFoldersAndFiles(zipName, folder);
      zip.addLocalFolderAsync(
        `storage/temp/${zipName}`,
        async (success, error) => {
          await fs.promises.rm(`storage/temp/${zipName}`, {
            recursive: true,
          });
          if (success) {
            zip.writeZip(`storage/temp/${zipName}.zip`);
            await DownloadToken.deleteOne({ token: token });
            await Folder.updateOne({ uuid: uuid }, { $inc: { downloads: 1 } });
            res.set(
              "Content-Disposition",
              `attachment; filename="${folder.name}.zip"`
            );
            res.set("Content-Type", "application/octet-stream");
            res.sendFile(
              `storage/temp/${zipName}.zip`,
              { root: "." },
              (error) => res.status(!error ? 200 : 400).end()
            );
          }
          if (error) {
            res.redirect(`${process.env.CLIENT_URL}/${uuid}`);
          }
          await fs.promises.rm(`storage/temp/${zipName}.zip`, {
            force: true,
          });
        }
      );
    }
    if (file) {
      await DownloadToken.deleteOne({ token: token });
      await File.updateOne({ uuid: uuid }, { $inc: { downloads: 1 } });
      const fileFolder = file.folder;
      const fileName = file.name;
      res.set("Content-Disposition", `attachment; filename="${fileName}"`);
      res.set("Content-Type", "application/octet-stream");
      res.sendFile(
        `storage/${file.user}${fileFolder ? `/${fileFolder}` : ""}/${fileName}`,
        { root: "." },
        (error) => {
          res.status(!error ? 200 : 400).end();
        }
      );
    }
  } catch (error) {
    res.redirect(`${process.env.CLIENT_URL}/${uuid}`);
    console.log(error);
  }
};

export const privateDownload = async (req, res) => {
  const { token, uuid } = req.params;
  let parentFolder;
  try {
    const downloadToken = await DownloadToken.findOne({
      token: token,
      file: uuid,
      private: true,
    });
    if (!downloadToken) {
      res.redirect(`${process.env.CLIENT_URL}/panel`);
      return;
    }
    const folder = await Folder.findOne({ uuid: uuid, trash: false });
    const file = await File.findOne({ uuid: uuid, trash: false });
    if (!folder && !file) {
      res.redirect(`${process.env.CLIENT_URL}/panel`);
      return;
    }
    parentFolder = folder ? folder.parent : file.folder;
    if (folder) {
      const zipName = uuidv4();
      const zip = new admzip();
      await fs.promises.mkdir(`storage/temp/${zipName}`);
      await zipFolderFoldersAndFiles(zipName, folder);
      zip.addLocalFolderAsync(
        `storage/temp/${zipName}`,
        async (success, error) => {
          await fs.promises.rm(`storage/temp/${zipName}`, {
            recursive: true,
          });
          if (success) {
            zip.writeZip(`storage/temp/${zipName}.zip`);
            await DownloadToken.deleteOne({ token: token });
            res.set(
              "Content-Disposition",
              `attachment; filename="${folder.name}.zip"`
            );
            res.set("Content-Type", "application/octet-stream");
            res.sendFile(
              `storage/temp/${zipName}.zip`,
              { root: "." },
              (error) => res.status(!error ? 200 : 400).end()
            );
          }
          if (error) {
            res.redirect(
              `${process.env.CLIENT_URL}/panel${
                parentFolder ? `?folder=${parentFolder}` : ""
              }`
            );
          }
          await fs.promises.rm(`storage/temp/${zipName}.zip`, {
            force: true,
          });
        }
      );
    }
    if (file) {
      await DownloadToken.deleteOne({ token: token });
      const fileFolder = file.folder;
      const fileName = file.name;
      res.set("Content-Disposition", `attachment; filename="${fileName}"`);
      res.set("Content-Type", "application/octet-stream");
      res.sendFile(
        `storage/${file.user}${fileFolder ? `/${fileFolder}` : ""}/${fileName}`,
        { root: "." },
        (error) => res.status(!error ? 200 : 400).end()
      );
    }
  } catch (error) {
    res.redirect(
      `${process.env.CLIENT_URL}/panel${
        parentFolder ? `?folder=${parentFolder}` : ""
      }`
    );
    console.log(error);
  }
};

const zipFolderFoldersAndFiles = async (path, parentFolder) => {
  const folders = await Folder.find({
    parent: parentFolder.uuid,
    trash: false,
  });
  const files = (
    await File.find({ folder: parentFolder.uuid, trash: false })
  ).map((file) => file.name);
  for (const fileName of files) {
    await fs.promises.copyFile(
      `storage/${parentFolder.user}/${parentFolder.uuid}/${fileName}`,
      `storage/temp/${path}/${fileName}`
    );
  }
  for (const folder of folders) {
    await fs.promises.mkdir(`storage/temp/${path}/${folder.name}`);
    await zipFolderFoldersAndFiles(`${path}/${folder.name}`, folder);
  }
};
