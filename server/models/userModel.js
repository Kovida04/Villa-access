const pool = require("../config/postgres");

const createUser = async (name, phone, email, role, password, category = null) => {
  const result = await pool.query(
    "INSERT INTO users(name, phone, email, role, password, category) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
    [name, phone, email, role, password, category]
  );
  return result.rows[0];
};

const getUserByEmail = async (email) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
};

const getRegisteredVendorCategories = async () => {
  const result = await pool.query(
    "SELECT DISTINCT category FROM users WHERE role = 'vendor' AND category IS NOT NULL AND category != ''"
  );
  return result.rows.map(row => row.category);
};

module.exports = { createUser, getUserByEmail, getRegisteredVendorCategories };
