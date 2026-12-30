const express = require('express');
const db = require('./config/db');
const serviceRoutes = require('./routes/serviceRoutes')
const authRoutes = require('./routes/authRoutes')
const providerRoutes = require('./routes/providerRoutes')
const availabilityRoutes = require('./routes/availabilityRoutes')
const appointmentRoutes = require('./routes/appointmentRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/services', serviceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/dashboard', dashboardRoutes);

//GET
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1')
        res.json({message: 'Database connection successful '});
    }
    catch(err) {
        console.error(err);
        res.status(500).json({ error: 'Database connection failed' });
    }
});
app.listen(5000, ()=> {
    console.log('Server running on port 5000');
});