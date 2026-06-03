const mongoose = require('mongoose');
const config = require('config');
const dns = require('dns');

// Use Google DNS for SRV resolution (system DNS blocks Atlas queries)
dns.setServers(['8.8.8.8']);

const db = config.get('mongoURI');

// The function that connect this project to MongoDB(async and await)
const connectDB = async () => {
    try {
        await mongoose.connect(db, {
            // userNewUrlParser: true,
            // userCreateIndex: true
        });
        console.log('MongoDB Connected!')
    } catch (err) {
        console.log(err.message);
        // Process exit with failure
        process.exit(1);
    }
};

module.exports = connectDB;