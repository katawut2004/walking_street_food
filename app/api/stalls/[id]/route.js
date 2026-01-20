import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import dbConnect from '@/lib/mongodb';
import Stall from '@/models/Stall';

// ตรวจสอบว่าเป็น Admin หรือไม่
async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === 'admin';
}

// PUT: อัปเดตสถานะล็อค (อนุมัติ / ยกเลิก / แก้ไข)
export async function PUT(req, { params }) {
  // ✅ แก้ไข: ใส่ await params ก่อนดึงค่า id
  const { id } = await params;

  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  
  await dbConnect();
  
  // ถ้าเป็นการ "ยกเลิกการจอง" หรือ "ทำให้ว่าง" ต้องเคลียร์คนจองออกด้วย
  const updateData = { ...body };
  if (body.status === 'free') {
    updateData.bookedBy = null;
  }

  const stall = await Stall.findByIdAndUpdate(id, updateData, { new: true });
  return NextResponse.json(stall);
}

// DELETE: ลบล็อคทิ้ง
export async function DELETE(req, { params }) {
  // ✅ แก้ไข: ใส่ await params ก่อนดึงค่า id
  const { id } = await params;

  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await dbConnect();
  await Stall.findByIdAndDelete(id);
  
  return NextResponse.json({ message: "ลบเรียบร้อย" });
}