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
    let confidential = null;

    let role = null;
    let accessibility = 'generic';
    let isApproved = false;

    if (userId) {
      const userRes = await pool.query("SELECT role, accessibility FROM users WHERE id = $1", [userId]);
      if (userRes.rows.length > 0) {
        role = userRes.rows[0].role;
        accessibility = userRes.rows[0].accessibility || 'generic';

        // Retrieve approvals for this user
        const approvals = await getUserApprovals(userId);
        const hasSensitiveApproval = approvals.some(a => a.type === 'sensitive' && a.status === 'approved');
        const hasConfidentialApproval = approvals.some(a => a.type === 'confidential' && a.status === 'approved');

        // Access conditions:
        const hasPremiumAccess = (
          role === 'admin' ||
          role === 'visitors' ||
          role === 'guests' ||
          role === 'relatives' ||
          role === 'family' ||
          accessibility === 'premium' ||
          accessibility === 'sensitive' ||
          accessibility === 'confidential' ||
          hasSensitiveApproval ||
          hasConfidentialApproval
        );

        const hasSensitiveAccess = (
          role === 'admin' ||
          role === 'relatives' ||
          role === 'family' ||
          accessibility === 'sensitive' ||
          accessibility === 'confidential' ||
          hasSensitiveApproval
        );

        const hasConfidentialAccess = (
          role === 'admin' ||
          role === 'family' ||
          accessibility === 'confidential' ||
          hasConfidentialApproval
        );

        if (hasPremiumAccess) {
          premium = await Villa.findOne({ type: 'premium' });
        }

        if (hasSensitiveAccess) {
          sensitive = await Villa.findOne({ type: 'sensitive' });
        }

        if (hasConfidentialAccess) {
          confidential = await Villa.findOne({ type: 'confidential' });
        }

        res.json({
          generic: generic ? generic.data : null,
          premium: premium ? premium.data : null,
          sensitive: sensitive ? sensitive.data : null,
          confidential: confidential ? confidential.data : null,
          isApproved: hasSensitiveApproval, // legacy compatibility
          sensitiveStatus: approvals.find(a => a.type === 'sensitive')?.status || null,
          confidentialStatus: approvals.find(a => a.type === 'confidential')?.status || null,
          role
        });
        return;
      }
    }

    res.json({
      generic: generic ? generic.data : null,
      premium: null,
      sensitive: null,
      confidential: null,
      isApproved: false,
      role: null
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