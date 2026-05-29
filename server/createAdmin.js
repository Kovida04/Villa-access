const pool = require("./config/postgres");

const createAdmin = async () => {
  try {
    // Check if admin already exists
    const check = await pool.query("SELECT * FROM users WHERE phone = 'admin'");
    
    if (check.rows.length === 0) {
      // Insert default admin
      await pool.query(
        "INSERT INTO users (name, phone, role, password) VALUES ($1, $2, $3, $4)",
        ["Admin", "admin", "admin", "admin"]
      );
      console.log("Success! Default admin user created.");
    } else {
      console.log("Admin user already exists.");
    }
  } catch (err) {
    console.error("Error creating admin:", err.message);
  } finally {
    process.exit(0);
  }
};

createAdmin();
