export const sleep = async (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const formatNumber = (number) => {
  const formats = [
    { value: 1, symbol: "" },
    { value: 1e3, symbol: "k" },
    { value: 1e6, symbol: "M" },
    { value: 1e9, symbol: "G" },
    { value: 1e12, symbol: "T" },
    { value: 1e15, symbol: "P" },
    { value: 1e18, symbol: "E" },
  ];
  const formatRegex = /\.0+$|(\.[0-9]*[1-9])0+$/;
  const format = formats
    .slice()
    .reverse()
    .find((format) => number >= format.value);
  return format
    ? (number / format.value).toFixed(1).replace(formatRegex, "$1") +
        format.symbol
    : "0";
};

export const formatDate = (date) => {
  const systemDate = new Date(date);
  return systemDate.toLocaleString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
};

export const formatTime = (time) => {
  if (time <= 0) {
    return "0 segundos";
  }
  const hours = Math.floor((time % (3600 * 24)) / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = Math.floor(time % 60);
  const formattedHours =
    hours > 0 ? `${formatNumber(hours)} hora${hours !== 1 ? "s" : ""} ` : "";
  const formattedMinutes =
    minutes > 0 ? `${minutes} minuto${minutes !== 1 ? "s" : ""} ` : "";
  const formattedSeconds =
    seconds > 0 ? `${seconds} segundo${seconds !== 1 ? "s" : ""} ` : "";
  return (formattedHours + formattedMinutes + formattedSeconds).trim();
};
