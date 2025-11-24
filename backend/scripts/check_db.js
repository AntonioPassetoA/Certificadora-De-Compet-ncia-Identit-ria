const sequelize = require("../src/config/database");

async function run() {
  try {
    await sequelize.authenticate();
    console.log("Connected via Sequelize.");
    const [results] = await sequelize.query("SELECT DATABASE() as db;");
    console.log("DATABASE():", results[0].db);
    const [tables] = await sequelize.query("SHOW TABLES;");
    console.log(
      "Tables:",
      tables.map((r) => Object.values(r)[0])
    );
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await sequelize.close();
  }
}

run();
