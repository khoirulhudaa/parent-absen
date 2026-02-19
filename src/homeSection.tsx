import { Info, TrendingUp, Clock } from 'lucide-react';

export default function HomeSection({ attendance }: { attendance: any[] }) {
  const totalHadir = attendance.filter(a => !a.isLate).length;
  const totalTelat = attendance.filter(a => a.isLate).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-white/5">
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500">Tepat Waktu</p>
          <p className="text-2xl font-bold dark:text-white">{totalHadir}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-white/5">
          <div className="w-8 h-8 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center mb-3">
            <Clock size={18} />
          </div>
          <p className="text-[10px] uppercase font-bold text-slate-500">Terlambat</p>
          <p className="text-2xl font-bold dark:text-white">{totalTelat}</p>
        </div>
      </div>

      <div className="bg-blue-600/10 border border-blue-600/20 p-4 rounded-2xl flex gap-3">
        <Info className="text-blue-600 shrink-0" size={20} />
        <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
          Pastikan putra/putri Anda tiba di sekolah sebelum pukul 07:00 WIB untuk menghindari catatan keterlambatan.
        </p>
      </div>
    </div>
  );
}