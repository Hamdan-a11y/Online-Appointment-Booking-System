const db =  require('../config/db');

exports.getAllProviders = async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT providers.id, providers.specialization, providers.experience, users.name AS user_name
         FROM providers
         INNER JOIN users ON providers.user_id = users.id
         WHERE providers.status = 1`
      );
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch providers' });
    }
  };
  
  exports.getProviderById = async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT providers.id, providers.specialization, providers.experience, users.name AS user_name
         FROM providers
         INNER JOIN users ON providers.user_id = users.id
         WHERE providers.id = ? AND providers.status = 1`,
        [req.params.id]
      );
      if (rows.length === 0) return res.status(404).json({ error: 'provider not found' });
      res.json(rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch provider' });
    }
  };