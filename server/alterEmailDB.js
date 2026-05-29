const pool = require("./config/postgres");

const alterTable = async () => {
  try {
    // Add email column
    await pool.query("ALTER TABLE users ADD COLUMN email VARCHAR(255);");
    console.log("Added email column.");
    
    // Update existing default admin to have an email
    await pool.query("UPDATE users SET email = 'admin@admin.com' WHERE role = 'admin'");
    console.log("Updated admin email.");
  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    process.exit(0);
  }
};

alterTable();
