export function StatCard({ label, value, icon: Icon, iconBg, iconColor, subtitle }) {
  return (
    <div className="card flex h-full flex-col justify-between p-4 transition-colors hover:border-slate-300 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="min-h-[2rem] text-xs font-medium leading-4 text-slate-500">{label}</p>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon className={`h-[18px] w-[18px] ${iconColor}`} />
        </div>
      </div>
      <div className="mt-2">
        <p className="text-2xl font-semibold leading-none tracking-tight text-slate-900">{value}</p>
        <p className="mt-1.5 min-h-[1rem] text-xs text-slate-400">{subtitle || '\u00A0'}</p>
      </div>
    </div>
  );
}
