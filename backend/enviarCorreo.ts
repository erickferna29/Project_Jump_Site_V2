import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function enviarCorreoRecuperacion(destino: string, link: string) {
  await transporter.sendMail({
    from: `"Diversiones Case" <${process.env.GMAIL_USER}>`,
    to: destino,
    subject: "Recupera tu contraseña",
    html: `
      <p>Recibimos una solicitud para cambiar tu contraseña.</p>
      <p><a href="${link}">Cambiar contraseña</a></p>
      <p>El enlace vence en 1 hora. Si no lo pediste, ignora este correo.</p>
    `,
  });
}