import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Stall from '@/models/Stall';
import User from '@/models/User';

export async function GET() {
  await dbConnect();

  try {
    // 1. ล้างข้อมูลเก่าให้หมดก่อน (เพื่อกันข้อมูลซ้ำตอนกดรันหลายรอบ)
    await Stall.deleteMany({});
    await User.deleteMany({});

    // 2. สร้าง User ตามโจทย์
    await User.create([
      {
        username: 'user',
        password: '123',
        role: 'user',
        email: 'user@example.com'
      },
      {
        username: 'admin',
        password: '123',
        role: 'admin',
        email: 'admin@example.com'
      }
    ]);

    // 3. สร้างล็อค 100 ล็อค
    const stalls = [];
    for (let i = 1; i <= 100; i++) {
      stalls.push({
        number: i,
        size: "2x2 เมตร",
        price: 100,
        status: 'free', // เริ่มต้นเป็นว่างทั้งหมด
      });
    }
    await Stall.insertMany(stalls);

    return NextResponse.json({ message: 'สร้างข้อมูลเรียบร้อย! (User: user/123, Admin: admin/123, Stalls: 100)' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}