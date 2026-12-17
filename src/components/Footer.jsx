import { Link } from 'react-router-dom'
const columns = [
  { title: 'Product', links: [
    { label: 'ArcOS', href: '#arcos' },
    { label: 'Features', href: '#features' },
    { label: 'Toolchains', href: '#toolchains' },
  ]},
  { title: 'Get started', links: [
    { label: 'Create account', href: '/signup', to: true },
    { label: 'Log in', href: '/login', to: true },
  ]},
  { title: 'Legal', links: [
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
  ]},
]
export default function Footer() {
  return (
    <footer data-nav="light" className="border-t border-linedark bg-ink text-paper">
      <div className="mx-auto max-w-content px-6 pb-10 pt-16 lg:px-12 lg:pt-24">
        <p className="font-display text-[13vw] font-bold leading-none tracking-tighter text-paper/[0.07] sm:text-[9rem]">ORIANS <span className="text-outline text-paper/[0.14]">STUDIO</span></p>
        <div className="-mt-6 grid gap-12 sm:grid-cols-2 lg:-mt-14 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <span className="flex items-center gap-2 font-display text-lg font-bold tracking-[0.22em]"><span className="h-2 w-2 rotate-45 bg-ember" />ORIANS <span className="pl-[0.35em] text-[11px] font-medium lowercase tracking-[0.3em] text-ember">studio</span></span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/50">A full Linux dev machine, in your browser. Your files, your tools, your rules.</p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-mono text-[10px] uppercase tracking-[0.28em] text-paper/40">{col.title}</h4>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => link.to ? (
                  <li key={link.label}><Link to={link.href} className="text-sm text-paper/65 transition-colors hover:text-paper">{link.label}</Link></li>
                ) : (
                  <li key={link.label}><a href={link.href} className="text-sm text-paper/65 transition-colors hover:text-paper">{link.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-linedark pt-6 sm:flex-row">
          <p className="font-mono text-xs text-paper/35">© Orians 2026</p>
          <p className="font-mono text-xs text-paper/35">Built without boundaries.</p>
        </div>
      </div>
    </footer>
  )
}
