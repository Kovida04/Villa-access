const pool = require("../config/postgres");

const logEvent = async (userId, action, type) => {
  await pool.query(
    "INSERT INTO logs(user_id, action, info_type) VALUES($1,$2,$3)",
    [userId, action, type]
  );
};

module.exports = { logEvent };
