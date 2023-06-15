import Verification from "../models/Verification";
import RecoverPassword from "../models/RecoverPassword";
import EditConfirmation from "../models/EditConfirmation";
import nodemailer from "nodemailer";
import randomize from "randomatic";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendVerificationEmail = async (username, email) => {
  const code = generateRandomCode();
  await new Verification({ email: email, code: code }).save();
  await transporter.sendMail({
    from: "Sidenoon <info@sidenoon.com>",
    to: email,
    subject: "Verifica tu cuenta",
    html: getVerificationEmail(username, code),
  });
};

export const sendRecoverPasswordEmail = async (username, email) => {
  const code = generateRandomCode();
  await new RecoverPassword({ email: email, code: code }).save();
  await transporter.sendMail({
    from: "Sidenoon <info@sidenoon.com>",
    to: email,
    subject: "Recupera tu contraseña",
    html: getRecoverPasswordEmail(username, code),
  });
};

export const sendEditConfirmationEmail = async (
  username,
  email,
  mode,
  newValue
) => {
  const code = generateRandomCode();
  await new EditConfirmation({
    email: email,
    mode: mode,
    ...(mode === "editEmail"
      ? { newEmail: newValue }
      : mode === "editPassword"
      ? { newPassword: newValue }
      : null),
    code: code,
  }).save();
  await transporter.sendMail({
    from: "Sidenoon <info@sidenoon.com>",
    to:
      mode === "editEmail" ? newValue : mode === "editPassword" ? email : null,
    subject: "Verifica tu edicion",
    html: getEditConfirmationEmail(username, code),
  });
};

const getVerificationEmail = (username, code) => {
  return `Hola <strong>${username}</strong>, para terminar la activacion de tu cuenta debes verificar tu correo
  <br>
  <br>
  Tu codigo de verificacion es <strong>${code}</strong> el cual expirara en 10 minutos
  <br>
  <i>¡No compartas este codigo con nadie!</i>`;
};

const getRecoverPasswordEmail = (username, code) => {
  return `Hola <strong>${username}</strong>, para recuperar tu contraseña debes verificar que eres tu
  <br>
  <br>
  Tu codigo de recuperacion es <strong>${code}</strong> el cual expirara en 10 minutos
  <br>
  <i>¡No compartas este codigo con nadie!</i>`;
};

const getEditConfirmationEmail = (username, code) => {
  return `Hola <strong>${username}</strong>, para confirmar la edicion debes verificar que eres tu
  <br>
  <br>
  Tu codigo de verificacion es <strong>${code}</strong> el cual expirara en 10 minutos
  <br>
  <i>¡No compartas este codigo con nadie!</i>`;
};

const generateRandomCode = () => {
  const code = randomize("*", 10);
  return code;
};
