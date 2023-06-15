import io from "../socketio";
import fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import { v4 as uuid } from "uuid";
import { uploadObject, deleteFolder } from "../utils/utils";

export const processMedia = async (req, res) => {
  const { mediaUUID, serieUUID, seasonUUID, mediaFileName, mediaType, mode } =
    req.body;
  const media = req?.files?.media;
  if (!mediaUUID || !mediaFileName || !mediaType || !mode || !media) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isMediaTypeValid = mediaType === "movie" || mediaType === "chapter";
  if (!isMediaTypeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  if (mediaType === "chapter" && (!serieUUID || !seasonUUID)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "normal" || mode === "edit";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const token = uuid();
  try {
    await fs.promises.mkdir(`media/uploads/${mediaUUID}/media`, {
      recursive: true,
    });
    await media.mv(`media/uploads/${mediaUUID}/media/${mediaFileName}`);
    res.json({
      success: true,
      token: token,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await fs.promises.rm(`media/uploads/${mediaUUID}`, {
      force: true,
      recursive: true,
    });
    return;
  }
  io.once("connection", (socket) => {
    socket.once(`verification-${token}`, async () => {
      try {
        let command = null;
        command = ffmpeg();
        command
          .input(`media/uploads/${mediaUUID}/media/${mediaFileName}`)
          .outputOptions([
            "-vf scale=-2:240",
            "-c:v libx264",
            "-preset veryfast",
            "-crf 28",
            "-pix_fmt yuv420p",
            "-c:a copy",
          ])
          .output(`media/uploads/${mediaUUID}/media/${mediaFileName}_low.mp4`)
          .on("progress", (details) => {
            const progress = Math.min(details.percent / 3, 100);
            socket.emit("progress", progress);
          })
          .on("end", async () => {
            command = ffmpeg();
            command
              .input(`media/uploads/${mediaUUID}/media/${mediaFileName}`)
              .outputOptions([
                "-vf scale=-2:360",
                "-c:v libx264",
                "-preset veryfast",
                "-crf 28",
                "-pix_fmt yuv420p",
                "-c:a copy",
              ])
              .output(
                `media/uploads/${mediaUUID}/media/${mediaFileName}_medium.mp4`
              )
              .on("progress", (details) => {
                const progress = Math.min((details.percent + 100) / 3, 100);
                socket.emit("progress", progress);
              })
              .on("end", async () => {
                await fs.promises.mkdir(
                  `media/uploads/${mediaUUID}/media/thumbnails`,
                  {
                    recursive: true,
                  }
                );
                command = ffmpeg();
                command
                  .input(`media/uploads/${mediaUUID}/media/${mediaFileName}`)
                  .outputOptions([
                    "-s:v 1280x720",
                    "-r 0.05",
                    `-threads ${process.env.FFMPEG_THREADS}`,
                  ])
                  .output(
                    `media/uploads/${mediaUUID}/media/thumbnails/thumbnail_%d.jpeg`
                  )
                  .on("progress", (details) => {
                    const progress = Math.min((details.percent + 200) / 3, 100);
                    socket.emit("progress", progress);
                  })
                  .on("end", async () => {
                    command = null;
                    socket.emit("progress", 100);
                    const mediaFolder = await fs.promises.readdir(
                      `media/uploads/${mediaUUID}/media`,
                      { withFileTypes: true }
                    );
                    const uploadMediaFolderLocation = `media/uploads/${
                      mediaType === "movie"
                        ? "movies"
                        : mediaType === "chapter"
                        ? `series/${serieUUID}/seasons/${seasonUUID}`
                        : null
                    }/${mediaUUID}/media`;
                    if (mode === "edit") {
                      await deleteFolder(uploadMediaFolderLocation);
                    }
                    for (const fileOrFolder of mediaFolder) {
                      const fileOrFolderName = fileOrFolder.name;
                      if (
                        fileOrFolder.isDirectory() ||
                        !fileOrFolderName.endsWith("_original") ||
                        mode === "edit"
                      ) {
                        const fileOrFolderLocation = `media/uploads/${mediaUUID}/media/${fileOrFolderName}`;
                        const uploadFileOrFolderLocation = `${uploadMediaFolderLocation}/${fileOrFolderName}`;
                        if (fileOrFolder.isDirectory()) {
                          await uploadFolder(
                            fileOrFolderLocation,
                            uploadFileOrFolderLocation
                          );
                        }
                        if (fileOrFolder.isFile()) {
                          const file = await fs.promises.readFile(
                            fileOrFolderLocation
                          );
                          await uploadObject(file, uploadFileOrFolderLocation);
                        }
                      }
                    }
                    await fs.promises.rm(`media/uploads/${mediaUUID}`, {
                      force: true,
                      recursive: true,
                    });
                    socket.emit("end");
                  })
                  .on("error", async (error) => {
                    socket.emit("error", error);
                    socket.disconnect();
                    await fs.promises.rm(`media/uploads/${mediaUUID}`, {
                      force: true,
                      recursive: true,
                    });
                  })
                  .run();
              })
              .on("error", async (error) => {
                socket.emit("error", error);
                socket.disconnect();
                await fs.promises.rm(`media/uploads/${mediaUUID}`, {
                  force: true,
                  recursive: true,
                });
              })
              .run();
          })
          .on("error", async (error) => {
            socket.emit("error", error);
            socket.disconnect();
            await fs.promises.rm(`media/uploads/${mediaUUID}`, {
              force: true,
              recursive: true,
            });
          })
          .run();
        // ffmpeg.ffprobe(
        //   `media/uploads/${mediaUUID}/media/${mediaFileName}`,
        //   async (error, details) => {
        //     if (!error && socket.connected) {
        //       const videoFPS =
        //         details.streams[0].avg_frame_rate.split("/")[0] /
        //         details.streams[0].avg_frame_rate.split("/")[1];
        //       const audioBitrate = details.streams[1].bit_rate;
        //       const scaledMediaFileName = mediaFileName.replace(
        //         "original",
        //         "scaled"
        //       );
        //       const processedMediaFileName = mediaFileName
        //         .replace("original", "processed")
        //         .replace(media.mimetype.replace("video/", ""), "mp4");
        //       // const formData = new FormData();
        //       // formData.append("mediaUUID", mediaUUID);
        //       // formData.append("serieUUID", serieUUID);
        //       // formData.append("seasonUUID", seasonUUID);
        //       // formData.append("mediaType", mediaType);
        //       // formData.append("mode", mode);
        //       // formData.append("scaledMediaFileName", scaledMediaFileName);
        //       // formData.append("processedMediaFileName", processedMediaFileName);
        //       // formData.append("videoFPS", videoFPS);
        //       // formData.append("audioBitrate", audioBitrate);
        //       // const mediaData = await fs.promises.readFile(
        //       //   `media/uploads/${mediaUUID}/media/${mediaFileName}`
        //       // );
        //       // formData.append("media", mediaData, mediaUUID);
        //       // const response = await axios.post(
        //       //   `${process.env.GOOGLE_COLAB_PROCESS_URL}/process`,
        //       //   formData
        //       // );
        //       // const data = response.data;
        //       // const success = data.success;
        //       // const error = data.error;
        //       // if (success) {
        //       //   await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //       //     force: true,
        //       //     recursive: true,
        //       //   });
        //       //   socket.emit("end");
        //       // }
        //       // if (error) {
        //       //   socket.emit("error", data.message);
        //       //   socket.disconnect();
        //       //   await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //       //     force: true,
        //       //     recursive: true,
        //       //   });
        //       // }
        //       command = ffmpeg();
        //       command
        //         .input("process/utils/sidenoon-watermark.png")
        //         .outputOptions([
        //           "-vf scale=192:-1",
        //           `-threads ${process.env.FFMPEG_THREADS}`,
        //         ])
        //         .output(`media/uploads/${mediaUUID}/${mediaUUID}_watermark.png`)
        //         .on("end", () => {
        //           socket.emit("progress", 100 / 5);
        //           command = ffmpeg();
        //           command
        //             .input(`media/uploads/${mediaUUID}/media/${mediaFileName}`)
        //             .outputOptions([
        //               "-vf scale=1920:1080",
        //               `-threads ${process.env.FFMPEG_THREADS}`,
        //             ])
        //             .output(
        //               `media/uploads/${mediaUUID}/media/${scaledMediaFileName}`
        //             )
        //             .on("progress", (details) => {
        //               const progress = Math.min(details.percent, 100);
        //               socket.emit("progress", (progress + 100) / 5);
        //             })
        //             .on("end", () => {
        //               socket.emit("progress", 200 / 5);
        //               command = ffmpeg();
        //               command
        //                 .input(
        //                   `media/uploads/${mediaUUID}/media/${scaledMediaFileName}`
        //                 )
        //                 .outputOptions([
        //                   `-i media/uploads/${mediaUUID}/${mediaUUID}_watermark.png`,
        //                   "-filter_complex overlay=W-w-45:1+45",
        //                   "-c:a copy",
        //                   `-threads ${process.env.FFMPEG_THREADS}`,
        //                 ])
        //                 .output(
        //                   `media/uploads/${mediaUUID}/media/${processedMediaFileName}`
        //                 )
        //                 .on("progress", (details) => {
        //                   const progress = Math.min(details.percent, 100);
        //                   socket.emit("progress", (progress + 200) / 5);
        //                 })
        //                 .on("end", () => {
        //                   socket.emit("progress", 300 / 5);
        //                   command = ffmpeg();
        //                   command
        //                     .input(
        //                       `media/uploads/${mediaUUID}/media/${processedMediaFileName}`
        //                     )
        //                     .outputOptions([
        //                       "-hide_banner",
        //                       "-c:a aac",
        //                       `-b:a ${audioBitrate}k`,
        //                       "-preset ultrafast",
        //                       "-c:v h264",
        //                       "-profile:v main",
        //                       "-crf 17",
        //                       "-sc_threshold 0",
        //                       `-g ${videoFPS}`,
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-map 0:0",
        //                       "-map 0:1",
        //                       "-s:v:0 256x144",
        //                       "-b:v:0 100k",
        //                       "-s:v:1 426x240",
        //                       "-b:v:1 400k",
        //                       "-s:v:2 640x360",
        //                       "-b:v:2 700k",
        //                       "-s:v:3 854x480",
        //                       "-b:v:3 1250k",
        //                       "-s:v:4 1280x720",
        //                       "-b:v:4 2500k",
        //                       "-s:v:5 1920x1080",
        //                       "-b:v:5 4500k",
        //                       "-hls_time 10",
        //                       "-hls_playlist_type vod",
        //                       `-hls_segment_filename media/uploads/${mediaUUID}/media/%v/%d.ts`,
        //                       "-master_pl_name master.m3u8",
        //                       `-threads ${process.env.FFMPEG_THREADS}`,
        //                     ])
        //                     .addOutputOption(
        //                       "-var_stream_map",
        //                       "v:0,a:0,name:144p v:1,a:1,name:240p v:2,a:2,name:360p v:3,a:3,name:480p v:4,a:4,name:720p v:5,a:5,name:1080p"
        //                     )
        //                     .output(
        //                       `media/uploads/${mediaUUID}/media/%v/playlist.m3u8`
        //                     )
        //                     .on("progress", (details) => {
        //                       const progress = Math.min(details.percent, 100);
        //                       socket.emit("progress", (progress + 300) / 5);
        //                     })
        //                     .on("end", async () => {
        //                       socket.emit("progress", 400 / 5);
        //                       await fs.promises.mkdir(
        //                         `media/uploads/${mediaUUID}/media/thumbnails`,
        //                         { recursive: true }
        //                       );
        //                       command = ffmpeg();
        //                       command
        //                         .input(
        //                           `media/uploads/${mediaUUID}/media/${mediaFileName}`
        //                         )
        //                         .outputOptions([
        //                           "-s:v 1280x720",
        //                           "-r 0.05",
        //                           `-threads ${process.env.FFMPEG_THREADS}`,
        //                         ])
        //                         .output(
        //                           `media/uploads/${mediaUUID}/media/thumbnails/thumbnail_%d.jpeg`
        //                         )
        //                         .on("progress", (details) => {
        //                           const progress = Math.min(
        //                             details.percent,
        //                             100
        //                           );
        //                           socket.emit("progress", (progress + 400) / 5);
        //                         })
        //                         .on("end", async () => {
        //                           command = null;
        //                           socket.emit("progress", 500 / 5);
        //                           const mediaFolder = await fs.promises.readdir(
        //                             `media/uploads/${mediaUUID}/media`,
        //                             { withFileTypes: true }
        //                           );
        //                           const uploadMediaFolderLocation = `media/uploads/${
        //                             mediaType === "movie"
        //                               ? "movies"
        //                               : mediaType === "chapter"
        //                               ? `series/${serieUUID}/seasons/${seasonUUID}`
        //                               : null
        //                           }/${mediaUUID}/media`;
        //                           if (mode === "edit") {
        //                             await deleteFolder(
        //                               uploadMediaFolderLocation
        //                             );
        //                           }
        //                           for (const fileOrFolder of mediaFolder) {
        //                             const fileOrFolderName = fileOrFolder.name;
        //                             if (
        //                               fileOrFolder.isDirectory() ||
        //                               ((!fileOrFolderName.includes(
        //                                 "_original"
        //                               ) ||
        //                                 mode === "edit") &&
        //                                 !fileOrFolderName.includes("_scaled") &&
        //                                 !fileOrFolderName.includes(
        //                                   "_processed"
        //                                 ))
        //                             ) {
        //                               const fileOrFolderLocation = `media/uploads/${mediaUUID}/media/${fileOrFolderName}`;
        //                               const uploadFileOrFolderLocation = `${uploadMediaFolderLocation}/${fileOrFolderName}`;
        //                               if (fileOrFolder.isDirectory()) {
        //                                 await uploadFolder(
        //                                   fileOrFolderLocation,
        //                                   uploadFileOrFolderLocation
        //                                 );
        //                               }
        //                               if (fileOrFolder.isFile()) {
        //                                 const file = await fs.promises.readFile(
        //                                   fileOrFolderLocation
        //                                 );
        //                                 await uploadObject(
        //                                   file,
        //                                   uploadFileOrFolderLocation
        //                                 );
        //                               }
        //                             }
        //                           }
        //                           await fs.promises.rm(
        //                             `media/uploads/${mediaUUID}`,
        //                             { force: true, recursive: true }
        //                           );
        //                           socket.emit("end");
        //                         })
        //                         .on("error", async (error) => {
        //                           socket.emit("error", error);
        //                           socket.disconnect();
        //                           await fs.promises.rm(
        //                             `media/uploads/${mediaUUID}`,
        //                             {
        //                               force: true,
        //                               recursive: true,
        //                             }
        //                           );
        //                         })
        //                         .run();
        //                     })
        //                     .on("error", async (error) => {
        //                       socket.emit("error", error);
        //                       socket.disconnect();
        //                       await fs.promises.rm(
        //                         `media/uploads/${mediaUUID}`,
        //                         {
        //                           force: true,
        //                           recursive: true,
        //                         }
        //                       );
        //                     })
        //                     .run();
        //                 })
        //                 .on("error", async (error) => {
        //                   socket.emit("error", error);
        //                   socket.disconnect();
        //                   await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //                     force: true,
        //                     recursive: true,
        //                   });
        //                 })
        //                 .run();
        //             })
        //             .on("error", async (error) => {
        //               socket.emit("error", error);
        //               socket.disconnect();
        //               await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //                 force: true,
        //                 recursive: true,
        //               });
        //             })
        //             .run();
        //         })
        //         .on("error", async (error) => {
        //           socket.emit("error", error);
        //           socket.disconnect();
        //           await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //             force: true,
        //             recursive: true,
        //           });
        //         })
        //         .run();
        //     } else {
        //       await fs.promises.rm(`media/uploads/${mediaUUID}`, {
        //         force: true,
        //         recursive: true,
        //       });
        //       socket.emit(
        //         "error",
        //         error
        //           ? error
        //           : "Process Socket Disconnected during ffprobe stage"
        //       );
        //       socket.disconnect();
        //     }
        //   }
        // );
        socket.on("disconnect", async (reason) => {
          if (reason !== "io client disconnect") {
            await fs.promises.rm(`media/uploads/${mediaUUID}`, {
              force: true,
              recursive: true,
            });
            if (command) {
              command.kill();
            }
          }
        });
      } catch (error) {
        socket.emit("error", error);
        socket.disconnect();
        await fs.promises.rm(`media/uploads/${mediaUUID}`, {
          force: true,
          recursive: true,
        });
      }
    });
  });
};

const uploadFolder = async (parentFolder, uploadParentFolder) => {
  const folder = await fs.promises.readdir(parentFolder, {
    withFileTypes: true,
  });
  for (const fileOrFolder of folder) {
    const fileOrFolderName = fileOrFolder.name;
    const fileOrFolderLocation = `${parentFolder}/${fileOrFolderName}`;
    const uploadFileOrFolderLocation = `${uploadParentFolder}/${fileOrFolderName}`;
    if (fileOrFolder.isDirectory()) {
      await uploadFolder(fileOrFolderLocation, uploadFileOrFolderLocation);
    }
    if (fileOrFolder.isFile()) {
      const file = await fs.promises.readFile(fileOrFolderLocation);
      await uploadObject(file, uploadFileOrFolderLocation);
    }
  }
};
