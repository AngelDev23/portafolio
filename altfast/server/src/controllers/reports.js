import DownloadReport from "../models/DownloadReport";
import ReportCooldown from "../models/ReportCooldown";
import Folder from "../models/Folder";
import File from "../models/File";
import validator from "validator";

export const getReports = async (req, res) => {
  const { page } = req.body;
  if (!page) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const reports = [];
    reports.push(
      (await DownloadReport.find()).map((downloadReport) => {
        downloadReport = downloadReport.toObject();
        downloadReport.reportType = "DOWNLOAD_REPORT";
        return downloadReport;
      })
    );
    const formattedReports = reports.map((report) => ({
      uuid: report.uuid,
      reportType: report.reportType,
      ip: report.ip,
      ...(reportType === "DOWNLOAD_REPORT" && {
        file: report.file,
        type: report.type,
      }),
      ...(reportType === "DOWNLOAD_REPORT" &&
        report.custom && { custom: report.custom }),
      status: report.status,
      createdAt: report.createdAt,
    }));
    res.json({
      success: true,
      reports: formattedReports,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const searchReports = async (req, res) => {
  const { search } = req.body;
  if (!search) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isSearchValid = validator.isLength(search, { max: 100 });
  if (!isSearchValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    let reports = [];
    reports.push(
      (await DownloadReport.find()).map((downloadReport) => {
        downloadReport = downloadReport.toObject();
        downloadReport.reportType = "DOWNLOAD_REPORT";
        return downloadReport;
      })
    );
    const searchRegex = new RegExp(search, "i");
    reports = reports.filter(
      (report) =>
        report.uuid.match(searchRegex) ||
        report.ip.match(searchRegex) ||
        report.file.match(searchRegex) ||
        report.custom.match(searchRegex)
    );
    const formattedReports = reports.map((report) => ({
      uuid: report.uuid,
      reportType: report.reportType,
      ip: report.ip,
      ...(reportType === "DOWNLOAD_REPORT" && {
        file: report.file,
        type: report.type,
      }),
      ...(reportType === "DOWNLOAD_REPORT" &&
        report.custom && { custom: report.custom }),
      status: report.status,
      createdAt: report.createdAt,
    }));
    res.json({
      success: true,
      reports: formattedReports,
    });
  } catch (error) {
    res.json({
      errror: true,
      message: error,
    });
    console.log(error);
  }
};

export const sendDownloadReport = async (req, res) => {
  const { uuid, type, custom } = req.body;
  if (!uuid || !type) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  if (type === "OTHER") {
    if (!custom) {
      res.json({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
  }
  const isTypeValid =
    type === "INAPPROPRIATE_CONTENT" ||
    type === "VIRUS_CONTENT" ||
    type === "COPYRIGHTED_CONTENT" ||
    type === "OTHER";
  if (!isTypeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  if (type === "OTHER") {
    const isCustomValid = validator.isLength(username, { max: 300 });
    if (!isCustomValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  try {
    const ip = req.ip;
    const isReportCooldownExpired = !(await ReportCooldown.findOne({ ip: ip }));
    if (!isReportCooldownExpired) {
      res.json({
        error: true,
        message: "Download report cooldown not expired",
      });
      return;
    }
    await new ReportCooldown({ ip: ip }).save();
    await new DownloadReport({
      ip: ip,
      file: uuid,
      type: type,
      ...(type === "OTHER" && { custom: custom }),
    }).save();
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const confirmDownloadReport = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const downloadReport = await DownloadReport.findOne({
      uuid: uuid,
      status: "PENDING",
    });
    if (!downloadReport) {
      res.json({
        error: true,
        message: "Download report not found",
      });
      return;
    }
    await Folder.updateOne(
      { uuid: downloadReport.file },
      { link: false, banned: true }
    );
    await File.updateOne(
      { uuid: downloadReport.file },
      { link: false, banned: true }
    );
    await DownloadReport.updateOne({ uuid: uuid }, { status: "ATTENDED" });
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const dismissDownloadReport = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const downloadReport = await DownloadReport.findOne({
      uuid: uuid,
      status: "PENDING",
    });
    if (!downloadReport) {
      res.json({
        error: true,
        message: "Download report not found",
      });
      return;
    }
    await DownloadReport.updateOne({ uuid: uuid }, { status: "DISMISSED" });
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const revertDownloadReport = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const downloadReport = await DownloadReport.findOne({
      uuid: uuid,
      status: { $in: ["ATTENDED", "DISMISSED"] },
    });
    if (!downloadReport) {
      res.json({
        error: true,
        message: "Download report not found",
      });
      return;
    }
    await DownloadReport.updateOne({ uuid: uuid }, { status: "PENDING" });
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};
