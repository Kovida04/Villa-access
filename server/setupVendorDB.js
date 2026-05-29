const pool = require("./config/postgres");

const setupDB = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS vendor_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        vendor_id INTEGER REFERENCES users(id),
        status VARCHAR(50) DEFAULT 'pending',
        outcome VARCHAR(50) DEFAULT 'none',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(query);
    console.log("vendor_requests table created successfully.");
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    process.exit(0);
  }
};

setupDB();
