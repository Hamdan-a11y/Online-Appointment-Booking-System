//Loads all the required frameworks,files like express,db,routes,cors
const express = require('express');
const db = require('./config/db');
const serviceRoutes = require('./routes/serviceRoutes')
const authRoutes = require('./routes/authRoutes')
const providerRoutes = require('./routes/providerRoutes')
const availabilityRoutes = require('./routes/availabilityRoutes')
const appointmentRoutes = require('./routes/appointmentRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')

//Cross origin resourse sharing, without this, browser considers frontend and backend different because of different origins
const cors = require('cors');

//Created a server application and named it app
const app = express();

//Allowed this url of the projects frontend to read any response from backend
app.use(cors({ origin: 'http://localhost:5173'}));

//Reads request json data
app.use(express.json());

//Sends all paths used here to their respsective routers that are used here
app.use('/api/services', serviceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/dashboard', dashboardRoutes);

//Creates a GET Health endpoint API to check if the MYSQL database is connected by running SELECT 1 query using db.query
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1')
        res.json({message: 'Database connection successful '});
    }
    catch(err)
    {
        console.error(err);
        res.status(500).json({ error: 'Database connection failed' });
    }
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
    });
});

//Starts listening the server on port 5000 to check for the coming requests
app.listen(5000, ()=> {
    console.log('Server running on port 5000');
});