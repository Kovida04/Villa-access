const pool = require("./config/postgres");

const setupRolesDB = async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS roles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
      );
    `;
    await pool.query(createTableQuery);
    console.log("Roles table created successfully.");

    const seedQuery = `
      INSERT INTO roles (name) VALUES 
      ('admin'), 
      ('user'), 
      ('family'), 
      ('vendor'), 
      ('visitors'), 
      ('guests'), 
      ('relatives')
      ON CONFLICT (name) DO NOTHING;
    `;
    await pool.query(seedQuery);
    console.log("Roles seeded successfully.");
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    process.exit(0);
  }
};

setupRolesDB();
