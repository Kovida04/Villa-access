require("dotenv").config();
const { Pool } = require("pg");

const adminPool = new Pool({
  user: process.env.PG_USER || "postgres",
  host: process.env.PG_HOST || "localhost",
  password: process.env.PG_PASSWORD || "Kovida@04",
  port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
  database: "postgres"
});

const targetDb = "villa_access_polyglot";

const initialize = async () => {
  try {
    console.log("Connecting to PostgreSQL default database...");
    const res = await adminPool.query("SELECT 1 FROM pg_database WHERE datname = $1", [targetDb]);
    if (res.rows.length === 0) {
      console.log(`Database "${targetDb}" does not exist. Creating...`);
      await adminPool.query(`CREATE DATABASE ${targetDb};`);
      console.log(`Database "${targetDb}" created successfully.`);
    } else {
      console.log(`Database "${targetDb}" already exists.`);
    }
  } catch (err) {
    console.error("Error creating database:", err.message);
  } finally {
    await adminPool.end();
  }

  // Connect to the new database to create tables
  const dbPool = new Pool({
    user: process.env.PG_USER || "postgres",
    host: process.env.PG_HOST || "localhost",
    password: process.env.PG_PASSWORD || "Kovida@04",
    port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
    database: targetDb
  });

  try {
    console.log("Connecting to target database to create tables...");

    // 1. Create Users Table
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        category VARCHAR(255) DEFAULT NULL,
        accessibility VARCHAR(255) DEFAULT 'premium',
        is_name_private BOOLEAN DEFAULT FALSE,
        is_email_private BOOLEAN DEFAULT FALSE,
        is_phone_private BOOLEAN DEFAULT FALSE,
        last_login TIMESTAMP DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Users table created or verified.");

    // 2. Create Roles Table
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
      );
    `);
    console.log("Roles table created or verified.");

    // 3. Create Approvals Table
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS approvals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(255) NOT NULL,
        status VARCHAR(255) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Approvals table created or verified.");

    // 4. Create Vendor Requests Table
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS vendor_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        vendor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(50) DEFAULT 'pending',
        outcome VARCHAR(50) DEFAULT 'none',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Vendor Requests table created or verified.");

    // 5. Create Logs Table
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        action VARCHAR(255) NOT NULL,
        info_type VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Logs table created or verified.");

    // Seed default roles
    await dbPool.query(`
      INSERT INTO roles (name) VALUES 
      ('admin'), 
      ('user'), 
      ('family'), 
      ('vendor'), 
      ('visitors'), 
      ('guests'), 
      ('relatives')
      ON CONFLICT (name) DO NOTHING;
    `);
    console.log("Roles seeded successfully.");

    // Create default admin user if not exists
    const adminCheck = await dbPool.query("SELECT * FROM users WHERE phone = 'admin'");
    if (adminCheck.rows.length === 0) {
      await dbPool.query(
        `INSERT INTO users (name, phone, email, role, password, accessibility) 
         VALUES ('Admin', 'admin', 'admin@admin.com', 'admin', 'admin', 'confidential')`
      );
      console.log("Default admin user created (admin / admin).");
    } else {
      console.log("Default admin user already exists.");
    }

    console.log("Database schema setup complete!");
  } catch (err) {
    console.error("Error setting up database schema:", err.message);
  } finally {
    await dbPool.end();
  }
};

initialize();
