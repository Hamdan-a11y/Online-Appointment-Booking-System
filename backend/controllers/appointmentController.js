const db = require('../config/db');

const addMinutes = (timeStr, minsToAdd) => {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + minsToAdd;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}:00`;
};

exports.createAppointment = async (req, res) => {
  const { provider_id, service_id, appointment_date, start_time, notes } = req.body;
  if (!provider_id || !service_id || !appointment_date || !start_time) {
    return res.status(400).json({ error: 'Missing required appointment fields' });
  }

  // 1. Block appointment in the past
  if (new Date(`${appointment_date}T${start_time}`) <= new Date()) {
    return res.status(400).json({ error: 'Cannot make appointment in the past' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 2. Get service duration & calculate end_time on the server
    const [[service]] = await conn.query('SELECT duration FROM services WHERE id = ?', [service_id]);
    if (!service) {
      await conn.rollback();
      return res.status(404).json({ error: 'Service not found' });
    }
    const end_time = addMinutes(start_time, service.duration);

    // 3. Lock & check overlapping pending/confirmed appointment
    const [conflicts] = await conn.query(
      `SELECT id FROM appointments
       WHERE provider_id = ? AND appointment_date = ? AND status IN ('pending', 'confirmed')
       AND start_time < ? AND end_time > ?
       FOR UPDATE`,
      [provider_id, appointment_date, end_time, start_time]
    );

    if (conflicts.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'This time slot is already booked' });
    }

    // 4. Insert appointment using logged-in user's ID from JWT (req.user.id)
    const [result] = await conn.query(
      `INSERT INTO appointments (customer_id, provider_id, service_id, appointment_date, start_time, end_time, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, provider_id, service_id, appointment_date, start_time, end_time, notes || null]
    );

    await conn.commit();
    res.status(201).json({ id: result.insertId, appointment_date, start_time, end_time, status: 'pending' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Appointment failed' });
  } finally {
    conn.release();
  }
};

// 1. Get bookings based on logged-in user's role
exports.getAppointments = async (req, res) => {
  try {
    let sql = `
      SELECT a.id, a.appointment_date, a.start_time, a.end_time, a.status, a.notes,
             s.service_name, s.price,
             c.name AS customer_name,
             pr.name AS provider_name
      FROM appointments a
      INNER JOIN services s ON a.service_id = s.id
      INNER JOIN users c ON a.customer_id = c.id
      INNER JOIN providers p ON a.provider_id = p.id
      INNER JOIN users pr ON p.user_id = pr.id
    `;
    const params = [];

    if (req.user.role === 'customer') {
      sql += ' WHERE a.customer_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'provider') {
      sql += ' WHERE p.user_id = ?';
      params.push(req.user.id);
    }

    sql += ' ORDER BY a.appointment_date DESC, a.start_time DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

// 2. Cancel an appointment (customer owns it, provider owns it, or admin)
exports.cancelAppointment = async (req, res) => {
  try {
    const [[appointment]] = await db.query(
      `SELECT a.*, p.user_id AS provider_user_id
       FROM appointments a
       INNER JOIN providers p ON a.provider_id = p.id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

    const isOwner =
      req.user.role === 'admin' ||
      appointment.customer_id === req.user.id ||
      appointment.provider_user_id === req.user.id;

    if (!isOwner) return res.status(403).json({ error: 'Not allowed to cancel this appointment' });

    await db.query("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [req.params.id]);
    res.json({ message: 'Appointment cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
};
exports.getAppointmentById = async (req, res) => {
  try {
    const [[appointment]] = await db.query(
      `SELECT a.*, s.service_name, s.price,
              c.name AS customer_name, pu.name AS provider_name, p.user_id AS provider_user_id
       FROM appointments a
       INNER JOIN services s ON a.service_id = s.id
       INNER JOIN users c ON a.customer_id = c.id
       INNER JOIN providers p ON a.provider_id = p.id
       INNER JOIN users pu ON p.user_id = pu.id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

    const isAllowed =
      req.user.role === 'admin' ||
      appointment.customer_id === req.user.id ||
      appointment.provider_user_id === req.user.id;

    if (!isAllowed) return res.status(403).json({ error: 'Access denied' });

    res.json(appointment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
};
exports.updateAppointment = async (req, res) => {
  try {
    const { status, appointment_date, start_time } = req.body;
    const [[appointment]] = await db.query(
      `SELECT a.*, p.user_id AS provider_user_id, s.duration
       FROM appointments a
       INNER JOIN providers p ON a.provider_id = p.id
       INNER JOIN services s ON a.service_id = s.id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

    const isOwner =
      req.user.role === 'admin' ||
      appointment.customer_id === req.user.id ||
      appointment.provider_user_id === req.user.id;
    if (!isOwner) return res.status(403).json({ error: 'Access denied' });

    // 1. Update status (only admin or provider can confirm/complete)
    if (status) {
      if (req.user.role === 'customer' && status !== 'cancelled') {
        return res.status(403).json({ error: 'Only provider or admin can confirm/complete' });
      }
      await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id]);
    }

    // 2. Reschedule date/time (if provided)
    if (appointment_date && start_time) {
      if (new Date(`${appointment_date}T${start_time}`) <= new Date()) {
        return res.status(400).json({ error: 'Cannot reschedule to the past' });
      }
      const end_time = addMinutes(start_time, appointment.duration);
      const [conflicts] = await db.query(
        `SELECT id FROM appointments
         WHERE provider_id = ? AND appointment_date = ? AND status IN ('pending', 'confirmed')
         AND id != ? AND start_time < ? AND end_time > ?`,
        [appointment.provider_id, appointment_date, req.params.id, end_time, start_time]
      );
      if (conflicts.length > 0) return res.status(409).json({ error: 'New slot is already booked' });

      await db.query(
        'UPDATE appointments SET appointment_date = ?, start_time = ?, end_time = ? WHERE id = ?',
        [appointment_date, start_time, end_time, req.params.id]
      );
    }

    res.json({ message: 'Appointment updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
};