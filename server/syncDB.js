require("dotenv").config();
const pool = require("./config/postgres");
const driver = require("./config/neo4j");


const syncDB = async () => {
  try {
    // 1. Add created_at to approvals
    await pool.query("ALTER TABLE approvals ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;").catch(e => console.log("Column might already exist", e.message));
    await pool.query("ALTER TABLE users ADD COLUMN is_name_private BOOLEAN DEFAULT FALSE;").catch(e => console.log("is_name_private column might already exist", e.message));
    await pool.query("ALTER TABLE users ADD COLUMN is_email_private BOOLEAN DEFAULT FALSE;").catch(e => console.log("is_email_private column might already exist", e.message));
    await pool.query("ALTER TABLE users ADD COLUMN is_phone_private BOOLEAN DEFAULT FALSE;").catch(e => console.log("is_phone_private column might already exist", e.message));
    console.log("Approvals table and users privacy columns updated.");

    // 2. Sync Neo4j Users
    const users = await pool.query("SELECT * FROM users");
    const session = driver.session();

    for (let u of users.rows) {
      await session.run(
        `MERGE (user:User {id: $id})
         SET user.name = $name, user.phone = $phone, user.email = $email, user.role = $role`,
        { id: u.id.toString(), name: u.name, phone: u.phone, email: u.email, role: u.role }
      );
    }
    await session.close();
    console.log("Neo4j users synced.");

  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    process.exit(0);
  }
};

syncDB();
