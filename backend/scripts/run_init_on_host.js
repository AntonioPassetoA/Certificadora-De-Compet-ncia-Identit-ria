const mysql = require("mysql2/promise");
const fs = require("fs");
require("dotenv").config();

async function run() {
  const sql = fs.readFileSync("./database/init.sql", "utf8");
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    multipleStatements: true,
  });
  console.log("Connected to host MySQL, executing init.sql...");
  try {
    const results = await conn.query(sql);
    console.log("Init executed, results:", results[0] ? "ok" : results);
  } catch (err) {
    console.error("Error executing init.sql:", err);
  } finally {
    await conn.end();
  }
}

run().catch((e) => console.error(e));
