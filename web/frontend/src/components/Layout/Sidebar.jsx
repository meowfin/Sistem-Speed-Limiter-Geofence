const DEFAULT_LINKS = [
  ['#ringkasan', 'Ringkasan'],
  ['#peta', 'Peta Geofence'],
  ['#grafik', 'Grafik'],
  ['#aktivitas', 'Riwayat aktivitas'],
];

export default function Sidebar({ links = DEFAULT_LINKS }) {
  return (
    <aside className="app-surface sticky top-[61px] hidden h-[calc(100vh-61px)] w-52 shrink-0 rounded-none border-y-0 border-l-0 p-4 md:block">
      <nav className="flex flex-col gap-1 text-sm">
        {links.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-lg px-3 py-2 text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
          >
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}