const db = require('../config/db');

// Helper: "09:30:00" -> 570 minutes
const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// Helper: 570 -> "09:30:00"
const toTimeStr = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}:00`;
};

// 1. Set weekly availability (Provider / Admin)
exports.setAvailability = async (req, res) => {
  try {
    const { provider_id, day_of_week, start_time, end_time } = req.body;
    if (!provider_id || !day_of_week || !start_time || !end_time) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const [result] = await db.query(
      'INSERT INTO provider_availability (provider_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)',
      [provider_id, day_of_week, start_time, end_time]
    );
    res.status(201).json({ id: result.insertId, provider_id, day_of_week, start_time, end_time });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save availability' });
  }
};

// 2. Get free slots: GET /api/providers/:id/slots?date=2026-12-30&serviceId=1
exports.getAvailableSlots = async (req, res) => {
  try {
    const providerId = req.params.id;
    const { date, serviceId } = req.query;
    if (!date || !serviceId) {
      return res.status(400).json({ error: 'date and serviceId are required' });
    }

    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = days[new Date(date + 'T00:00:00').getDay()];

    const [[service]] = await db.query('SELECT duration FROM services WHERE id = ?', [serviceId]);
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const [availRows] = await db.query(
      'SELECT start_time, end_time FROM provider_availability WHERE provider_id = ? AND day_of_week = ? AND is_available = 1',
      [providerId, dayName]
    );
    if (availRows.length === 0) return res.json([]);

    const [booked] = await db.query(
      `SELECT start_time, end_time FROM appointments
       WHERE provider_id = ? AND appointment_date = ? AND status IN ('pending', 'confirmed')`,
      [providerId, date]
    );
    const [blocked] = await db.query(
      'SELECT start_time, end_time FROM provider_blocked_slots WHERE provider_id = ? AND blocked_date = ?',
      [providerId, date]
    );

    // If whole day is blocked (start_time is NULL)
    if (blocked.some(b => !b.start_time || !b.end_time)) return res.json([]);

    const busy = [...booked, ...blocked].map(b => ({
      start: toMinutes(b.start_time),
      end: toMinutes(b.end_time),
    }));

    const slots = [];
    for (const row of availRows) {
      let cur = toMinutes(row.start_time);
      const end = toMinutes(row.end_time);
      while (cur + service.duration <= end) {
        const slotEnd = cur + service.duration;
        const overlaps = busy.some(b => cur < b.end && slotEnd > b.start);
        if (!overlaps) slots.push({ start_time: toTimeStr(cur), end_time: toTimeStr(slotEnd) });
        cur += service.duration;
      }
    }
    res.json(slots);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
};