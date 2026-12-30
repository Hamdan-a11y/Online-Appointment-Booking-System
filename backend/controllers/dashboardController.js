const db = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const [[{ total_customers }]] = await db.query(
      "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'"
    );
    const [[{ total_providers }]] = await db.query(
      'SELECT COUNT(*) AS total_providers FROM providers WHERE status = 1'
    );
    const [byStatus] = await db.query(
      'SELECT status, COUNT(*) AS count FROM appointments GROUP BY status'
    );
    const [[{ total_revenue }]] = await db.query(
      `SELECT COALESCE(SUM(s.price), 0) AS total_revenue
       FROM appointments a
       INNER JOIN services s ON a.service_id = s.id
       WHERE a.status IN ('confirmed', 'completed')`
    );

    res.json({ total_customers, total_providers, byStatus, total_revenue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
};