// import { CheckCircle, ChevronDown, Clock, Filter, Search } from 'lucide-react';
// import moment from 'moment';

// export default function HistorySection({ 
//   filteredAttendance, showFilter, setShowFilter, 
//   filterDate, setFilterDate, filterMonth, setFilterMonth, 
//   filterYear, setFilterYear, resetFilter, isLoading 
// }: any) {
//   return (
//     <div className="space-y-4 animate-in fade-in duration-500">
//       {/* Tombol Filter */}
//       <button onClick={() => setShowFilter(!showFilter)} className="flex items-center justify-between w-full bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 px-5 py-3.5 rounded-xl shadow-sm">
//         <div className="flex items-center gap-2">
//           <Filter size={14} className="text-blue-500" />
//           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Filter Riwayat</span>
//         </div>
//         <ChevronDown size={16} className={`text-slate-400 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
//       </button>

//       {/* Panel Filter */}
//       {showFilter && (
//         <div className="p-5 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl space-y-4 shadow-xl">
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
//             <div className="space-y-1.5 col-span-2 sm:col-span-1">
//               <label className="text-[9px] uppercase font-bold text-slate-400">Tanggal</label>
//               <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-xs outline-none" />
//             </div>
//             <div className="space-y-1.5">
//               <label className="text-[9px] uppercase font-bold text-slate-400">Bulan</label>
//               <select value={filterMonth} onChange={(e) => {setFilterMonth(e.target.value); setFilterDate('')}} className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-xs outline-none">
//                 <option value="">Semua</option>
//                 {moment.months().map((m, i) => <option key={m} value={moment().month(i).format('MM')}>{m}</option>)}
//               </select>
//             </div>
//             <div className="space-y-1.5 text-center">
//               <label className="text-[9px] uppercase font-bold text-slate-400 block">Reset</label>
//               <button onClick={resetFilter} className="text-red-500 p-2"><Search size={16} className="mx-auto" /></button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* List */}
//       {isLoading ? (
//         <div className="py-20 text-center"><div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
//       ) : filteredAttendance.length > 0 ? (
//         filteredAttendance.map((log: any) => (
//           <div key={log.id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-4 rounded-xl flex items-center justify-between shadow-sm">
//             <div className="flex items-center gap-4">
//               <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${log.isLate ? 'border-orange-500/20 bg-orange-50 text-orange-600' : 'border-emerald-500/20 bg-emerald-50 text-emerald-600'}`}>
//                 <span className="text-[10px] font-black">{moment(log.date).format('DD')}</span>
//                 <span className="text-[8px] uppercase font-bold">{moment(log.date).format('MMM')}</span>
//               </div>
//               <div>
//                 <h4 className="text-sm font-bold dark:text-white">{log.status}</h4>
//                 <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1"><Clock size={10} /> {log.time}</p>
//               </div>
//             </div>
//             {log.isLate ? <span className="text-[8px] font-black px-2 py-1 bg-orange-500/10 text-orange-500 rounded-md uppercase">Late</span> : <CheckCircle size={18} className="text-emerald-500/50" />}
//           </div>
//         ))
//       ) : (
//         <div className="text-center py-20 bg-white dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
//           <p className="text-xs text-slate-500">Data tidak ditemukan.</p>
//         </div>
//       )}
//     </div>
//   );
// }


import { CheckCircle, ChevronDown, Clock, Filter, Search, FileDown } from 'lucide-react';
import moment from 'moment';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function HistorySection({ 
  filteredAttendance, showFilter, setShowFilter, 
  filterDate, setFilterDate, filterMonth, setFilterMonth, 
  filterYear, setFilterYear, resetFilter, isLoading,
  studentName // Tambahkan prop ini untuk judul PDF
}: any) {

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Konfigurasi Header PDF
    doc.setFontSize(18);
    doc.text('Laporan Kehadiran Siswa', 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Nama Siswa: ${studentName || '-'}`, 14, 30);
    doc.text(`Tanggal Cetak: ${moment().format('DD MMMM YYYY, HH:mm')}`, 14, 35);
    
    // Header Tabel
    const tableColumn = ["No", "Tanggal", "Jam", "Status", "Keterangan"];
    
    // Data Tabel
    const tableRows = filteredAttendance.map((log: any, index: number) => [
      index + 1,
      moment(log.date).format('DD MMMM YYYY'),
      log.time,
      log.status,
      log.isLate ? 'Terlambat' : 'Tepat Waktu'
    ]);

    // Generate Tabel
    autoTable(doc, {
      startY: 45,
      head: [tableColumn],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }, // Warna biru-600 (Tailwind)
      styles: { fontSize: 9 },
    });

    // Simpan PDF
    doc.save(`Presensi_${studentName}_${moment().format('YYYYMMDD')}.pdf`);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      
      {/* Tombol Aksi (Filter & Export) */}
      <div className="flex gap-2">
        <button 
          onClick={() => setShowFilter(!showFilter)} 
          className="flex-1 flex items-center justify-between bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 px-5 py-3.5 rounded-xl shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-blue-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Filter Riwayat</span>
          </div>
          <ChevronDown size={16} className={`text-slate-400 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
        </button>

        <button 
          onClick={exportToPDF}
          disabled={filteredAttendance.length === 0}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white px-5 py-3.5 rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all active:scale-95"
        >
          <FileDown size={16} />
          <span className="hidden sm:inline text-[10px] font-black uppercase tracking-wider">Export PDF</span>
        </button>
      </div>

      {/* Panel Filter */}
      {showFilter && (
        <div className="p-5 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl space-y-4 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label className="text-[9px] uppercase font-bold text-slate-400">Tanggal</label>
              <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-xs outline-none dark:text-white" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase font-bold text-slate-400">Bulan</label>
              <select value={filterMonth} onChange={(e) => {setFilterMonth(e.target.value); setFilterDate('')}} className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-xs outline-none dark:text-white">
                <option value="">Semua</option>
                {moment.months().map((m, i) => <option key={m} value={moment().month(i).format('MM')}>{m}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-slate-400">Tahun</label>
                <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-xs outline-none dark:text-white">
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>
            <div className="space-y-1.5 text-center flex flex-col justify-end">
              <button onClick={resetFilter} className="text-red-500 bg-red-50 dark:bg-red-500/10 p-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                <Search size={14} />
                <span className="text-[9px] font-bold uppercase">Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List (Sama seperti sebelumnya) */}
      {isLoading ? (
        <div className="py-20 text-center"><div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : filteredAttendance.length > 0 ? (
        filteredAttendance.map((log: any) => (
          <div key={log.id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${log.isLate ? 'border-orange-500/20 bg-orange-50 dark:bg-orange-500/5 text-orange-600' : 'border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/5 text-emerald-600'}`}>
                <span className="text-[10px] font-black">{moment(log.date).format('DD')}</span>
                <span className="text-[8px] uppercase font-bold">{moment(log.date).format('MMM')}</span>
              </div>
              <div>
                <h4 className="text-sm font-bold dark:text-white">{log.status}</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1"><Clock size={10} /> {log.time}</p>
              </div>
            </div>
            {log.isLate ? <span className="text-[8px] font-black px-2 py-1 bg-orange-500/10 text-orange-500 rounded-md uppercase">Late</span> : <CheckCircle size={18} className="text-emerald-500/50" />}
          </div>
        ))
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
          <p className="text-xs text-slate-500 font-medium">Data tidak ditemukan.</p>
        </div>
      )}
    </div>
  );
}