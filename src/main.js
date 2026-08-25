// import express from 'express';
// import { connectDB } from './DB/connection.js';

// // استدعاء الاتصال أولاً وانتظاره
// await connectDB();

// const app = express();
// app.use(express.json());

// // ... ضع بقية الـ Routes هنا ...

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server is running on http://localhost:${PORT}`);
// });



import express from 'express';
import { connectDB, db } from './DB/connection.js';
// استدعاء ملف الـ Router الخاص بك (تأكد من المسار واسم الملف لديك)
import collectionRouter from './modules/collection/collection.router.js'; 

await connectDB();

const app = express();
app.use(express.json());
app.post('/collection/books', async (req, res) => {
  try {
     await db.createCollection("books", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["title"],
          properties: {
            title: {
              bsonType: "string",
              minLength: 1,
              description: "title must be a non-empty string"
            }
          }
        }
      }
    });
    res.status(201).json({ message: "Books collection created successfully", ok: 1 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// ربط المسار بحيث يتطابق مع /collection/books
app.use('/collection', collectionRouter);

// 4. Create an index on the books collection for the title field
app.post('/collection/books/index', async (req, res) => {
  try {
    const result = await db.collection('books').createIndex({ title: 1 });
    res.status(200).json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Insert one document into the books collection
app.post('/books', async (req, res) => {
  try {
    const bookData = req.body;
    const result = await db.collection('books').insertOne(bookData);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Insert multiple documents into the books collection
app.post('/books/batch', async (req, res) => {
  try {
    const booksArray = req.body;
    const result = await db.collection('books').insertMany(booksArray);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Insert a new log into the logs collection
app.post('/logs', async (req, res) => {
  try {
    const logData = req.body;
    const result = await db.collection('logs').insertOne(logData);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Update the book with title "Future" change the year to be 2022
app.patch('/books/:title', async (req, res) => {
  try {
    const { title } = req.params;
    const result = await db.collection('books').updateOne(
      { title: title },
      { $set: { year: 2022 } }
    );
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. Find a Book with title "Brave New World"
app.get('/books/title', async (req, res) => {
  try {
    const { title } = req.query;
    const book = await db.collection('books').find({ title: title }).toArray();
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 10. Find all books published between 1990 and 2010
app.get('/books/year', async (req, res) => {
  try {
    const { from, to } = req.query;
    const books = await db.collection('books').find({
      year: { $gte: parseInt(from), $lte: parseInt(to) }
    }).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 11. Find books where the genre includes "Science Fiction"
app.get('/books/genre', async (req, res) => {
  try {
    const { genre } = req.query;
    const books = await db.collection('books').find({
      genres: genre
    }).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 12. Skip the first two books, limit to next 3, sorted by year descending
app.get('/books/skip-limit', async (req, res) => {
  try {
    const books = await db.collection('books')
      .find()
      .sort({ year: -1 })
      .skip(2)
      .limit(3)
      .toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 13. Find books where the year field stored as an integer
app.get('/books/year-integer', async (req, res) => {
  try {
    const books = await db.collection('books').find({
      year: { $type: "int" }
    }).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 14. Find books where genres field does not include "Horror" or "Science Fiction"
app.get('/books/exclude-genres', async (req, res) => {
  try {
    const books = await db.collection('books').find({
      genres: { $nin: ["Horror", "Science Fiction"] }
    }).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 15. Delete all books published before 2000
app.delete('/books/before-year', async (req, res) => {
  try {
    const { year } = req.query;
    const result = await db.collection('books').deleteMany({
      year: { $lt: parseInt(year) }
    });
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 16. Using aggregation, filter books published after 2000 and sort by year descending
app.get('/books/aggregate1', async (req, res) => {
  try {
    const books = await db.collection('books').aggregate([
      { $match: { year: { $gt: 2000 } } },
      { $sort: { year: -1 } }
    ]).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 17. Find books published after 2000 showing title, author, and year only
app.get('/books/aggregate2', async (req, res) => {
  try {
    const books = await db.collection('books').aggregate([
      { $match: { year: { $gt: 2000 } } },
      { $project: { _id: 0, title: 1, author: 1, year: 1 } }
    ]).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 18. Break array of genres into separate documents using $unwind
app.get('/books/aggregate3', async (req, res) => {
  try {
    const books = await db.collection('books').aggregate([
      { $unwind: "$genres" },
      { $project: { _id: 0, title: 1, genres: 1 } }
    ]).toArray();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 19. Join logs collection with books collection using $lookup
app.get('/books/aggregate4', async (req, res) => {
  try {
    const result = await db.collection('logs').aggregate([
      {
        $lookup: {
          from: 'books',
          localField: 'book_id',
          foreignField: '_id',
          as: 'book_details'
        }
      }
    ]).toArray();
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});