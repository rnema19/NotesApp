const { Client, Pool } = require("pg");
const dotenv = require('dotenv');
dotenv.config()
const AWS = require('aws-sdk');
AWS.config.update({ region: 'ap-south-1' });

const client = new Client({
    user: process.env.POSTGRES_USER,
    // password: process.env.POSTGRES_PASSWORD,
    password: process.env.POSTGRES_AWS_PASSWORD,
    database: process.env.POSTGRES_DB,
    // host: process.env.POSTGRES_HOST,
    host: process.env.POSTGRES_AWS_HOST,
    port: process.env.POSTGRES_PORT,
    ssl: { rejectUnauthorized: false}
});

let isConnected = false;

async function connectDB() {
    try {
        if (!isConnected) {
            await client.connect();
            isConnected = true;
            console.log("Client connected to DB!");
            const res = await client.query('SELECT version()');
            console.log(res.rows[0].version);
        }
    } catch (error) {
        console.log("Error connecting to DB!", error);
        throw error;
    }
}

function queryAsync(queryText) {
    console.log({ queryText }, 'executing query');
    return new Promise((resolve, reject) => {
        client.query(queryText, (err, rows, fields) => {
            if (err) {
                console.log({ err, queryText }, 'query failed');
                reject(err);
            } else {
                console.log({ rowCount: rows?.length }, 'query result');
                resolve(rows);
            }
        });
    });
}

function queryAsync2(queryText, values) {
    console.log({ queryText }, 'executing query');
    return new Promise((resolve, reject) => {
        const onResult = (err, rows, fields) => {
            if (err) {
                console.log({ err, queryText, values }, 'query failed');
                reject(err);
            } else {
                console.log({ rowCount: rows?.length }, 'query result');
                resolve(rows);
            }
        };

        if (typeof values === 'undefined') {
            client.query(queryText, onResult);
            return;
        }

        client.query(queryText, values, onResult);
    });
}

module.exports = {
    client,
    connectDB,
    queryAsync,
    queryAsync2
};
