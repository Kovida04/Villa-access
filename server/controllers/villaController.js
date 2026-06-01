const mongoose = require("mongoose");
const { getUserApprovals } = require("../models/approvalModel");
const pool = require("../config/postgres");

const VillaSchema = new mongoose.Schema({
  type: String,
  data: Object,
});

const Villa = mongoose.model("Villa", VillaSchema);

const getVillaData = async (req, res) => {
  try {
    const userId = req.headers.userid;
    
    const generic = await Villa.findOne({ type: 'generic' });
    let premium = null;
    let sensitive = null;

    let role = null;
    let accessibility = 'generic';
    let isApproved = false;

    if (userId) {
      const userRes = await pool.query("SELECT role, accessibility FROM users WHERE id = $1", [userId]);
      if (userRes.rows.length > 0) {
        role = userRes.rows[0].role;
        accessibility = userRes.rows[0].accessibility || 'generic';

        if (role === 'admin') {
          isApproved = true;
        } else {
          const approvals = await getUserApprovals(userId);
          const sensitiveApproval = approvals.find(a => a.type === 'sensitive' && a.status === 'approved');
          if (sensitiveApproval) {
            isApproved = true;
          }
        }

        const hasPremiumAccess = (
          role === 'admin' ||
          role === 'visitors' ||
          role === 'guests' ||
          role === 'relatives' ||
          accessibility === 'premium' ||
          accessibility === 'sensitive' ||
          isApproved
        );

        const hasSensitiveAccess = (
          role === 'admin' ||
          role === 'relatives' ||
          accessibility === 'sensitive' ||
          isApproved
        );

        if (hasPremiumAccess) {
          premium = await Villa.findOne({ type: 'premium' });
        }

        if (hasSensitiveAccess) {
          sensitive = await Villa.findOne({ type: 'sensitive' });
        }
      }
    }

    res.json({
      generic: generic ? generic.data : null,
      premium: premium ? premium.data : null,
      sensitive: sensitive ? sensitive.data : null,
      isApproved,
      role
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getRawVillaData = async (req, res) => {
  try {
    const { type } = req.params;
    const data = await Villa.findOne({ type });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateVillaData = async (req, res) => {
  try {
    const { type } = req.params;
    const { data } = req.body;
    const updated = await Villa.findOneAndUpdate({ type }, { data }, { new: true, upsert: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getVillaData, getRawVillaData, updateVillaData };