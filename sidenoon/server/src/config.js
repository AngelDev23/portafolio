import axios from "axios";

axios.defaults.baseURL = process.env.API_URL;

export const adminUser = {
  username: process.env.ADMIN_USERNAME,
  email: process.env.ADMIN_EMAIL,
  phone: process.env.ADMIN_PHONE,
  password: process.env.ADMIN_PASSWORD,
  roles: ["ADMIN"],
  verificated: true,
};
