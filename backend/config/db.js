//Loads MYSQL2 which is a package that lets Node.js talk to MYSQL
//MYSQL2/promise is the version of mysql2 that works with async,await
const mysql =  require('mysql2/promise');
//Loads dotenv which is a package that loads values from .env file
require('dotenv').config();

//Creating connection pool(set of connections that are reused)=>take one connection,use it and then return it instead of creating new connections
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true
});

module.exports = pool;