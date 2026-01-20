import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String },
  email: { type: String }, // สำหรับ Google Login
  password: { type: String }, // สำหรับ Manual Login
  role: { type: String, default: 'user' }, // user หรือ admin
  image: { type: String } // รูปโปรไฟล์ Google
});

export default mongoose.models.User || mongoose.model('User', UserSchema);