import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AlertCircle,
  Calendar, // Icon baru
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  ClockCheck,
  Download,
  ExternalLink,
  Filter,
  GraduationCap,
  Home,
  LogOut,
  Moon,
  Newspaper,
  Sun,
  TrendingUp,
  UserCircle,
  X
} from 'lucide-react';
import moment from 'moment';
import 'moment/locale/id';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const BASE_URL = "https://be-school.kiraproject.id/orang-tua";
const NEWS_URL = "https://be-school.kiraproject.id/berita";
const ALUMNI_FIND_URL = "https://be-school.kiraproject.id/alumni"; // Endpoint Alumni

// --- SUB-KOMPONEN: HOME STATS ---
const HomeSection = ({ attendance }: { attendance: any[] }) => {
  const totalHadir = attendance.filter(a => !a.isLate).length;
  const totalTelat = attendance.filter(a => a.isLate).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Tepat Waktu</p>
          <p className="text-2xl font-bold dark:text-white mt-1">{totalHadir}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
          <div className="w-8 h-8 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center mb-3">
            <Clock size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Terlambat</p>
          <p className="text-2xl font-bold dark:text-white mt-1">{totalTelat}</p>
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE COMPONENT ---
export default function ParentDashboardPage() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('home');
  const [children, setChildren] = useState<any[]>([]);
  const [activeChildId, setActiveChildId] = useState<number>(0);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [alumniData, setAlumniData] = useState<any>(null); // State Alumni
  const [isLoading, setIsLoading] = useState(true);
  const [isAlumniLoading, setIsAlumniLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [showFilter, setShowFilter] = useState(false);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(moment().format('YYYY'));
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const userProfile = useMemo(() => JSON.parse(localStorage.getItem('user_profile') || '{}'), []);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setIsDarkMode(savedTheme === 'dark');
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    if (!token || !userProfile.id) {
      navigate('/', { replace: true });
    } else {
      fetchInitialData();
    }
  }, [token, navigate, userProfile.id]);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const resAtt = await axios.get(`${BASE_URL}/${userProfile.id}/kehadiran-siswa`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (resAtt.data.success) {
        setAttendance(resAtt.data.data);
        const uniqueChildren = Array.from(new Set(resAtt.data.data.map((a: any) => a.studentName)))
          .map(name => {
            const childData = resAtt.data.data.find((a: any) => a.studentName === name);
            return { name, class: childData.class, schoolId: childData.schoolId, nis: childData.nis };
          });
        setChildren(uniqueChildren);

        const schoolId = uniqueChildren[0]?.schoolId || userProfile.schoolId || 1;
        const resNews = await axios.get(`${NEWS_URL}?schoolId=${schoolId}`);
        if (resNews.data.success) setNews(resNews.data.data);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Logika Fetch Data Alumni
  const fetchAlumniStatus = async (child: any) => {
    setIsAlumniLoading(true);
    setAlumniData(null);
    try {
      // Menggunakan pencarian berdasarkan name dan schoolId
      const res = await axios.get(`${ALUMNI_FIND_URL}?schoolId=${userProfile.schoolId}&name=${child.name}`);
      if (res.data.success && res.data.data.length > 0) {
        setAlumniData(res.data.data[0]);
      }
    } catch (err) {
      console.error("Alumni Fetch Error", err);
    } finally {
      setIsAlumniLoading(false);
    }
  };

  useEffect(() => {
    if (activeNav === 'kelulusan' && children[activeChildId]) {
      fetchAlumniStatus(children[activeChildId]);
    }
  }, [activeNav, activeChildId, children]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter(item => {
      if (item.studentName !== children[activeChildId]?.name) return false;
      const itemDate = moment(item.date);
      if (filterMonth && itemDate.format('MM') !== filterMonth) return false;
      if (filterYear && itemDate.format('YYYY') !== filterYear) return false;
      return true;
    });
  }, [attendance, children, activeChildId, filterMonth, filterYear]);

  const toggleTheme = () => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  const logout = () => { localStorage.clear(); navigate('/'); };

  
  const downloadPDF = () => {
    const doc = new jsPDF();
    const student = children[activeChildId];
    doc.setFontSize(18);
    doc.text('Laporan Kehadiran Siswa', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Nama: ${student?.name}`, 14, 30);
    doc.text(`Kelas: ${student?.class}`, 14, 36);
    doc.text(`Periode: ${filterMonth ? moment().month(parseInt(filterMonth)-1).format('MMMM') : 'Semua'} ${filterYear}`, 14, 42);

    const body = filteredAttendance.map(log => [
      moment(log.date).format('DD MMMM YYYY'),
      log.status,
      log.time,
      log.isLate ? 'Terlambat' : 'Tepat Waktu'
    ]);

    autoTable(doc, {
      startY: 50,
      head: [['Tanggal', 'Status', 'Jam Tapping', 'Keterangan']],
      body: body,
      headStyles: { fillColor: [37, 99, 235] },
    });
    doc.save(`Presensi_${student?.name}_${moment().format('YYYYMMDD')}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-200 font-sans pb-32 transition-colors duration-300">
      
      {/* MODAL DETAIL BERITA (Sama seperti sebelumnya) */}
      {selectedNews && (
        <div className="fixed inset-0 z-[999999999] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setSelectedNews(null)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 md:rounded-t-3xl md:rounded-3xl shadow-2xl overflow-auto h-[100svh] md:max-h-[90vh] flex flex-col animate-in slide-in-from-bottom-full duration-500">
            <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-4 border-b dark:border-white/5 flex items-center justify-between">
              <span className="text-[14px] font-black uppercase tracking-widest dark:text-white">{selectedNews.category}</span>
              <button onClick={() => setSelectedNews(null)} className="p-2 rounded-full bg-red-600 text-white cursor-pointer hover:brightness-90 active:scale-95 transition-transform"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {selectedNews.imageUrl && <img src={selectedNews.imageUrl} className="w-full h-64 object-cover rounded-2xl" alt="news" />}
              <h2 className="text-xl font-bold dark:text-white">{selectedNews.title}</h2>
              <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 pb-10" dangerouslySetInnerHTML={{ __html: selectedNews.content }} />
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">{userProfile.name?.charAt(0)}</div>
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
        {/* TAB ANAK */}
        {(activeNav === 'home' || activeNav === 'riwayat' || activeNav === 'kelulusan') && children.length > 1 && (
          <div className="relative z-20py-4"> 
            <div className={`flex gap-2 grid grid-cols-${children.length} no-scrollbar overflow-x-auto`}>
              {children.map((child, index) => (
                <button
                  key={index}
                  onClick={() => { setActiveChildId(index); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`cursor-pointer active:scale-[0.97] hover:brightness-85 hover:border-white/10 border border-transparent py-3 px-6 rounded-xl text-[10px] font-bold uppercase tracking-widest ${activeChildId === index ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900/80 text-slate-500 border-blue-600 dark:text-slate-400 border dark:border-white/20'}`}
                >
                  {child.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          {/* MENU: HOME */}
          {activeNav === 'home' && (
            <>
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 mb-6 text-white shadow-xl">
                <h2 className="text-2xl font-bold">{children[activeChildId]?.name}</h2>
                <p className="text-xs opacity-80 mt-1 uppercase tracking-widest font-medium">Kelas {children[activeChildId]?.class}</p>
                <ClockCheck size={100} className='rotate-10 absolute top-[-10px] right-[-10px] opacity-[0.2] text-white' />
              </div>
              <HomeSection attendance={attendance.filter(a => a.studentName === children[activeChildId]?.name)} />
            </>
          )}

          {/* MENU: KELULUSAN */}
          {activeNav === 'kelulusan' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-lg font-bold dark:text-white flex items-center gap-2 uppercase tracking-tight">
                <GraduationCap className="text-blue-500" size={24} /> Status Kelulusan
              </h2>
              
              {isAlumniLoading ? (
                <div className="py-20 text-center"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto" /></div>
              ) : alumniData ? (
                <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-xl">
                  <div className="h-2 bg-gradient-to-r from-blue-500 to-emerald-500"></div>
                  <div className="p-8 text-center space-y-5">
                    {alumniData.photoUrl ? (
                      <img src={alumniData.photoUrl} className="w-32 h-32 mx-auto rounded-2xl object-cover border-4 border-white dark:border-slate-800 shadow-xl" alt="alumni" />
                    ) : (
                      <div className="w-24 h-24 mx-auto bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400"><UserCircle size={48} /></div>
                    )}
                    
                    <div>
                      <h3 className="text-xl font-black dark:text-white uppercase leading-tight">{alumniData.name}</h3>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">NIS: {alumniData.nis || '-'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl">
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Tahun Lulus</p>
                        <p className="text-lg font-bold text-blue-500">{alumniData.graduationYear}</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl">
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Angkatan</p>
                        <p className="text-lg font-bold text-emerald-500">{alumniData.batch}</p>
                      </div>
                    </div>

                    <div className={`flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-[10px] uppercase tracking-widest ${alumniData.isVerified ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-orange-500/10 text-orange-500 border border-orange-500/20'}`}>
                      {alumniData.isVerified ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      {alumniData.isVerified ? 'Lulus Terverifikasi' : 'Proses Verifikasi'}
                    </div>

                    {alumniData.description && (
                      <div className="pt-4 border-t dark:border-white/5 text-left">
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Kesan & Pesan:</p>
                        <p className="text-xs italic text-slate-600 dark:text-slate-400 leading-relaxed">"{alumniData.description}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900/20 rounded-3xl border border-dashed border-slate-300 dark:border-white/5 px-10">
                  <GraduationCap size={48} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-sm font-bold dark:text-white">Data Belum Tersedia</p>
                  <p className="text-xs text-slate-500 mt-2">Data kelulusan untuk {children[activeChildId]?.name} belum diunggah atau masih dalam proses oleh admin sekolah.</p>
                </div>
              )}
            </div>
          )}

          {activeNav === 'berita' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-lg font-bold dark:text-white flex items-center gap-2 uppercase tracking-tight">
                <Newspaper className="text-blue-500" size={20} /> Berita Sekolah
              </h2>
              {news.length > 0 ? (
                <div className="grid gap-5">
                  {news.map((item) => (
                    <div key={item.id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm group">
                      {item.imageUrl && (
                        <div className="relative h-44 overflow-hidden">
                          <img src={item.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="news" />
                          <div className="absolute top-3 left-3"><span className="px-3 py-1 bg-blue-600 text-white text-[9px] font-black uppercase rounded-full shadow-lg">{item.category}</span></div>
                        </div>
                      )}
                      <div className="p-5">
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 mb-2 font-bold uppercase tracking-wider">
                          <Calendar size={12} className="text-blue-500" /> {moment(item.publishDate).format('DD MMMM YYYY')}
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white leading-tight mb-2 transition-colors">{item.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">{item.content.replace(/<[^>]*>?/gm, '')}</p>
                        <button onClick={() => setSelectedNews(item)} className="text-[12px] font-black uppercase tracking-widest hover:text-blue-600 cursor-pointer active:scale-[0.98] text-blue-500 flex items-center gap-1 hover:gap-2 transition-all">Baca Selengkapnya <ExternalLink size={12} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-300 dark:border-white/5">
                  <Newspaper className="mx-auto text-slate-300 mb-2" size={32} />
                  <p className="text-xs text-slate-500 font-medium">Belum ada berita terbaru</p>
                </div>
              )}
            </div>
          )}

          {/* MENU: RIWAYAT */}
          {activeNav === 'riwayat' && (
            <div className="space-y-4 animate-in fade-in duration-500">
              <div className="flex gap-2">
                <button onClick={() => setShowFilter(!showFilter)} className="flex-1 flex items-center justify-between bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 px-5 py-3.5 rounded-xl shadow-sm">
                  <div className="flex items-center gap-2"><Filter size={14} className="text-blue-500" /><span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Filter</span></div>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
                </button>
                <button onClick={downloadPDF} disabled={filteredAttendance.length === 0} className="bg-red-700 disabled:bg-slate-300 text-white px-4 rounded-xl shadow-lg transition-all active:scale-95"><Download size={18} /></button>
              </div>

              {showFilter && (
                <div className="p-5 bg-white dark:bg-slate-900 border dark:border-white/10 rounded-xl grid grid-cols-2 gap-4 shadow-xl animate-in zoom-in-95 duration-200">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Bulan</label>
                    <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="w-full bg-slate-100 dark:bg-slate-800 rounded-lg p-2 text-xs outline-none border border-transparent focus:border-blue-500">
                      <option value="">Semua Bulan</option>
                      {moment.months().map((m, i) => <option key={m} value={moment().month(i).format('MM')}>{m}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Tahun</label>
                    <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="w-full bg-slate-100 dark:bg-slate-800 rounded-lg p-2 text-xs outline-none border border-transparent focus:border-blue-500">
                      <option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {isLoading ? (
                  <div className="text-center py-10"><div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div><span className="opacity-50 text-[10px] font-bold uppercase tracking-widest">Memuat...</span></div>
                ) : filteredAttendance.length > 0 ? (
                  filteredAttendance.map((log: any) => (
                    <div key={log.id} className="bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 p-4 rounded-xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${log.isLate ? 'border-orange-500/20 bg-orange-50 dark:bg-orange-500/10 text-orange-600' : 'border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600'}`}>
                          <span className="text-[10px] font-black">{moment(log.date).format('DD')}</span><span className="text-[8px] font-bold uppercase">{moment(log.date).format('MMM')}</span>
                        </div>
                        <div><h4 className="text-sm font-bold dark:text-white">{log.status}</h4><p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1"><Clock size={10} /> {log.time} • {moment(log.date).format('dddd')}</p></div>
                      </div>
                      <span className={`text-[8px] font-black px-2 py-1 rounded uppercase ${log.isLate ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-500' : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-500'}`}>{log.isLate ? 'Terlambat' : 'Tepat Waktu'}</span>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center bg-white dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-300 dark:border-white/5"><ClipboardList className="mx-auto text-slate-300 mb-2" size={32} /><p className="text-xs text-slate-500 font-medium">Data tidak ditemukan</p></div>
                )}
              </div>
            </div>
          )}

          {/* MENU: PROFIL */}
          {activeNav === 'profil' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="bg-white dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-2xl p-6 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-lg">
                  {userProfile.name?.charAt(0)}
                </div>
                <h3 className="font-bold text-lg dark:text-white">{userProfile.name}</h3>
                <p className="text-xs text-slate-500 mb-6 font-medium">{userProfile.email || 'Orang Tua Murid'}</p>
                
                <div className='flex items-center gap-4 w-full'>
                  {/* Tombol memicu modal, bukan langsung logout */}
                  <button 
                    onClick={() => setShowLogoutConfirm(true)} 
                    className="cursor-pointer hover:brightness-90 active:scale-[0.97] flex-1 px-4 py-4 bg-red-500/10 text-red-500 rounded-xl font-bold text-[10px] uppercase tracking-widest border border-red-500/20 flex items-center justify-center gap-2"
                  >
                    <LogOut size={16} /> Keluar
                  </button>

                  {installPrompt && (
                    <button 
                      onClick={() => { installPrompt.prompt(); }} 
                      className="flex-1 py-4 bg-blue-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg flex items-center justify-center gap-2"
                    >
                      <Download size={16} /> Install App
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MODAL KONFIRMASI LOGOUT */}
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-[999999999] flex items-center justify-center p-6">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300" 
                onClick={() => setShowLogoutConfirm(false)} 
              />
              
              {/* Card Modal */}
              <div className="relative w-full md:max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <LogOut size={32} />
                </div>
                
                <h3 className="text-lg font-bold dark:text-white mb-2">Konfirmasi Keluar</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                  Apakah Anda yakin ingin keluar dari akun ini? Anda perlu masuk kembali nanti.
                </p>
                
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={logout} 
                    className="cursor-pointer hover:brightness-85 w-full py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-red-900/20 active:scale-[0.97] transition-all"
                  >
                    Ya, Keluar Sekarang
                  </button>
                  <button 
                    onClick={() => setShowLogoutConfirm(false)} 
                    className="cursor-pointer hover:brightness-85 w-full py-4 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-[0.97] transition-all"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM NAVIGATION */}
      <div className="fixed w-full bottom-0 left-0 right-0 z-50">
        <div className="max-w-2xl mx-auto bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 md:rounded-t-2xl shadow-2xl flex items-center justify-around py-3">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'berita', icon: Newspaper, label: 'Berita' },
            { id: 'kelulusan', icon: GraduationCap, label: 'Lulus' },
            { id: 'riwayat', icon: ClipboardList, label: 'Riwayat' },
            { id: 'profil', icon: UserCircle, label: 'Profil' }
          ].map((nav) => (
            <button key={nav.id} onClick={() => setActiveNav(nav.id)} className={`cursor-pointer active:scale-[0.97] hover:text-white flex flex-col items-center gap-1 transition-all flex-1 ${activeNav === nav.id ? 'text-white scale-110' : 'text-slate-400 dark:text-slate-500'}`}>
              <nav.icon size={20} />
              <span className="text-[8px] font-black uppercase tracking-tighter">{nav.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}