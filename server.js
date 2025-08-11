// server.js

import express from 'express';
import mongoose from 'mongoose';
import Messages from './dbmessage.js'; // Make sure this file exists and is correct
import dotenv from 'dotenv';
import cors from 'cors';
import Pusher from 'pusher'

dotenv.config(); // Load variables from .env

const app = express();
const port = process.env.PORT || 9000;


const pusher = new Pusher({
  appId: "2033840",
  key: "511cdff274e945a28b25",
  secret: "4539cbb3cf074ffc9669",
  cluster: "ap2",
  useTLS: true
});
// API Endpoints
const db = mongoose.connection

db.once("open", () => {
  console.log("DB Connected");

  const msgCollection = db.collection("messagingmessages");
  const changeStream = msgCollection.watch();

  changeStream.on("change", change => {
    console.log(change);
    
    if (change.operationType === "insert") {
      const messageDetails = change.fullDocument;

      pusher.trigger("messages", "inserted", {
        name: messageDetails.name,
        message: messageDetails.message,
        timestamp: messageDetails.timestamp,
        received: messageDetails.received,
      });
    }else console.log('Error rigerring Pusher')
  });
});

// Middleware
app.use(express.json());
app.use(cors());

// Root route
app.get('/', (req, res) => res.status(200).send('Hello from backend 🚀'));

// Create new message
app.post('/messages/new', async (req, res) => {
  try {
    const dbMessage = req.body;
    const data = await Messages.create(dbMessage);
    res.status(201).send(data);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get all messages
app.get('/messages/sync', async (req, res) => {
  try {
    const data = await Messages.find();
    res.status(200).send(data);
  } catch (error) {
    res.status(500).send(error);
  }
});

// MongoDB connection
const mongoURL = process.env.MONGO_URI;

if (!mongoURL) {
  console.error('❌ MONGO_URL is missing from .env file');
  process.exit(1);
}

mongoose.connect(mongoURL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
