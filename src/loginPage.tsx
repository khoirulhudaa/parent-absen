// import axios from 'axios';
// import { useState, type FormEvent } from 'react';
// import { useNavigate } from 'react-router-dom';

// const BASE_URL = "https://be-school.kiraproject.id";
// // const BASE_URL = "http://localhost:5005";

// export default function LoginPage() {
//   const navigate = useNavigate();
//   const [email, setEmail] = useState(''); 
//   const [identifier, setIdentifier] = useState(''); 
//   const [loginMode, setLoginMode] = useState<'siswa' | 'guru'>('siswa');
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     setIsLoading(true);
//     setError(null);
//     try {
//       let response;
//       if (loginMode === 'siswa') {
//         response = await axios.post(`${BASE_URL}/siswa/login`, { nis: identifier });
//       } else {
//         response = await axios.post(`${BASE_URL}/guruTendik/login`, { email, nip: identifier });
//       }
//       if (response.data.success) {
//         localStorage.setItem('user_profile', JSON.stringify(response.data.data));
//         localStorage.setItem('login_role', loginMode);
//         localStorage.setItem('token', response.data.token);
//         navigate('/scanner', { replace: true });
//       }
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Identitas tidak valid.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans text-slate-200 relative overflow-hidden">
      
//       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>


//       {/* Subtle Clean Grid Pattern */}
//       <div className="absolute inset-0 opacity-[0.03]" 
//            style={{ backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
//       </div>
      
//       <div className="w-full max-w-[400px] relative z-10">
//         <div className="text-center mb-10">
//           <h1 className="text-2xl font-light tracking-[0.2em] text-white">
//             SCANNER-<span className="font-black text-blue-500">PRO</span>
//           </h1>
//           <p className="text-[10px] uppercase tracking-[0.4em] text-white/40 mt-2 font-medium">Smart Attendance</p>
//         </div>

//         <div className="bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2rem] border border-white/10 p-8 shadow-2xl">
//           <div className="flex bg-slate-950/50 p-1 rounded-xl mb-8 border border-white/10">
//             {(['siswa', 'guru'] as const).map((mode) => (
//               <button
//                 key={mode}
//                 onClick={() => { setLoginMode(mode); setError(null); }}
//                 className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${loginMode === mode ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
//               >
//                 {mode === 'siswa' ? 'Siswa' : 'Tendik'}
//               </button>
//             ))}
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-8">
//             {error && (
//               <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold text-center uppercase tracking-wider py-3 rounded-lg animate-shake">
//                 {error}
//               </div>
//             )}

//             <div className="space-y-5">
//               {loginMode === 'guru' && (
//                 <div className="space-y-2">
//                   <label className="text-[10px] uppercase tracking-widest text-white/70 ml-1">Akun Email</label>
//                   <input
//                     type="email"
//                     required
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="xxxxxx@gmail.com"
//                     className="mt-1 w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:bg-white/[0.07] focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-600 text-white"
//                   />
//                 </div>
//               )}
              
//               <div className="space-y-2">
//                 <label className="text-[10px] uppercase tracking-widest text-white/70 ml-1">
//                   {loginMode === 'siswa' ? 'Nomor Induk Siswa' : 'Nomor Induk Pegawai'}
//                 </label>
//                 <input
//                   type="text"
//                   required
//                   value={identifier}
//                   onChange={(e) => setIdentifier(e.target.value)}
//                   placeholder={loginMode === 'siswa' ? "Masukan 10 digit angka" : "Masukan 18 digit angka"}
//                   className="mt-1 w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:bg-white/[0.07] focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-600 text-white"
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] disabled:opacity-50 mt-2"
//             >
//               {isLoading ? 'Verifikasi...' : 'Masuk'}
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }


import axios from 'axios';
import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, ShieldCheck } from 'lucide-react';

const BASE_URL = "http://localhost:5005";

export default function ParentLoginPage() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState(''); 
  const [childNis, setChildNis] = useState(''); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setIsDarkMode(savedTheme === 'dark');
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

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
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center p-6 transition-colors duration-300 relative overflow-hidden">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>


      {/* Subtle Clean Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03]" 
          style={{ backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
      </div>

      {/* Glow Effects */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full"></div>

      {/* <button onClick={toggleTheme} className="absolute top-6 right-6 p-3 rounded-xl bg-white dark:bg-slate-900 shadow-md dark:shadow-none border border-slate-200 dark:border-white/10 text-slate-600 dark:text-yellow-400 z-50">
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>
       */}
      <div className="w-full max-w-[400px] relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            CEK KEHADIRAN - <span className="text-blue-600 font-light">ANAK</span>
          </h1>
          <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 mt-2 font-bold">Smart Attendance System</p>
        </div>

        <div className="bg-white dark:bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2.5rem] border border-slate-200 dark:border-white/10 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold text-center uppercase py-3 rounded-xl animate-bounce">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-white/50 ml-1 font-bold">WhatsApp Orang Tua</label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="08xxxx"
                  className="w-full bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-white/50 ml-1 font-bold">NIS Anak</label>
                <input
                  type="text"
                  required
                  value={childNis}
                  onChange={(e) => setChildNis(e.target.value)}
                  placeholder="Nomor Induk Siswa"
                  className="w-full bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white"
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