export const formatNumber = (number) => {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const formatDate = (date, capitalize) => {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval;
  interval = seconds / 31104000;
  if (interval > 1) {
    const ago = formatNumber(Math.floor(interval));
    return `${ago} year${ago !== 1 ? "s" : ""} ago`;
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `${ago} month${ago !== 1 ? "s" : ""} ago`;
  }
  interval = seconds / 86400;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `${ago} day${ago !== 1 ? "s" : ""} ago`;
  }
  interval = seconds / 3600;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `${ago} hour${ago !== 1 ? "s" : ""} ago`;
  }
  interval = seconds / 60;
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `${ago} minute${ago !== 1 ? "s" : ""} ago`;
  }
  if (interval > 1) {
    const ago = Math.floor(interval);
    return `${ago} second${ago !== 1 ? "s" : ""} ago`;
  }
  return `${capitalize ? "J" : "j"}ust now`;
};

export const formatSize = (size) => {
  const sizes = [" B", " KB", " MB", " GB", " TB"];
  if (size == 0) {
    return "0B";
  }
  const number = parseInt(Math.floor(Math.log(size) / Math.log(1024)));
  return Math.round(size / Math.pow(1024, number), 2) + sizes[number];
};

export const checkImageFile = (mimetype) => {
  return mimetype.startsWith("image/");
};

export const checkVideoFile = (mimetype) => {
  return mimetype.startsWith("video/");
};

export const checkAudioFile = (mimetype) => {
  return mimetype.startsWith("audio/");
};
