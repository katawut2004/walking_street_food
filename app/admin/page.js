'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stalls, setStalls] = useState([]);
  
  const [newStall, setNewStall] = useState({ number: '', size: '2x2 เมตร', price: 100 });
  const [viewSlipUrl, setViewSlipUrl] = useState(null);
  const [editingStall, setEditingStall] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated' && session?.user?.role !== 'admin') {
      alert('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
      router.push('/');
    }
    fetchStalls();
  }, [status, session]);

  const fetchStalls = async () => {
    const res = await fetch('/api/stalls');
    const data = await res.json();
    setStalls(data);
  };

  const updateStatus = async (id, newStatus) => {
    if (!confirm('ยืนยันการเปลี่ยนสถานะ?')) return;
    await fetch(`/api/stalls/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchStalls();
  };

  const deleteStall = async (id) => {
    if (!confirm('ยืนยันที่จะลบล็อคนี้ถาวร?')) return;
    await fetch(`/api/stalls/${id}`, { method: 'DELETE' });
    fetchStalls();
  };

  const handleAddStall = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/stalls/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStall),
    });
    
    if (res.ok) {
      alert('เพิ่มล็อคเรียบร้อย');
      setNewStall({ number: '', size: '2x2 เมตร', price: 100 }); 
      fetchStalls();
    } else {
      alert('เกิดข้อผิดพลาด (เลขล็อคอาจซ้ำ)');
    }
  };

  const handleUpdateStall = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/stalls/${editingStall._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        price: editingStall.price,
        size: editingStall.size
      }),
    });

    if (res.ok) {
      alert('แก้ไขข้อมูลเรียบร้อย');
      setEditingStall(null);
      fetchStalls();
    } else {
      alert('เกิดข้อผิดพลาด');
    }
  };

  const pendingStalls = stalls.filter(s => s.status === 'pending');

  if (status === 'loading') return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <h1 className="text-3xl font-bold mb-8 text-blue-800">แผงควบคุมผู้ดูแลระบบ (Admin)</h1>

      {/* --- ส่วนที่ 1: รายการรออนุมัติ --- */}
      <div className="bg-white p-6 rounded shadow mb-8 border-l-4 border-yellow-400">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          ⏳ รายการรอตรวจสอบการชำระเงิน ({pendingStalls.length})
        </h2>
        {pendingStalls.length === 0 ? (
          <p className="text-gray-500">ไม่มีรายการจองใหม่</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead>
                <tr className="bg-gray-100 text-sm">
                  <th className="p-3 text-left">ล็อค</th>
                  <th className="p-3 text-left">ชื่อเล่น</th>
                  <th className="p-3 text-left">เบอร์โทร</th>
                  <th className="p-3 text-center">หลักฐาน</th>
                  <th className="p-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {pendingStalls.map((stall) => (
                  <tr key={stall._id} className="border-t">
                    <td className="p-3 font-bold text-lg text-blue-600">{stall.number}</td>
                    <td className="p-3 text-sm font-semibold text-gray-700">{stall.nickname || "-"}</td>
                    <td className="p-3 font-medium">{stall.phoneNumber}</td>
                    <td className="p-3 text-center">
                      {stall.slipImage ? (
                        <button 
                          onClick={() => setViewSlipUrl(stall.slipImage)}
                          className="bg-purple-100 text-purple-700 px-3 py-1 rounded text-sm hover:bg-purple-200 border border-purple-300 flex items-center gap-1 mx-auto"
                        >
                          👁️ ดูสลิป
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button 
                        onClick={() => updateStatus(stall._id, 'occupied')}
                        className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                      >
                        อนุมัติ
                      </button>
                      <button 
                        onClick={() => updateStatus(stall._id, 'free')}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      >
                        ยกเลิก
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- ส่วนที่ 2: เพิ่มล็อคใหม่ --- */}
      <div className="bg-white p-6 rounded shadow mb-8">
        <h2 className="text-xl font-bold mb-4">➕ เพิ่มล็อคใหม่</h2>
        <form onSubmit={handleAddStall} className="flex gap-4 items-end flex-wrap">
          <div>
            <label className="text-sm block mb-1">เลขที่ล็อค</label>
            <input 
              type="number" 
              value={newStall.number}
              onChange={e => setNewStall({...newStall, number: e.target.value})}
              className="border p-2 rounded w-24"
              required 
            />
          </div>
          <div>
            <label className="text-sm block mb-1">ขนาด</label>
            <input 
              type="text" 
              value={newStall.size}
              onChange={e => setNewStall({...newStall, size: e.target.value})}
              className="border p-2 rounded w-32" 
            />
          </div>
          <div>
            <label className="text-sm block mb-1">ราคา</label>
            <input 
              type="number" 
              value={newStall.price}
              onChange={e => setNewStall({...newStall, price: e.target.value})}
              className="border p-2 rounded w-24" 
            />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            เพิ่ม
          </button>
        </form>
      </div>

      {/* --- ส่วนที่ 3: จัดการล็อคทั้งหมด --- */}
      <h2 className="text-xl font-bold mb-4">จัดการล็อคทั้งหมด</h2>
      <div className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
        {stalls.map((stall) => (
          <div 
            key={stall._id} 
            className={`p-2 border rounded text-center relative group ${
              stall.status === 'free' ? 'bg-green-50' : 
              stall.status === 'pending' ? 'bg-yellow-50' : 'bg-red-50'
            }`}
          >
            <div className="font-bold">{stall.number}</div>
            <div className="text-xs font-bold text-blue-600">฿{stall.price}</div>
            <div className="text-[10px] mb-1">{stall.status}</div>
            
            <button 
              onClick={() => deleteStall(stall._id)}
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition z-10"
              title="ลบ"
            >
              x
            </button>

             <button 
              onClick={() => setEditingStall(stall)}
              className="absolute -top-2 -left-2 bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition z-10"
              title="แก้ไขราคา"
            >
              ✎
            </button>
            
            {stall.status !== 'free' && (
              <button 
                onClick={() => updateStatus(stall._id, 'free')}
                className="mt-1 bg-gray-200 text-[10px] px-1 rounded hover:bg-gray-300 w-full"
              >
                เคลียร์
              </button>
            )}

            {stall.slipImage && stall.status !== 'free' && (
              <button 
                onClick={() => setViewSlipUrl(stall.slipImage)}
                className="block mt-1 bg-purple-100 text-purple-700 text-[10px] px-1 rounded hover:bg-purple-200 w-full"
              >
                ดูสลิป
              </button>
            )}
          </div>
        ))}
      </div>

      {viewSlipUrl && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4" onClick={() => setViewSlipUrl(null)}>
          <div className="bg-white p-2 rounded max-w-2xl max-h-full overflow-auto relative">
            <button className="absolute top-2 right-2 text-red-500 font-bold text-xl">✕</button>
            <img src={viewSlipUrl} className="max-w-full max-h-[80vh] object-contain" alt="หลักฐานการโอน" />
          </div>
        </div>
      )}

      {editingStall && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow-xl w-80">
            <h3 className="text-lg font-bold mb-4">แก้ไขล็อค {editingStall.number}</h3>
            <form onSubmit={handleUpdateStall}>
              <div className="mb-3">
                <label className="block text-sm mb-1">ราคา (บาท)</label>
                <input 
                  type="number" 
                  value={editingStall.price} 
                  onChange={(e) => setEditingStall({...editingStall, price: e.target.value})}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm mb-1">ขนาด</label>
                <input 
                  type="text" 
                  value={editingStall.size} 
                  onChange={(e) => setEditingStall({...editingStall, size: e.target.value})}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button 
                  type="button" 
                  onClick={() => setEditingStall(null)}
                  className="px-3 py-1 bg-gray-200 rounded"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}