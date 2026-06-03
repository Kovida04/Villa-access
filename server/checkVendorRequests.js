require("dotenv").config();
const pool = require("./config/postgres");

const check = async () => {
  try {
    const res = await pool.query("SELECT * FROM vendor_requests");
    console.log("Vendor Requests in Postgres:");
    console.log(res.rows);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
};

check();
