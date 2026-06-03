const { createRequest, getPendingRequests, getPastRequests, updateRequestStatus } = require("../models/approvalModel");
const driver = require("../config/neo4j");

const requestAccess = async (req, res) => {
  try {
    const userId = req.headers.userid;
    const { type = "sensitive" } = req.body;
    
    await createRequest(userId, type);

    const session = driver.session();
    await session.run(
      "MERGE (u:User {id:$id}) MERGE (v:Villa {name: 'Villa'}) MERGE (u)-[:REQUESTED {type: $type}]->(v)",
      { id: userId.toString(), type }
    );
    await session.close();

    res.json({ message: "Request sent successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getRequests = async (req, res) => {
  try {
    const requests = await getPendingRequests();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getPastAccessRequests = async (req, res) => {
  try {
    const requests = await getPastRequests();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const reviewRequest = async (req, res) => {
  try {
    const adminId = req.headers.userid;
    const { requestId, userId, status } = req.body;
    
    const updated = await updateRequestStatus(requestId, status);
    const type = updated ? updated.type : "sensitive";

    const session = driver.session();
    if (status === "approved") {
      await session.run(
        "MERGE (admin:User {id:$adminId}) MERGE (user:User {id:$userId}) MERGE (admin)-[:APPROVED {type: $type}]->(user)",
        { adminId: adminId.toString(), userId: userId.toString(), type }
      );
    } else {
      await session.run(
        "MERGE (admin:User {id:$adminId}) MERGE (user:User {id:$userId}) MERGE (admin)-[:REJECTED {type: $type}]->(user)",
        { adminId: adminId.toString(), userId: userId.toString(), type }
      );
    }
    await session.close();

    res.json({ message: `Request ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getGraphData = async (req, res) => {
  try {
    const session = driver.session();
    const result = await session.run("MATCH (n)-[r]->(m) RETURN n, r, m");
    await session.close();

    const nodes = [];
    const links = [];
    const nodeIds = new Set();

    result.records.forEach(record => {
      const n = record.get('n');
      const m = record.get('m');
      const r = record.get('r');

      if (!nodeIds.has(n.identity.toNumber())) {
        nodes.push({ id: n.identity.toNumber(), label: n.labels[0], properties: n.properties });
        nodeIds.add(n.identity.toNumber());
      }
      if (!nodeIds.has(m.identity.toNumber())) {
        nodes.push({ id: m.identity.toNumber(), label: m.labels[0], properties: m.properties });
        nodeIds.add(m.identity.toNumber());
      }

      links.push({
        source: n.identity.toNumber(),
        target: m.identity.toNumber(),
        label: r.type
      });
    });

    res.json({ nodes, links });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { requestAccess, getRequests, getPastAccessRequests, reviewRequest, getGraphData };
