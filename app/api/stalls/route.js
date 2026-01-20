import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import dbConnect from '@/lib/mongodb';
import Stall from '@/models/Stall';

export async function GET() {
  await dbConnect();
  const stalls = await Stall.find({}).sort({ number: 1 });
  return NextResponse.json(stalls);
}

export async function POST(req) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อนจอง" }, { status: 401 });
  }

  // ✅ รับค่า nickname
  const { stallId, phoneNumber, slipImage, nickname } = await req.json();
  
  if (!phoneNumber || !slipImage || !nickname) {
    return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อเล่น, เบอร์โทร, สลิป)" }, { status: 400 });
  }

  await dbConnect();

  const stall = await Stall.findById(stallId);

  if (!stall) {
    return NextResponse.json({ error: "ไม่พบข้อมูลล็อค" }, { status: 404 });
  }

  if (stall.status !== 'free') {
    return NextResponse.json({ error: "ล็อคนี้ถูกจองไปแล้ว" }, { status: 400 });
  }

  stall.status = 'pending';
  stall.bookedBy = session.user.id;
  stall.phoneNumber = phoneNumber;
  stall.slipImage = slipImage;
  // ✅ บันทึกชื่อเล่น
  stall.nickname = nickname;
  
  await stall.save();

  return NextResponse.json({ message: "จองสำเร็จ! กรุณารอแอดมินตรวจสอบ", stall });
}