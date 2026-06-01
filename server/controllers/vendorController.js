const { getVendors, createVendorRequest, getPendingVendorRequests, getPastVendorRequests, updateVendorRequestStatus, updateVendorRequestOutcome, getUserApprovedVendors } = require("../models/vendorModel");
const driver = require("../config/neo4j");

const listVendors = async (req, res) => {
  try {
    const vendors = await getVendors();
    res.json(vendors);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const requestContact = async (req, res) => {
  try {
    const userId = req.headers.userid;
    const { vendorId } = req.body;
    await createVendorRequest(userId, vendorId);

    const session = driver.session();
    await session.run(
      "MATCH (u:User {id: $userId}), (v:User {id: $vendorId}) MERGE (u)-[:WANTS_TO_CONTACT]->(v)",
      { userId: userId.toString(), vendorId: vendorId.toString() }
    );
    await session.close();

    res.json({ message: "Contact requested." });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getAdminPendingRequests = async (req, res) => {
  try {
    const requests = await getPendingVendorRequests();
    res.json(requests);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getAdminPastRequests = async (req, res) => {
  try {
    const requests = await getPastVendorRequests();
    res.json(requests);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const reviewContactRequest = async (req, res) => {
  try {
    const adminId = req.headers.userid;
    const { requestId, userId, vendorId, status } = req.body;
    
    await updateVendorRequestStatus(requestId, status);

    const session = driver.session();
    if (status === "approved") {
      await session.run(
        `MATCH (a:User {id: $adminId}), (u:User {id: $userId}), (v:User {id: $vendorId}) 
         MERGE (a)-[:APPROVED_CONTACT]->(u)
         MERGE (u)-[:CAN_CONTACT]->(v)`,
        { adminId: adminId.toString(), userId: userId.toString(), vendorId: vendorId.toString() }
      );
    }
    await session.close();

    res.json({ message: `Request ${status}` });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const getMyContacts = async (req, res) => {
  try {
    const userId = req.headers.userid;
    const contacts = await getUserApprovedVendors(userId);
    res.json(contacts);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const updateOutcome = async (req, res) => {
  try {
    const userId = req.headers.userid;
    const { requestId, vendorId, outcome } = req.body;
    
    await updateVendorRequestOutcome(requestId, outcome);

    const session = driver.session();
    if (outcome === 'successful') {
      await session.run(
        "MATCH (u:User {id: $userId}), (v:User {id: $vendorId}) MERGE (u)-[:CONTRACTED_WITH]->(v)",
        { userId: userId.toString(), vendorId: vendorId.toString() }
      );
    } else if (outcome === 'unsuccessful') {
      await session.run(
        "MATCH (u:User {id: $userId}), (v:User {id: $vendorId}) MERGE (u)-[:FAILED_CONTRACT]->(v)",
        { userId: userId.toString(), vendorId: vendorId.toString() }
      );
    }
    await session.close();

    res.json({ message: "Outcome updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { listVendors, requestContact, getAdminPendingRequests, getAdminPastRequests, reviewContactRequest, getMyContacts, updateOutcome };
