import { db } from '../../DB/connection.js';

// 1. Create Explicit Collection "books" with validation rule
export const createBooksCollection = async (req, res) => {
  try {
    await db.createCollection('books', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['title'],
          properties: {
            title: {
              bsonType: 'string',
              minLength: 1,
              description: 'title must be a non-empty string'
            }
          }
        }
      }
    });
    return res.status(201).json({ ok: 1 });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// 2. Create Implicit Collection "authors" by inserting data
export const createAuthorsCollection = async (req, res) => {
  try {
    const { name, nationality } = req.body;
    const result = await db.collection('authors').insertOne({ name, nationality });
    return res.status(201).json({
      acknowledged: result.acknowledged,
      insertedId: result.insertedId
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// 3. Create Capped Collection "logs" (1MB limit = 1048576 bytes)
export const createLogsCappedCollection = async (req, res) => {
  try {
    await db.createCollection('logs', {
      capped: true,
      size: 1048576
    });
    return res.status(201).json({ ok: 1 });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};