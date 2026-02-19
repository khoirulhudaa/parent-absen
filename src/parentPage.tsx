import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ChevronDown,
  ClipboardList,
  Clock,
  ClockCheck,
  Download,
  Filter,
  Home,
  Info,
  LogOut,
  Moon, Sun,
  TrendingUp,
  UserCircle
} from 'lucide-react';
import moment from 'moment';
import 'moment/locale/id';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const BASE_URL = "http://localhost:5005/orang-tua";

// --- SUB-KOMPONEN 1: HOME SECTION ---
const HomeSection = ({ attendance }: { attendance: any[] }) => {
  const totalHadir = attendance.filter(a => !a.isLate).length;
  const totalTelat = attendance.filter(a => a.isLate).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 border-slate-300 dark:border-white/5 shadow-sm">
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Tepat Waktu</p>
          <p className="text-2xl font-bold dark:text-white mt-1">{totalHadir}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 border-slate-300 dark:border-white/5 shadow-sm">
          <div className="w-8 h-8 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center mb-3">
            <Clock size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Terlambat</p>
          <p className="text-2xl font-bold dark:text-white mt-1">{totalTelat}</p>
        </div>
      </div>
      <div className="bg-blue-600/10 border border-blue-600/20 p-4 rounded-2xl flex gap-3">
        <Info className="text-blue-600 shrink-0" size={20} />
        <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
          Sistem mencatat kehadiran secara otomatis. Pastikan anak Anda melakukan tapping kartu sebelum jam pelajaran dimulai.
        </p>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
export default function ParentDashboardPage() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('riwayat');
  const [children, setChildren] = useState<any[]>([]);
  const [activeChildId, setActiveChildId] = useState<number>(0);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Filter States
  const [showFilter, setShowFilter] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(moment().format('YYYY'));

  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choice: any) => {
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    });
  };
  
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setIsDarkMode(savedTheme === 'dark');
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    if (!token || !userProfile.id) {
      navigate('/', { replace: true });
    } else {
      fetchInitialData();
    }
  }, [token, navigate]);

  const toggleTheme = () => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/${userProfile.id}/kehadiran-siswa`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAttendance(res.data.data);
        const uniqueChildren = Array.from(new Set(res.data.data.map((a: any) => a.studentName)))
          .map(name => {
            const childData = res.data.data.find((a: any) => a.studentName === name);
            return { name, class: childData.class };
          });
        setChildren(uniqueChildren);
      }
    } catch (err) { console.error(err); } finally { setIsLoading(false); }
  };

  const filteredAttendance = useMemo(() => {
    return attendance.filter(item => {
      const isSameChild = item.studentName === children[activeChildId]?.name;
      if (!isSameChild) return false;
      const itemDate = moment(item.date);
      if (filterDate && item.date !== filterDate) return false;
      if (!filterDate && filterMonth && itemDate.format('MM') !== filterMonth) return false;
      if (filterYear && itemDate.format('YYYY') !== filterYear) return false;
      return true;
    });
  }, [attendance, children, activeChildId, filterDate, filterMonth, filterYear]);

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-200 font-sans pb-32 transition-colors duration-300">
      
      {/* HEADER */}
      <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">
              {userProfile.name?.charAt(0)}
            </div>
            <div>
              <h1 className="text-xs font-bold uppercase tracking-wider dark:text-white">{userProfile.name}</h1>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest">Wali Murid</p>
            </div>
          </div>
          <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-yellow-400">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-6">
        
        {/* Tab Anak - Sticky */}
        {activeNav !== 'profil' && children.length > 1 && (
          <div className="sticky top-[73px] z-20 bg-slate-50 dark:bg-[#020617] py-4 transition-colors duration-300"> 
            <div className={`flex gap-2 no-scrollbar px-0 ${children.length <= 4 ? 'w-full justify-between' : 'overflow-x-auto pb-2'}`}>
              {children.map((child, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setActiveChildId(index);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap
                    ${children.length <= 4 ? 'flex-1' : 'flex-none px-6'}
                    ${activeChildId === index 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40 border border-transparent' 
                      : 'bg-white dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 border border-slate-200 border-slate-300 dark:border-white/5 hover:brightness-[95%] dark:hover:text-slate-200'
                    }
                  `}
                >
                  {child.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CONTENT RENDERING */}
        <div className="mt-4">
          {activeNav === 'home' && (
            <>
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 mb-6 text-white shadow-xl">
                <h2 className="text-2xl font-bold">{children[activeChildId]?.name}</h2>
                <p className="text-xs opacity-80 mt-1">Kelas {children[activeChildId]?.class}</p>
                <ClockCheck size={100} className='rotate-10 absolute top-[-10px] right-[-10px] opacity-[0.7] text-white/40' />
              </div>
              <HomeSection attendance={attendance.filter(a => a.studentName === children[activeChildId]?.name)} />
            </>
          )}

        {activeNav === 'riwayat' && (
          <div className="space-y-4 animate-in fade-in duration-500">
            
            {/* HEADER RIWAYAT & EXPORT BUTTON */}
            <div className="flex gap-2">
              <button 
                onClick={() => setShowFilter(!showFilter)} 
                className="flex-1 flex items-center justify-between bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 px-5 py-3.5 rounded-xl shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Filter size={14} className="text-blue-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Filter</span>
                </div>
                <ChevronDown size={16} className={`text-slate-400 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
              </button>

              {/* TOMBOL EXPORT PDF */}
              <button 
                onClick={() => {
                  const doc = new jsPDF();
                  const studentName = children[activeChildId]?.name || 'Siswa';
                  
                  // Header PDF
                  doc.setFontSize(18);
                  doc.text('Laporan Kehadiran Siswa', 14, 22);
                  doc.setFontSize(11);
                  doc.setTextColor(100);
                  doc.text(`Nama Siswa: ${studentName}`, 14, 30);
                  doc.text(`Kelas: ${children[activeChildId]?.class}`, 14, 36);
                  doc.text(`Periode: ${filterMonth ? moment().month(parseInt(filterMonth)-1).format('MMMM') : 'Semua'} ${filterYear}`, 14, 42);
                  
                  // Data Table
                  const tableData = filteredAttendance.map(log => [
                    moment(log.date).format('DD MMMM YYYY'),
                    log.status,
                    log.time,
                    log.isLate ? 'Terlambat' : 'Tepat Waktu'
                  ]);

                  autoTable(doc, {
                    startY: 50,
                    head: [['Tanggal', 'Status', 'Jam Tapping', 'Keterangan']],
                    body: tableData,
                    headStyles: { fillColor: [37, 99, 235] }, // Warna Blue-600
                    styles: { fontSize: 9 }
                  });

                  doc.save(`Presensi_${studentName}_${moment().format('YYYYMMDD')}.pdf`);
                }}
                disabled={filteredAttendance.length === 0}
                className="bg-red-700 hover:bg-red-800 cursor-pointer active:scale-[0.97] disabled:bg-slate-300 disabled:dark:bg-slate-800 text-white px-4 rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-emerald-900/20"
              >
                <Download size={18} />
              </button>
            </div>

            {/* PANEL FILTER */}
            {showFilter && (
              <div className="p-5 bg-white dark:bg-slate-900 border dark:border-white/10 rounded-xl grid grid-cols-2 gap-4 shadow-xl">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Bulan</label>
                  <select 
                    value={filterMonth} 
                    onChange={(e) => {setFilterMonth(e.target.value); setFilterDate('')}} 
                    className="w-full bg-slate-100 dark:bg-slate-800 rounded-lg p-2 text-xs outline-none border border-transparent focus:border-blue-500"
                  >
                    <option value="">Semua Bulan</option>
                    {moment.months().map((m, i) => (
                      <option key={m} value={moment().month(i).format('MM')}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Tahun</label>
                  <select 
                    value={filterYear} 
                    onChange={(e) => setFilterYear(e.target.value)} 
                    className="w-full bg-slate-100 dark:bg-slate-800 rounded-lg p-2 text-xs outline-none border border-transparent focus:border-blue-500"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </select>
                </div>
              </div>
            )}

            {/* DAFTAR RIWAYAT */}
            <div className="space-y-3">
              {isLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <span className="opacity-50 text-[10px] font-bold uppercase tracking-widest">Memuat Data...</span>
                </div>
              ) : filteredAttendance.length > 0 ? (
                filteredAttendance.map((log: any) => (
                  <div key={log.id} className="bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 p-4 rounded-xl flex items-center justify-between shadow-sm hover:border-blue-500/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${
                        log.isLate 
                        ? 'border-orange-500/20 bg-orange-50 dark:bg-orange-500/10 text-orange-600' 
                        : 'border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600'
                      }`}>
                        <span className="text-[10px] font-black">{moment(log.date).format('DD')}</span>
                        <span className="text-[8px] font-bold uppercase">{moment(log.date).format('MMM')}</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold dark:text-white">{log.status}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock size={10} /> {log.time} • {moment(log.date).format('dddd')}
                        </p>
                      </div>
                    </div>
                    {log.isLate ? (
                      <span className="text-[8px] font-black px-2 py-1 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded uppercase">Terlambat</span>
                    ) : (
                      <span className="text-[8px] font-black px-2 py-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-500 rounded uppercase">Tepat waktu</span>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-300 dark:border-white/5">
                  <ClipboardList className="mx-auto text-slate-300 mb-2" size={32} />
                  <p className="text-xs text-slate-500 font-medium">Tidak ada data kehadiran ditemukan</p>
                </div>
              )}
            </div>
          </div>
        )}

          {activeNav === 'profil' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-2xl p-6 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-lg">{userProfile.name?.charAt(0)}</div>
                <h3 className="font-bold text-lg dark:text-white">{userProfile.name}</h3>
                <p className="text-xs text-slate-500 mb-6">{userProfile.email || 'wali.murid@email.com'}</p>
                <div className='flex items-center gap-4'>
                  <button onClick={logout} className={`${installPrompt ? 'w-max' : 'w-full'} px-4 py-4 bg-red-500/10 text-red-500 rounded-xl font-bold text-xs uppercase tracking-widest border border-red-500/20 flex items-center justify-center gap-2`}>
                  <p className='w-max flex items-center gap-3'>
                    <LogOut size={16} /> Keluar Aplikasi
                  </p>
                  </button>
                  {installPrompt && (
                    <button 
                      onClick={handleInstallClick}
                      className="w-max py-4 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2"
                      >
                      <p className='w-max flex gap-3 items-center px-4'>
                        <Download size={16} /> Install Aplikasi
                      </p>
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* BOTTOM NAVIGATION */}
      <div className="fixed w-full bottom-0 left-0 right-0 z-50">
        <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 md:rounded-tl-2xl md:rounded-tr-2xl shadow-2xl flex items-center justify-around py-3 md:py-4">
          <button onClick={() => setActiveNav('home')} className={`flex flex-col items-center gap-1 transition-all ${activeNav === 'home' ? 'text-blue-400' : 'dark:text-white'}`}>
            <Home size={20} />
            <span className="text-[8px] font-bold uppercase">Beranda</span>
          </button>
          <button onClick={() => setActiveNav('riwayat')} className={`flex flex-col items-center gap-1 transition-all ${activeNav === 'riwayat' ? 'text-blue-400' : 'dark:text-white'}`}>
            <ClipboardList size={20} />
            <span className="text-[8px] font-bold uppercase">Riwayat</span>
          </button>
          <button onClick={() => setActiveNav('profil')} className={`flex flex-col items-center gap-1 transition-all ${activeNav === 'profil' ? 'text-blue-400' : 'dark:text-white'}`}>
            <UserCircle size={20} />
            <span className="text-[8px] font-bold uppercase">Profil</span>
          </button>
        </div>
      </div>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
}