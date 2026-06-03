require("dotenv").config();
const pool = require("./config/postgres");
const driver = require("./config/neo4j");

const runMigration = async () => {
  const session = driver.session();
  try {
    console.log("Starting DB Migration...");

    // 1. PostgreSQL Schema updates
    console.log("Updating PostgreSQL users table accessibility...");
    // Alter default value to 'premium'
    await pool.query("ALTER TABLE users ALTER COLUMN accessibility SET DEFAULT 'premium';");
    // Update existing values to 'premium' for non-admin, non-family users
    await pool.query("UPDATE users SET accessibility = 'premium' WHERE (role IN ('user', 'guests', 'visitors') OR accessibility = 'generic');");
    // Update admin users to 'confidential'
    await pool.query("UPDATE users SET accessibility = 'confidential' WHERE role = 'admin';");
    console.log("PostgreSQL update completed.");

    // 2. Clear old Neo4j accessibility and contact relationships to rebuild them cleanly
    console.log("Clearing old Neo4j nodes and relationships...");
    await session.run("MATCH ()-[r:HAS_ACCESSIBILITY|HAS_CONTACTED]->() DELETE r");
    await session.run("MATCH (a:Accessibility) DETACH DELETE a");
    console.log("Clearing completed.");

    // 3. Sync Users & Accessibility
    const usersRes = await pool.query("SELECT * FROM users");
    console.log(`Syncing ${usersRes.rows.length} users with Neo4j...`);

    for (let u of usersRes.rows) {
      const idStr = u.id.toString();
      const role = u.role || 'user';
      const accessibility = u.accessibility || 'premium';
      const name = u.name || '';
      const phone = u.phone || '';
      const email = u.email || '';

      const category = u.category || '';

      // Update User node properties
      await session.run(
        `MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = $role, u.category = $category, u.accessibility = $accessibility`,
        { id: idStr, name, phone, email, role, category, accessibility }
      );

      // Clean role relationships for this user to rebuild them
      await session.run(
        "MATCH (u:User {id: $id})-[rel:HAS_FAMILY|HAS_VENDOR|HAS_VISITORS|HAS_GUESTS|HAS_RELATIVES|HAS_USER|HAS_ADMIN]->() DELETE rel",
        { id: idStr }
      );

      // Create proper role relationship
      if (role === 'vendor') {
        const category = u.category || 'Uncategorized';
        await session.run(
          `MERGE (r:Role {name: 'Vendor'})
           MERGE (c:Category {name: $category})
           MERGE (r)-[:HAS_CATEGORY]->(c)
           MATCH (u:User {id: $id})
           MERGE (c)-[:HAS_VENDOR]->(u)`,
          { category, id: idStr }
        );
      } else if (role === 'family') {
        await session.run(
          `MERGE (r:Role {name: 'Family Member'})
           MATCH (u:User {id: $id})
           MERGE (r)-[:HAS_FAMILY]->(u)`,
          { id: idStr }
        );
      } else {
        const roleName = role.charAt(0).toUpperCase() + role.slice(1);
        const cleanRole = role.toLowerCase().replace(/[^a-z0-9]/g, '');
        const relationName = `HAS_${cleanRole.toUpperCase()}`;
        await session.run(
          `MERGE (r:Role {name: $roleName})
           MATCH (u:User {id: $id})
           MERGE (r)-[:${relationName}]->(u)`,
          { roleName, id: idStr }
        );
      }

      // Recreate Accessibility relationship
      await session.run(
        `MATCH (u:User {id: $id})
         MERGE (a:Accessibility {name: $accessibility})
         MERGE (u)-[:HAS_ACCESSIBILITY]->(a)`,
        { id: idStr, accessibility }
      );
    }
    console.log("Users and their accessibility synced in Neo4j.");

    // 4. Sync Contact Requests to HAS_CONTACTED relationships
    const contactsRes = await pool.query("SELECT * FROM vendor_requests WHERE status = 'approved'");
    console.log(`Syncing ${contactsRes.rows.length} approved vendor contacts to HAS_CONTACTED in Neo4j...`);

    for (let c of contactsRes.rows) {
      await session.run(
        `MATCH (u:User {id: $userId}), (v:User {id: $vendorId})
         MERGE (u)-[:HAS_CONTACTED]->(v)`,
        { userId: c.user_id.toString(), vendorId: c.vendor_id.toString() }
      );
    }
    console.log("Approved vendor contacts synced as HAS_CONTACTED.");
    console.log("Migration and database sync finished successfully!");

  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    await session.close();
    process.exit(0);
  }
};

runMigration();
