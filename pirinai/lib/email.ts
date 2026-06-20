import nodemailer from "nodemailer"

function createTransporter() {
  const port = Number(process.env.SMTP_PORT ?? "587")
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export async function sendContactReply({
  to,
  toName,
  replyBody,
  originalMessage,
  originalName,
}: {
  to: string
  toName: string
  replyBody: string
  originalMessage: string
  originalName: string
}) {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER
  const transporter = createTransporter()

  const htmlBody = replyBody
    .split("\n")
    .map((line) => `<p style="margin:0 0 12px">${line || "&nbsp;"}</p>`)
    .join("")

  const htmlOriginal = originalMessage
    .split("\n")
    .map((line) => `<p style="margin:0 0 8px;color:#888">${line || "&nbsp;"}</p>`)
    .join("")

  await transporter.sendMail({
    from: `"Pirinai" <${from}>`,
    to: `"${toName}" <${to}>`,
    subject: "Re: Tu mensaje a Pirinai",
    text: `Hola ${originalName},\n\n${replyBody}\n\n---\nTu mensaje original:\n${originalMessage}\n\n— Equipo Pirinai · pirinai.com`,
    html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 20px">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08)">
        <!-- Header -->
        <tr>
          <td style="background:#0a0a0f;padding:28px 36px">
            <p style="margin:0;color:#fff;font-size:18px;font-weight:600;letter-spacing:-.3px">Pirinai</p>
            <p style="margin:4px 0 0;color:rgba(255,255,255,.5);font-size:12px">Servicios de IA desde Andorra</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px">
            <p style="margin:0 0 20px;font-size:15px;color:#111">Hola <strong>${originalName}</strong>,</p>
            <div style="font-size:15px;color:#333;line-height:1.7">${htmlBody}</div>
            <!-- Divider -->
            <hr style="border:none;border-top:1px solid #eee;margin:32px 0" />
            <p style="margin:0 0 12px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#999">Tu mensaje original</p>
            <div style="font-size:13px;line-height:1.6;padding:16px;background:#f9f9f9;border-radius:8px;border-left:3px solid #ddd">${htmlOriginal}</div>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 36px;background:#fafafa;border-top:1px solid #eee">
            <p style="margin:0;font-size:12px;color:#aaa">
              — Equipo Pirinai · <a href="https://pirinai.com" style="color:#888;text-decoration:none">pirinai.com</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  })
}
