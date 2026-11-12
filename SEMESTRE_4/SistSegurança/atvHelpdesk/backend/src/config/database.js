import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const variaveisObrigatorias = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME"
];

for (const variavel of variaveisObrigatorias) {
  if (process.env[variavel] === undefined) {
    throw new Error(
      `A variável ${variavel} não foi definida no arquivo .env.`
    );
  }
}

const porta = Number(process.env.DB_PORT);

if (
  !Number.isInteger(porta) ||
  porta <= 0 ||
  porta > 65535
) {
  throw new Error("A porta do banco de dados é inválida.");
}

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: porta,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
