import mongoose from 'mongoose';

const StallSchema = new mongoose.Schema({
  number: { type: Number, required: true, unique: true },
  size: { type: String, default: "2x2 เมตร" },
  price: { type: Number, default: 100 },
  status: { 
    type: String, 
    enum: ['free', 'pending', 'occupied'], 
    default: 'free' 
  },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  phoneNumber: { type: String, default: '' },
  slipImage: { type: String, default: '' },
  // ✅ เปลี่ยนเป็นเก็บชื่อเล่น
  nickname: { type: String, default: '' },
});

export default mongoose.models.Stall || mongoose.model('Stall', StallSchema);