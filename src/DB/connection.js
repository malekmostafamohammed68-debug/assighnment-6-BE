// import { MongoClient } from 'mongodb';
// import dotenv from 'dotenv';

// dotenv.config({ path: '.env.development' });

// const uri = process.env.DB_URI || 'mongodb://127.0.0.1:27017';
// const client = new MongoClient(uri);
// const dbName = 'assignment_7_db';

// export let db;

// export const connectDB = async () => {
//   try {
//     await client.connect();
//     db = client.db(dbName);
//     console.log('Connected successfully to MongoDB server');
//   } catch (error) {
//     console.error('Database connection failed:', error);
//   }
// };


import dns from 'node:dns';
// إجبار Node.js على استخدام سيرفرات Google DNS لتجاوز حظر الشبكة
dns.setServers(['8.8.8.8', '8.8.4.4']);

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.development' });

const uri = process.env.DB_URI;
const client = new MongoClient(uri);
const dbName = 'assignment_7_db';

export let db;

export const connectDB = async () => {
  try {
    await client.connect();
    db = client.db(dbName);
    console.log('Connected successfully to MongoDB server');
  } catch (error) {
    console.error('Database connection failed:', error);
  }
};