const { createUser, getUserByEmail, getRegisteredVendorCategories } = require("../models/userModel");
const driver = require("../config/neo4j");

const register = async (req, res) => {
  try {
    const { name, phone, email, role, password, category } = req.body;
    const user = await createUser(name, phone, email, role, password, category);

    const session = driver.session();
    
    if (role === 'vendor') {
      await session.run(
        `MERGE (r:Role {name: 'Vendor'})
         MERGE (c:Category {name: $category})
         MERGE (r)-[:HAS_CATEGORY]->(c)
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'vendor'
         MERGE (c)-[:HAS_VENDOR]->(u)`,
        { category: category || 'Uncategorized', id: user.id.toString(), name, phone, email }
      );
    } else if (role === 'family') {
      await session.run(
        `MERGE (r:Role {name: 'Family Member'})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'family'
         MERGE (r)-[:HAS_FAMILY]->(u)`,
        { id: user.id.toString(), name, phone, email }
      );
    } else {
      await session.run(
        `MERGE (r:Role {name: 'User'})
         MERGE (u:User {id: $id})
         SET u.name = $name, u.phone = $phone, u.email = $email, u.role = 'user'
         MERGE (r)-[:HAS_USER]->(u)`,
        { id: user.id.toString(), name, phone, email }
      );
    }
    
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

module.exports = { register, login, getCategories };
