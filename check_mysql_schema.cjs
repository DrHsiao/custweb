require('dotenv').config();
const mysql = require('mysql2');

const mysqlConfig = {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectTimeout: 20000,
};

const connection = mysql.createConnection(mysqlConfig);

connection.connect(err => {
    if (err) {
        console.error('Connection failed:', err);
        return;
    }
    console.log('Connected to MySQL.');

    connection.query('DESCRIBE titletb', (err, rows) => {
        if (err) {
            console.error('Describe failed:', err);
        } else {
            console.log('Schema for titletb:');
            console.table(rows);
        }
        connection.end();
    });
});
