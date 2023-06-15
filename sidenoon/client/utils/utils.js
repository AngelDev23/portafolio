export const sleep = async (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const uppercase = (string) => {
  return `${string.charAt(0).toUpperCase()}${string
    .slice(1)
    .toLocaleLowerCase()}`;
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
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} año${ago !== 1 ? "s" : ""}`;
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} mes${ago !== 1 ? "es" : ""}`;
  }
  interval = seconds / 86400;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} dia${ago !== 1 ? "s" : ""}`;
  }
  interval = seconds / 3600;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} hora${ago !== 1 ? "s" : ""}`;
  }
  interval = seconds / 60;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} minuto${ago !== 1 ? "s" : ""}`;
  }
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `Hace ${ago} segundo ${ago !== 1 ? "s" : ""}`;
  }
  return "Hace un momento";
};

export const formatTime = (time) => {
  const formatTime = parseInt(time, 10);
  const hours = Math.floor(formatTime / 3600);
  const minutes = Math.floor((formatTime - hours * 3600) / 60);
  const seconds = formatTime - hours * 3600 - minutes * 60;
  if (hours < 10) {
    hours = `0${hours}`;
  }
  if (minutes < 10) {
    minutes = `0${minutes}`;
  }
  if (seconds < 10) {
    seconds = `0${seconds}`;
  }
  return `${hours > 0 ? `${hours}:` : ""}${minutes}:${seconds}`;
};

export const formatTimeToString = (time) => {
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
