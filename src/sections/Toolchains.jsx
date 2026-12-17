import { useState } from 'react'
import { Check, Filter } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'

const cats = [
  { id: 'all', label: 'everything' },
  { id: 'languages', label: 'languages' },
  { id: 'gui', label: 'gui apps' },
  { id: 'devops', label: 'devops' },
  { id: 'mobile', label: 'mobile' },
  { id: 'tools', label: 'tooling' },
]

const chains = [
  { name: 'python', version: '3.12.1', cat: 'languages' },
  { name: 'rust + cargo', version: '1.82.0', cat: 'languages' },
  { name: 'node.js', version: '22.9.0', cat: 'languages' },
  { name: 'openjdk', version: '21.0.4', cat: 'languages' },
  { name: 'gcc / clang', version: '14.2 / 18.1', cat: 'languages' },
  { name: 'golang', version: '1.23.2', cat: 'languages' },
  { name: 'android sdk + ndk', version: 'r35 / 27.0', cat: 'mobile' },
  { name: 'android studio', version: '2024.2.1', cat: 'mobile' },
  { name: 'docker + podman', version: '27.3 / 5.2', cat: 'devops' },
  { name: 'terraform', version: '1.9.8', cat: 'devops' },
  { name: 'blender', version: '4.2 LTS', cat: 'gui' },
  { name: 'code-server', version: '4.99.0', cat: 'gui' },
  { name: 'novnc', version: '1.5.0', cat: 'gui' },
  { name: 'git + github cli', version: '2.46 / 2.62', cat: 'tools' },
  { name: 'npm / pip / cargo / maven', version: 'latest', cat: 'tools' },
  { name: 'gdb / lldb', version: '15.1 / 18.1', cat: 'tools' },
  { name: 'valgrind / clippy', version: '3.23 / 0.1', cat: 'tools' },
]

export default function Toolchains() {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? chains : chains.filter((c) => c.cat === filter)

  return (
    <section id="toolchains" data-nav="dark" className="bg-paper">
      <div className="mx-auto max-w-content px-6 py-24 lg:px-12 lg:py-32">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-xs tracking-[0.35em] text-ink/45"><span className="h-px w-10 bg-ember" />PREINSTALLED</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-5xl">Every toolchain<span className="text-ember">.</span><br />Day one<span className="text-outline">.</span></h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/55">No setup scripts, no brew installs, no "works on my machine." Run the verifier below — every package is checked the moment your container boots.</p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-8">
                <p className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ink/40"><Filter size={11} /> filter</p>
                <div className="flex flex-wrap gap-2">
                  {cats.map((c) => (
                    <button key={c.id} type="button" onClick={() => setFilter(c.id)}
                      className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors ${filter === c.id ? 'border-ink bg-ink text-paper' : 'border-linelight bg-white text-ink/55 hover:border-ink hover:text-ink'}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.16}>
            <div className="overflow-hidden rounded-2xl border border-ink/15 bg-ink shadow-2xl shadow-ink/15">
              <div className="flex items-center gap-2 border-b border-linedark bg-coal px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/45" />
                <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-paper/40">toolchain — verify</span>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-ember"><span className="h-1.5 w-1.5 rounded-full bg-ember" />online</span>
              </div>

              <div className="px-4 py-4 font-mono text-[12px] sm:px-5">
                <p className="text-ember">$ orian tools --verify{filter !== 'all' ? ` --cat ${filter}` : ''}</p>

                <div className="mt-3 divide-y divide-white/5">
                  {list.map((c) => (
                    <div key={c.name} className="flex items-center gap-3 py-2 transition-colors hover:bg-white/5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-paper/15"><Check size={11} className="text-paper" /></span>
                      <span className="min-w-0 truncate text-paper/85">{c.name}</span>
                      <span className="hidden h-px flex-1 bg-white/10 sm:block" />
                      <span className="ml-auto shrink-0 text-paper/45 sm:ml-0">{c.version}</span>
                      <span className="hidden w-16 shrink-0 text-right text-paper/30 sm:block">ready</span>
                    </div>
                  ))}
                </div>

                <p className="mt-4 border-t border-linedark pt-3 text-paper/45">
                  <span className="text-paper">✔</span> {list.length} of {chains.length} packages verified <span className="text-paper/30">in 0.42s</span>
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
