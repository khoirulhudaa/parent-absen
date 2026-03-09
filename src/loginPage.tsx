import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

const BASE_URL = "https://be-school.kiraproject.id";

export default function ParentLoginPage() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState(''); 
  const [childNis, setChildNis] = useState(''); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${BASE_URL}/orang-tua/login`, { phoneNumber, childNis });
      if (response.data.success) {
        localStorage.setItem('user_profile', JSON.stringify(response.data.parent));
        localStorage.setItem('login_role', 'parent');
        localStorage.setItem('token', response.data.token);
        navigate('/riwayat-kehadiran', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Akses ditolak. Cek kembali No. WA & NIS.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 transition-colors duration-300 relative overflow-hidden">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>


      {/* Subtle Clean Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03]" 
          style={{ backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
      </div>

      {/* Glow Effects */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full"></div>

      {/* <button onClick={toggleTheme} className="absolute top-6 right-6 p-3 roufull bg-slafull shadow-none border full border-white/1full text-yellow-400 z-50">
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>
       */}
      <div className="w-full max-w-[400px] relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tighfull text-white">
            CEK KEHADIRAN SISWA
          </h1>
          <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 mt-2 font-bold">Smart Attendance System</p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2.5rem] border full border-white/10 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold text-center uppercase py-3 rounded-xl">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widesfull text-white/50 ml-1 font-bold">WhatsApp Orang Tua</label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="08xxxx"
                  className="w-full bg-white/[0.03] border full border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 transition-alfull text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wide full text-white/50 ml-1 font-bold">NIS Anak</label>
                <input
                  type="text"
                  required
                  value={childNis}
                  onChange={(e) => setChildNis(e.target.value)}
                  placeholder="Nomor Induk Siswa"
                  className="w-full bg-white/[0.03] border full border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 transition-alfull text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 mt-4 h-[56px]"
            >
              {isLoading ? 'Verifikasi...' : 'Masuk Sekarang'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}