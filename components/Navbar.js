'use client';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold hover:text-gray-200">
          🎪 จองล็อคถนนคนเดิน
        </Link>
        
        <div>
          {session ? (
            <div className="flex gap-4 items-center">
              <span className="text-sm">
                สวัสดี, <b>{session.user.username || session.user.name}</b> 
                <span className="ml-2 bg-blue-800 px-2 py-0.5 rounded text-xs">{session.user.role}</span>
              </span>
              
              {/* ปุ่มสำหรับ Admin เท่านั้น */}
              {session.user.role === 'admin' && (
                <Link href="/admin" className="bg-yellow-500 hover:bg-yellow-600 px-3 py-1 rounded text-sm transition">
                  จัดการระบบ
                </Link>
              )}

              <button 
                onClick={() => signOut({ callbackUrl: '/login' })} 
                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm transition"
              >
                ออกจากระบบ
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-green-500 hover:bg-green-600 px-4 py-1.5 rounded transition">
              เข้าสู่ระบบ
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}