import { Briefcase, CheckCircle2, LineChart, CalendarClock } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Briefcase,
    title: 'Unified Pipeline',
    text: 'Track every role from Saved to Offer in one structured workspace.',
  },
  {
    icon: CalendarClock,
    title: 'Never Miss Follow-ups',
    text: 'Surface upcoming interviews and overdue follow-ups automatically.',
  },
  {
    icon: LineChart,
    title: 'Live Analytics',
    text: 'Real-time metrics and status distribution powered by your data.',
  },
];

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-[44%] max-w-xl flex-col justify-between bg-navy-900 p-10 text-white lg:flex">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">CareerTrack</span>
          </div>

          <div className="mt-14">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
              Stay organized through every stage of your job search.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Replace scattered spreadsheets with a dedicated dashboard built to track applications,
              interviews, follow-ups, and offers cleanly.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-indigo-400">
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          CareerTrack &middot; Built by Shivansh Singh
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">CareerTrack</span>
          </div>

          <div className="card p-6 sm:p-7">
            <div className="mb-5">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
            </div>
            {children}
          </div>

          {footer ? <div className="mt-4 text-center text-sm text-slate-600">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
