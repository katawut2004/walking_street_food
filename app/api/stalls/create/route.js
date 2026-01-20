import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Stall from '@/models/Stall';

export async function POST(req) {
  const body = await req.json();
  await dbConnect();
  
  try {
    const newStall = await Stall.create(body);
    return NextResponse.json(newStall);
  } catch (error) {
    return NextResponse.json({ error: "สร้างล็อคไม่สำเร็จ (เลขล็อคอาจซ้ำ)" }, { status: 400 });
  }
}