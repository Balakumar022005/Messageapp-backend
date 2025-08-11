import mongoose from "mongoose";

// Schema definition
const MessageSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  timestamp: {
    type: String,
    required: true
  },
  received: {
    type: Boolean,
    default: false
  }
});

// Exporting model
export default mongoose.model('Message', MessageSchema);
