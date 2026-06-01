const pool = require("../config/postgres");

const createUser = async (name, phone, email, role, password, category = null, accessibility = 'generic') => {
  const result = await pool.query(
    "INSERT INTO users(name, phone, email, role, password, category, accessibility) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
    [name, phone, email, role, password, category, accessibility]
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

const getRoles = async () => {
  const result = await pool.query("SELECT * FROM roles ORDER BY name ASC");
  return result.rows;
};

const createRole = async (name) => {
  const result = await pool.query(
    "INSERT INTO roles (name) VALUES ($1) RETURNING *",
    [name.toLowerCase()]
  );
  return result.rows[0];
};

const getAllUsers = async () => {
  const result = await pool.query("SELECT id, name, phone, email, role, category, accessibility FROM users ORDER BY name ASC");
  return result.rows;
};

const updateUser = async (id, name, phone, email, role, category, accessibility, password = null) => {
  let query = "";
  let params = [];
  if (password) {
    query = "UPDATE users SET name = $1, phone = $2, email = $3, role = $4, category = $5, accessibility = $6, password = $7 WHERE id = $8 RETURNING *";
    params = [name, phone, email, role, category, accessibility, password, id];
  } else {
    query = "UPDATE users SET name = $1, phone = $2, email = $3, role = $4, category = $5, accessibility = $6 WHERE id = $7 RETURNING *";
    params = [name, phone, email, role, category, accessibility, id];
  }
  const result = await pool.query(query, params);
  return result.rows[0];
};

const deleteUser = async (id) => {
  await pool.query("DELETE FROM vendor_requests WHERE user_id = $1 OR vendor_id = $1", [id]);
  await pool.query("DELETE FROM approvals WHERE user_id = $1", [id]);
  const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
};

module.exports = { createUser, getUserByEmail, getRegisteredVendorCategories, getRoles, createRole, getAllUsers, updateUser, deleteUser };

