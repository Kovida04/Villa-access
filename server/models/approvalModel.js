const pool = require("../config/postgres");

const createRequest = async (userId, type) => {
  return await pool.query(
    "INSERT INTO approvals(user_id, type, status) VALUES($1,$2,'pending')",
    [userId, type]
  );
};

const getPendingRequests = async () => {
  const result = await pool.query("SELECT a.id, a.user_id, a.type, a.status, a.created_at, u.name, u.phone FROM approvals a JOIN users u ON a.user_id = u.id WHERE a.status = 'pending'");
  return result.rows;
};

const getPastRequests = async () => {
  const result = await pool.query("SELECT a.id, a.user_id, a.type, a.status, a.created_at, u.name, u.phone FROM approvals a JOIN users u ON a.user_id = u.id WHERE a.status != 'pending' ORDER BY a.created_at DESC");
  return result.rows;
};

const updateRequestStatus = async (id, status) => {
  const result = await pool.query("UPDATE approvals SET status = $1 WHERE id = $2 RETURNING *", [status, id]);
  return result.rows[0];
};

const getUserApprovals = async (userId) => {
  const result = await pool.query("SELECT * FROM approvals WHERE user_id = $1", [userId]);
  return result.rows;
};

module.exports = { createRequest, getPendingRequests, getPastRequests, updateRequestStatus, getUserApprovals };
