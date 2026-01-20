'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stalls, setStalls] = useState([]);
  const [loading, setLoading] = useState(true);

  // State สำหรับ Modal การจอง
  const [selectedStall, setSelectedStall] = useState(null);
  
  // ✅ เปลี่ยน State เป็น nickname
  const [nickname, setNickname] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [slipImage, setSlipImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchStalls();
  }, []);

  const fetchStalls = async () => {
    const res = await fetch('/api/stalls');
    const data = await res.json();
    setStalls(data);
    setLoading(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("ไฟล์รูปใหญ่เกินไป กรุณาใช้ไฟล์ขนาดไม่เกิน 2MB");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const openBookingModal = (stall) => {
    if (!session) {
      alert('กรุณาเข้าสู่ระบบก่อนจอง');
      router.push('/login');
      return;
    }
    setSelectedStall(stall);
    setNickname(''); // รีค่าชื่อเล่น
    setPhoneNumber('');
    setSlipImage('');
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/stalls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          stallId: selectedStall._id,
          nickname, // ✅ ส่งชื่อเล่นไปบันทึก
          phoneNumber,
          slipImage
        }),
      });

      const result = await res.json();

      if (res.ok) {
        alert(result.message);
        setSelectedStall(null);
        fetchStalls();
      } else {
        alert(result.error);
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาด');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'free': return 'bg-green-100 border-green-400 hover:bg-green-200 cursor-pointer';
      case 'pending': return 'bg-yellow-100 border-yellow-400 text-yellow-700 cursor-not-allowed';
      case 'occupied': return 'bg-red-100 border-red-400 text-red-700 cursor-not-allowed';
      default: return 'bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'free': return 'ว่าง';
      case 'pending': return 'รออนุมัติ';
      case 'occupied': return 'ไม่ว่าง';
      default: return '-';
    }
  };

  if (loading) return <div className="text-center mt-10">กำลังโหลดข้อมูล...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        แผนผังการจองพื้นที่ถนนคนเดิน
      </h1>

      <div className="flex justify-center gap-4 mb-6 text-sm">
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-100 border border-green-400"></div> ว่าง (จองได้)</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-100 border border-yellow-400"></div> รออนุมัติ</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-100 border border-red-400"></div> ไม่ว่าง</div>
      </div>

      <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
        {stalls.map((stall) => (
          <div 
            key={stall._id}
            onClick={() => stall.status === 'free' && openBookingModal(stall)}
            className={`
              p-2 border-2 rounded-lg text-center transition-all duration-200 relative
              ${getStatusColor(stall.status)}
            `}
          >
            <div className="font-bold text-lg text-gray-800">{stall.number}</div>
            <div className="text-sm font-bold text-blue-600 mb-1">฿{stall.price}</div>
            <div className="text-xs text-gray-600 mb-1">{stall.size}</div>
            <div className="text-xs font-semibold">{getStatusText(stall.status)}</div>
            
            {session && (session.user.role === 'admin' || session.user.id === stall.bookedBy) && stall.status !== 'free' && (
              <div className="mt-1 text-[10px] bg-white/50 rounded px-1">
                {stall.status === 'pending' ? 'จองโดยคุณ' : 'จองแล้ว'}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal จอง */}
      {selectedStall && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold mb-4 text-blue-700">จองล็อคหมายเลข {selectedStall.number}</h2>
            <p className="text-sm text-gray-600 mb-4">ราคา: {selectedStall.price} บาท | ขนาด: {selectedStall.size}</p>
            
            <form onSubmit={handleSubmitBooking} className="space-y-4">
              
              {/* ✅ ช่องกรอกชื่อเล่น */}
              <div>
                <label className="block text-sm font-bold mb-1">ชื่อเล่น (พ่อค้า/แม่ค้า)</label>
                <input 
                  type="text" 
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full border p-2 rounded"
                  placeholder="เช่น พี่เอ, น้องบี"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                <input 
                  type="tel" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full border p-2 rounded"
                  placeholder="08xxxxxxxx"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">แนบสลิปโอนเงิน</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  required
                />
                {slipImage && (
                  <div className="mt-2">
                    <img src={slipImage} alt="Slip Preview" className="h-32 object-contain border rounded" />
                  </div>
                )}
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button 
                  type="button"
                  onClick={() => setSelectedStall(null)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ยืนยันการจอง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}