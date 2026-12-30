const db = require('../config/db');

exports.getAllServices = async (req, res) => {
    try {
        const[rows] = await db.query('SELECT id, service_name, description, duration, price FROM services WHERE status=1');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch services'});
    }
};
exports.getServiceById = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, service_name, description, duration, price FROM services WHERE id=?',
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Service not found' 
            });
        }
        res.json(rows[0]);
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch service '});
    }
};

exports.createService = async (req, res) => {
    try {
      const { service_name, description, duration, price } = req.body;
      if (!service_name || !description || !duration || !price) {
        return res.status(400).json({ error: 'service_name, description, duration and price are required' });
      }
      const [result] = await db.query(
        'INSERT INTO services (service_name, description, duration, price) VALUES (?, ?, ?, ?)',
        [service_name, description, duration, price]
      );
      res.status(201).json({ id: result.insertId, service_name, description, duration, price });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create service' });
    }
  };

  exports.updateService = async (req, res) => {
    try {
      const { service_name, description, duration, price } = req.body;
      const [result] = await db.query(
        'UPDATE services SET service_name = ?, description = ?, duration = ?, price = ? WHERE id = ?',
        [service_name, description, duration, price, req.params.id]
      );
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
      res.json({ message: 'Service updated' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update service' });
    }
  };
  exports.deleteService = async (req, res) => {
    try {
      const [result] = await db.query('UPDATE services SET status = 0 WHERE id = ?', [req.params.id]);
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
      res.json({ message: 'Service deleted' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to delete service' });
    }
  };