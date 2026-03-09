import { LogOut, Mail, ShieldCheck } from 'lucide-react';

export default function ProfileSection({ userProfile, onLogout }: any) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="p-6 flex flex-col items-center border-b border-slate-100 dark:border-white/5">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-3xl font-bold text-white mb-4">
            {userProfile.name?.charAt(0)}
          </div>
          <h3 className="font-bold text-lg dark:text-white">{userProfile.name}</h3>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-medium">Wali Murid</p>
        </div>
        
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <Mail size={16} className="text-slate-400" />
            <div>
              <p className="text-[8px] uppercase font-bold text-slate-400">Email</p>
              <p className="text-xs dark:text-slate-200">{userProfile.email || 'user@email.com'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <ShieldCheck size={16} className="text-emerald-500" />
            <div>
              <p className="text-[8px] uppercase font-bold text-slate-400">Status Akun</p>
              <p className="text-xs text-emerald-600 font-bold">Terverifikasi</p>
            </div>
          </div>
        </div>
      </div>

      <button onClick={onLogout} className="w-full cursor-pointer active:scale-[0.97] hover:brightness-90 flex items-center justify-center gap-2 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest border border-red-500/20 duration-200 transition-all">
        <LogOut size={16} /> Keluar Aplikasi
      </button>
    </div>
  );
}