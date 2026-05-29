const pool = require("./config/postgres");

const alterTable = async () => {
  try {
    await pool.query("ALTER TABLE users ADD COLUMN category VARCHAR(255);");
    console.log("Successfully added 'category' column to users table.");
  } catch (err) {
    console.error("Migration error (or column already exists):", err.message);
  } finally {
    process.exit(0);
  }
};

alterTable();
