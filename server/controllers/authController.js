const { createUser, getUserByEmail, getRegisteredVendorCategories, getRoles, createRole, getAllUsers, updateUser, deleteUser } = require("../models/userModel");
const { createRequest } = require("../models/approvalModel");
const driver = require("../config/neo4j");
const pool = require("../config/postgres");

const register = async (req, res) => {
  try {
    const { name, phone, email, role, password, category, accessibility = 'premium', isNamePrivate = false, isEmailPrivate = false, isPhonePrivate = false } = req.body;
    const user = await createUser(name, phone, email, role, password, category, accessibility, isNamePrivate, isEmailPrivate, isPhonePrivate);

    const session = driver.session();
    
    if (role === 'vendor') {
      await session.run(
        `MERGE (r:Role {name: 'Vendor'})
         MERGE (c:Category {name: $category})
         MERGE (r)-[:HAS_CATEGORY]->(c)
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'vendor', u.category = $category, u.accessibility = $accessibility
         MERGE (c)-[:HAS_VENDOR]->(u)`,
        { category: category || 'Uncategorized', id: user.id.toString(), name, phone, email, accessibility }
      );
    } else if (role === 'family') {
      await session.run(
        `MERGE (r:Role {name: 'Family Member'})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'family', u.accessibility = $accessibility
         MERGE (r)-[:HAS_FAMILY]->(u)`,
        { id: user.id.toString(), name, phone, email, accessibility }
      );
    } else {
      const roleName = role.charAt(0).toUpperCase() + role.slice(1);
      const cleanRole = role.toLowerCase().replace(/[^a-z0-9]/g, '');
      const relationName = `HAS_${cleanRole.toUpperCase()}`;
      await session.run(
        `MERGE (r:Role {name: $roleName})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = $role, u.accessibility = $accessibility
         MERGE (r)-[:${relationName}]->(u)`,
        { roleName, id: user.id.toString(), name, phone, email, role, accessibility }
      );
    }

    // Merge Accessibility Relationship
    await session.run(
      `MATCH (u:User {id: $id})
       MERGE (a:Accessibility {name: $accessibility})
       MERGE (u)-[:HAS_ACCESSIBILITY]->(a)`,
      { id: user.id.toString(), accessibility }
    );
    
    await session.close();
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await getUserByEmail(email);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    if (user.password !== password) {
      return res.status(401).json({ error: "Invalid password" });
    }
    
    await pool.query("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1", [user.id]);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const defaultCategories = ["Electrical", "Plumbing", "HVAC", "Interiors", "Security"];
    const dbCategories = await getRegisteredVendorCategories();
    const uniqueCategories = Array.from(new Set([...defaultCategories, ...dbCategories]));
    const finalCategories = [...uniqueCategories, "Other"];
    res.json(finalCategories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRolesList = async (req, res) => {
  try {
    const roles = await getRoles();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addRole = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Role name is required" });
    }
    const role = await createRole(name);
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const adminCreateUser = async (req, res) => {
  try {
    const { name, phone, email, role, password, category, accessibility = 'premium', isNamePrivate = false, isEmailPrivate = false, isPhonePrivate = false } = req.body;
    const user = await createUser(name, phone, email, role, password, category, accessibility, isNamePrivate, isEmailPrivate, isPhonePrivate);

    const session = driver.session();
    
    if (role === 'vendor') {
      await session.run(
        `MERGE (r:Role {name: 'Vendor'})
         MERGE (c:Category {name: $category})
         MERGE (r)-[:HAS_CATEGORY]->(c)
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'vendor', u.category = $category, u.accessibility = $accessibility
         MERGE (c)-[:HAS_VENDOR]->(u)`,
        { category: category || 'Uncategorized', id: user.id.toString(), name, phone, email, accessibility }
      );
    } else if (role === 'family') {
      await session.run(
        `MERGE (r:Role {name: 'Family Member'})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'family', u.accessibility = $accessibility
         MERGE (r)-[:HAS_FAMILY]->(u)`,
        { id: user.id.toString(), name, phone, email, accessibility }
      );
    } else {
      const roleName = role.charAt(0).toUpperCase() + role.slice(1);
      const cleanRole = role.toLowerCase().replace(/[^a-z0-9]/g, '');
      const relationName = `HAS_${cleanRole.toUpperCase()}`;
      await session.run(
        `MERGE (r:Role {name: $roleName})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = $role, u.accessibility = $accessibility
         MERGE (r)-[:${relationName}]->(u)`,
        { roleName, id: user.id.toString(), name, phone, email, role, accessibility }
      );
    }

    // Merge Accessibility Relationship
    await session.run(
      `MATCH (u:User {id: $id})
       MERGE (a:Accessibility {name: $accessibility})
       MERGE (u)-[:HAS_ACCESSIBILITY]->(a)`,
      { id: user.id.toString(), accessibility }
    );
    
    await session.close();
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // Create password reset approval request
    await createRequest(user.id, "password_reset");
    res.json({ message: "Password reset request sent to admin successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const editUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, role, category, accessibility, password, isNamePrivate = false, isEmailPrivate = false, isPhonePrivate = false } = req.body;
    const updatedUser = await updateUser(id, name, phone, email, role, category, accessibility, password, isNamePrivate, isEmailPrivate, isPhonePrivate);

    // Sync changes to Neo4j
    const session = driver.session();
    
    // Update basic user properties
    await session.run(
      "MATCH (u:User {id: $id}) SET u.name = $name, u.phone = $phone, u.email = $email, u.role = $role, u.category = $category, u.accessibility = $accessibility",
      { id: id.toString(), name, phone, email, role, category: category || '', accessibility }
    );

    // Clean old role relationships
    await session.run(
      "MATCH (u:User {id: $id})-[rel:HAS_FAMILY|HAS_VENDOR|HAS_VISITORS|HAS_GUESTS|HAS_RELATIVES|HAS_USER|HAS_ADMIN]->() DELETE rel",
      { id: id.toString() }
    );

    // Recreate role relationships
    if (role === 'vendor') {
      await session.run(
        `MERGE (r:Role {name: 'Vendor'})
         MERGE (c:Category {name: $category})
         MERGE (r)-[:HAS_CATEGORY]->(c)
         MATCH (u:User {id: $id})
         MERGE (c)-[:HAS_VENDOR]->(u)`,
        { category: category || 'Uncategorized', id: id.toString() }
      );
    } else if (role === 'family') {
      await session.run(
        `MERGE (r:Role {name: 'Family Member'})
         MATCH (u:User {id: $id})
         MERGE (r)-[:HAS_FAMILY]->(u)`,
        { id: id.toString() }
      );
    } else {
      const roleName = role.charAt(0).toUpperCase() + role.slice(1);
      const cleanRole = role.toLowerCase().replace(/[^a-z0-9]/g, '');
      const relationName = `HAS_${cleanRole.toUpperCase()}`;
      await session.run(
        `MERGE (r:Role {name: $roleName})
         MATCH (u:User {id: $id})
         MERGE (r)-[:${relationName}]->(u)`,
        { roleName, id: id.toString() }
      );
    }

    // Clean and recreate Accessibility relationship
    await session.run(
      "MATCH (u:User {id: $id})-[rel:HAS_ACCESSIBILITY]->() DELETE rel",
      { id: id.toString() }
    );
    await session.run(
      `MATCH (u:User {id: $id})
       MERGE (a:Accessibility {name: $accessibility})
       MERGE (u)-[:HAS_ACCESSIBILITY]->(a)`,
      { id: id.toString(), accessibility }
    );
    
    await session.close();
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const removeUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteUser(id);

    // Sync to Neo4j
    const session = driver.session();
    await session.run("MATCH (u:User {id: $id}) DETACH DELETE u", { id: id.toString() });
    await session.close();

    res.json(deleted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getActivityStats = async (req, res) => {
  try {
    const regRes = await pool.query(`
      SELECT TO_CHAR(created_at, 'YYYY-MM-DD') as date, COUNT(*)::integer as count 
      FROM users 
      WHERE created_at >= NOW() - INTERVAL '7 days' 
      GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
      ORDER BY date ASC
    `);
    
    const loginRes = await pool.query(`
      SELECT TO_CHAR(last_login, 'YYYY-MM-DD') as date, COUNT(*)::integer as count 
      FROM users 
      WHERE last_login >= NOW() - INTERVAL '7 days' 
      GROUP BY TO_CHAR(last_login, 'YYYY-MM-DD') 
      ORDER BY date ASC
    `);

    res.json({
      registrations: regRes.rows,
      logins: loginRes.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const adminResetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: "Password is required" });
    }
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [password, id]);
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { register, login, getCategories, getRolesList, addRole, adminCreateUser, forgotPassword, getUsers, editUser, removeUser, getActivityStats, adminResetPassword };

