const pool = require("../config/postgres");

const getVendors = async () => {
  const res = await pool.query("SELECT id, name, category, phone, email, role, is_name_private, is_email_private, is_phone_private FROM users WHERE role = 'vendor'");
  return res.rows;
};

const createVendorRequest = async (userId, vendorId) => {
  const res = await pool.query(
    "INSERT INTO vendor_requests (user_id, vendor_id) VALUES ($1, $2) RETURNING *",
    [userId, vendorId]
  );
  return res.rows[0];
};

const getPendingVendorRequests = async () => {
  const res = await pool.query(`
    SELECT r.id, r.user_id, r.vendor_id, r.status, r.created_at, u.name as user_name, v.name as vendor_name 
    FROM vendor_requests r
    JOIN users u ON r.user_id = u.id
    JOIN users v ON r.vendor_id = v.id
    WHERE r.status = 'pending'
  `);
  return res.rows;
};

const getPastVendorRequests = async () => {
  const res = await pool.query(`
    SELECT r.id, r.user_id, r.vendor_id, r.status, r.outcome, r.created_at, u.name as user_name, v.name as vendor_name 
    FROM vendor_requests r
    JOIN users u ON r.user_id = u.id
    JOIN users v ON r.vendor_id = v.id
    WHERE r.status != 'pending'
    ORDER BY r.created_at DESC
  `);
  return res.rows;
};

const updateVendorRequestStatus = async (id, status) => {
  const res = await pool.query(
    "UPDATE vendor_requests SET status = $1 WHERE id = $2 RETURNING *",
    [status, id]
  );
  return res.rows[0];
};

const updateVendorRequestOutcome = async (id, outcome) => {
  const res = await pool.query(
    "UPDATE vendor_requests SET outcome = $1 WHERE id = $2 RETURNING *",
    [outcome, id]
  );
  return res.rows[0];
};

const getUserApprovedVendors = async (userId) => {
  const res = await pool.query(`
    SELECT r.id as request_id, r.outcome, v.id as vendor_id, v.name, v.category, v.phone, v.email, v.is_name_private, v.is_email_private, v.is_phone_private
    FROM vendor_requests r
    JOIN users v ON r.vendor_id = v.id
    WHERE r.user_id = $1 AND r.status = 'approved'
  `, [userId]);
  return res.rows;
};

module.exports = { getVendors, createVendorRequest, getPendingVendorRequests, getPastVendorRequests, updateVendorRequestStatus, updateVendorRequestOutcome, getUserApprovedVendors };
