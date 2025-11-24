const mysql = require("mysql2/promise");
require("dotenv").config();

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "oficinas_db",
  });

  console.log(
    "Connected via mysql2 as",
    conn.config.user,
    "@",
    conn.config.host,
    "db:",
    conn.config.database
  );
  const [dbRow] = await conn.query("SELECT DATABASE() as db");
  console.log("DATABASE():", dbRow[0].db);
  const [tables] = await conn.query("SHOW TABLES");
  console.log("RAW SHOW TABLES result:", tables);
  try {
    const [count] = await conn.query("SELECT COUNT(*) as cnt FROM users");
    console.log("users count:", count[0].cnt);
  } catch (err) {
    console.error("Error selecting from users:", err);
  }

  await conn.end();
}

run().catch((err) => console.error(err));
