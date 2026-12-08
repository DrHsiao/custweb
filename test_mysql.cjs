require('dotenv').config();
const mysql = require('mysql2');

console.log('Starting connection test...');

const config = {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectTimeout: 5000 // 5s timeout
};

console.log('Config:', { ...config, password: '****' });

const connection = mysql.createConnection(config);

connection.connect(err => {
    if (err) {
        console.error('Connection Failed:', err.code, err.message);
        if (err.code === 'ETIMEDOUT') {
            console.error('Timeout: The server might be unreachable or behind a firewall.');
        }
    } else {
        console.log('Connection Successful!');
        connection.query('SELECT 1', (err, results) => {
            if (err) {
                console.error('Query Failed:', err.message);
            } else {
                console.log('Query Result:', results);
            }
            connection.end();
        });
    }
});
