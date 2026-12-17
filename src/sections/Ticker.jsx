const items = ['PYTHON 3.12', 'RUST 1.82', 'NODE 22', 'OPENJDK 21', 'C/C++', 'ANDROID SDK', 'BLENDER 4.2', 'DOCKER', 'GOLANG 1.23', 'TERRAFORM', 'NOVNC']

export default function Ticker() {
  const row = [...items, ...items]
  return (
    <section data-nav="light" className="relative overflow-hidden border-y border-ink bg-ink py-6">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="animate-marquee flex w-max items-center gap-12 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-12">
            <span className="font-display text-sm font-medium uppercase tracking-[0.32em] text-paper/75 transition-colors hover:text-paper">{item}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-ember/80" />
          </span>
        ))}
      </div>
    </section>
  )
}
