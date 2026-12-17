import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import {
  Terminal as TerminalIcon, FolderOpen, Settings, MonitorPlay,
  X, Minus, Square, Maximize2, Minimize2, LogOut, Cpu, Boxes,
  Search, Power, Moon, RotateCcw, Wifi, Volume2, LayoutGrid,
  Code2, FileText, Box, ChevronRight
} from 'lucide-react'

const MENUBAR_H = 32

/* ─── App registry — real OS style: no "language apps" ─── */
const APP_DEFS = [
  { id: 'terminal', label: 'Terminal', icon: TerminalIcon, color: 'from-[#26262b] to-[#121214]', textColor: 'text-ember', defaultW: 680, defaultH: 440, group: 'dev' },
  { id: 'vscode', label: 'VS Code', icon: Code2, color: 'from-[#1c1c21] to-[#0d0d10]', textColor: 'text-paper/85', defaultW: 820, defaultH: 520, group: 'dev' },
  { id: 'android-studio', label: 'Android Studio', icon: MonitorPlay, color: 'from-[#212126] to-[#101013]', textColor: 'text-paper/85', defaultW: 760, defaultH: 500, group: 'dev' },
  { id: 'blender', label: 'Blender', icon: Box, color: 'from-[#1a1a1e] to-[#0d0d10]', textColor: 'text-paper/85', defaultW: 700, defaultH: 480, group: 'dev' },
  { id: 'toolchains', label: 'Toolchains', icon: Boxes, color: 'from-[#1f1f24] to-[#101014]', textColor: 'text-paper/85', defaultW: 780, defaultH: 500, group: 'sys' },
  { id: 'files', label: 'Files', icon: FolderOpen, color: 'from-[#26262e] to-[#131318]', textColor: 'text-paper/85', defaultW: 560, defaultH: 410, group: 'sys' },
  { id: 'system', label: 'System', icon: Cpu, color: 'from-[#26262e] to-[#131318]', textColor: 'text-paper/85', defaultW: 520, defaultH: 420, group: 'sys' },
  { id: 'settings', label: 'Settings', icon: Settings, color: 'from-[#26262e] to-[#131318]', textColor: 'text-paper/85', defaultW: 500, defaultH: 380, group: 'sys' },
]

const MENUS = ['File', 'Edit', 'View', 'Go', 'Window', 'Help']

/* ─── Window chrome — drag from title bar only ─── */
function WindowFrame({ app, win, onFocus, onClose, onMin, onMax, isMax, constraintsRef, children }) {
  const A = APP_DEFS.find((d) => d.id === app)
  const controls = useDragControls()
  return (
    <motion.div
      layout
      drag={!win.maximized}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragElastic={0.04}
      dragConstraints={constraintsRef}
      layoutId={`win-${app}`}
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 24 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="absolute flex flex-col overflow-hidden rounded-xl border border-white/[0.14] shadow-2xl shadow-black/70"
      style={{ left: win.maximized ? 0 : win.x, top: win.maximized ? 0 : win.y, width: win.maximized ? '100%' : win.w, height: win.maximized ? '100%' : win.h, zIndex: win.z, background: 'rgba(15,15,18,0.96)', backdropFilter: 'blur(24px)' }}
      onMouseDown={onFocus}
    >
      <div
        onPointerDown={(e) => { if (!win.maximized) controls.start(e) }}
        className={`flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.08] bg-white/[0.04] px-4 select-none ${win.maximized ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <div className="flex items-center gap-1.5">
          <button onClick={onClose} className="group flex h-3 w-3 items-center justify-center rounded-full bg-white/30 hover:bg-white/55"><X size={8} className="text-black/60 opacity-0 group-hover:opacity-100" /></button>
          <button onClick={onMin} className="group flex h-3 w-3 items-center justify-center rounded-full bg-white/30 hover:bg-white/55"><Minus size={8} className="text-black/60 opacity-0 group-hover:opacity-100" /></button>
          <button onClick={onMax} className="group flex h-3 w-3 items-center justify-center rounded-full bg-white/30 hover:bg-white/55"><Square size={7} className="text-black/60 opacity-0 group-hover:opacity-100" /></button>
        </div>
        <div className="pointer-events-none flex flex-1 items-center justify-center gap-1.5 font-mono text-[11px] text-white/55">
          <A.icon size={12} className={A.textColor} />{A.label}
        </div>
        <div className="flex w-[42px] justify-end">
          {!win.maximized && <button onClick={onMax} className="text-white/30 transition-colors hover:text-white/80" aria-label="Maximize"><Maximize2 size={12} /></button>}
          {win.maximized && <button onClick={onMax} className="text-white/30 transition-colors hover:text-white/80" aria-label="Restore"><Square size={10} /></button>}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-[#0f0f12]">{children}</div>
    </motion.div>
  )
}

/* ─── Terminal ─── */
function TerminalApp() {
  const [lines, setLines] = useState([
    '$ arcdev start',
    '[ok] container orian-dev-4f2a resumed',
    '[ok] tools: python 3.12 · node 22 · rust 1.82 · openjdk 21 · go 1.23 · blender 4.2',
    '$ _',
  ])
  const [input, setInput] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [lines])

  const run = useCallback((cmd) => {
    const c = cmd.trim().toLowerCase()
    let output = []
    if (c === 'ls') output = ['Desktop/  Documents/  workspace/  .cargo/  .config/']
    else if (c === 'pwd') output = ['/home/user']
    else if (c === 'whoami') output = ['user']
    else if (c === 'date') output = [new Date().toLocaleString()]
    else if (c.startsWith('echo ')) output = [cmd.slice(5)]
    else if (c === 'clear') { setLines(['$ _']); setInput(''); return }
    else if (c === 'uname -a') output = ['Linux orian-dev 6.5.0 #1 SMP x86_64 GNU/Linux']
    else if (c === 'neofetch') output = ['  OS: Orian Linux (Arch-based)', '  Shell: arsh', '  Memory: 16384 MB / 32768 MB', '  Disk: 12G / 200G (6%)']
    else if (c === 'cargo --version') output = ['cargo 1.82.0']
    else if (c === 'python --version' || c === 'python3 --version') output = ['Python 3.12.1']
    else if (c === 'java --version') output = ['openjdk 21.0.4 2024-07-16']
    else if (c === 'go version') output = ['go version go1.23.2 linux/amd64']
    else if (c === 'gcc --version') output = ['gcc (GCC) 14.2.0']
    else if (c === 'rustc --version') output = ['rustc 1.82.0']
    else if (c === 'node --version') output = ['v22.9.0']
    else if (c === 'tools' || c === 'orian tools') output = ['17 toolchains verified — open the Toolchains app for details']
    else if (c === 'help') output = ['Commands: ls, pwd, whoami, date, echo, clear, uname -a, neofetch, tools, cargo --version, python --version, java --version, go version, gcc --version, rustc --version, node --version, help']
    else if (c === '') output = []
    else output = [`arsh: command not found: ${c.split(' ')[0]}`]
    setLines((prev) => [...prev.slice(0, -1), `$ ${cmd}`, ...output, '$ _'])
    setInput('')
  }, [])

  const handleKey = (e) => { if (e.key === 'Enter') run(input) }

  return (
    <div className="h-full w-full overflow-auto bg-[#0a0a0f] p-4 font-mono text-[13px] leading-relaxed text-white/80 cursor-text" onClick={() => inputRef.current?.focus()}>
      {lines.map((l, i) => (
        <div key={i} className={l.startsWith('$') ? 'text-paper' : l.startsWith('[') ? 'text-paper/75' : 'text-white/60'}>
          {i === lines.length - 1 ? (
            <span className="flex items-center">
              <span className="text-ember">$ </span>
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
                className="flex-1 bg-transparent outline-none caret-ember" autoFocus spellCheck={false} />
            </span>
          ) : l}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  )
}

/* ─── VS Code mock ─── */
function VSCodeApp() {
  const fileTree = ['src/', '  main.rs', '  lib.rs', '  config.toml', 'Cargo.toml', 'README.md']
  const code = `use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("Hello from Orian Studio!");
    println!("Args: {:?}", &args[1..]);
}

#[cfg(test)]
mod tests {
    #[test]
    fn it_works() {
        assert_eq!(2 + 2, 4);
    }
}`
  return (
    <div className="flex h-full">
      <div className="w-48 shrink-0 border-r border-white/[0.08] bg-[#16161a] p-3">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-white/30">Explorer</p>
        {fileTree.map((f) => (
          <div key={f} className="py-0.5 font-mono text-xs whitespace-pre text-white/60 hover:bg-white/5 px-1 rounded cursor-pointer">{f}</div>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        <div className="border-b border-white/[0.06] bg-[#16161a] px-4 py-1.5">
          <span className="font-mono text-[11px] text-paper/75">main.rs</span>
        </div>
        <pre className="p-4 font-mono text-[12px] leading-relaxed text-white/70 whitespace-pre-wrap">{code}</pre>
      </div>
    </div>
  )
}

/* ─── Android Studio mock ─── */
function AndroidStudioApp() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 2)), 60)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#141414] p-8 text-center">
      <MonitorPlay size={48} className="text-white/60" />
      <h3 className="mt-4 font-display text-lg font-semibold text-white">Android Studio</h3>
      <p className="mt-2 text-xs text-white/50">Streaming via noVNC — simulated build</p>
      <div className="mt-6 w-64 overflow-hidden rounded-full bg-white/10">
        <div className="h-1.5 rounded-full bg-ember transition-all duration-100" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 font-mono text-[11px] text-white/40">{progress}% — Gradle build running</p>
      <div className="mt-6 rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-[11px] text-white/60 text-left leading-relaxed w-full max-w-sm">
        <p>Installing: SDK Platform 34</p>
        <p>Build: app-debug.apk</p>
        <p>Emulator: Pixel 7 API 34</p>
      </div>
    </div>
  )
}

/* ─── Blender mock ─── */
function BlenderApp() {
  return (
    <div className="relative flex h-full flex-col bg-[#1a1a1e]">
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <svg viewBox="0 0 200 200" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48" style={{ filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.12))' }}>
          <polygon points="100,40 160,80 160,140 100,180 40,140 40,80" fill="none" stroke="#D8D8DC" strokeWidth="1.5" opacity="0.6" />
          <polygon points="100,40 160,80 100,100 40,80" fill="rgba(255,255,255,0.05)" stroke="#D8D8DC" strokeWidth="1" opacity="0.8" />
          <line x1="100" y1="100" x2="100" y2="180" stroke="#D8D8DC" strokeWidth="1" opacity="0.5" />
          <line x1="100" y1="100" x2="160" y2="140" stroke="#D8D8DC" strokeWidth="1" opacity="0.5" />
          <line x1="100" y1="100" x2="40" y2="140" stroke="#D8D8DC" strokeWidth="1" opacity="0.5" />
          <circle cx="100" cy="40" r="3" fill="#ECECEF" opacity="0.9" />
          <circle cx="160" cy="80" r="3" fill="#ECECEF" opacity="0.9" />
          <circle cx="160" cy="140" r="3" fill="#ECECEF" opacity="0.9" />
          <circle cx="100" cy="180" r="3" fill="#ECECEF" opacity="0.9" />
          <circle cx="40" cy="140" r="3" fill="#ECECEF" opacity="0.9" />
          <circle cx="40" cy="80" r="3" fill="#ECECEF" opacity="0.9" />
        </svg>
        <div className="absolute bottom-3 left-3 rounded bg-black/50 px-2 py-1 font-mono text-[10px] text-white/50">Solid · 12 verts · 1 object</div>
      </div>
      <div className="flex h-28 border-t border-white/10">
        <div className="w-44 border-r border-white/10 p-3">
          <p className="font-mono text-[10px] text-white/40">OUTLINER</p>
          <p className="mt-2 font-mono text-xs text-white/70">Scene Collection</p>
          <p className="ml-4 font-mono text-xs text-white/70">Cube</p>
          <p className="ml-4 font-mono text-xs text-white/50">Camera</p>
          <p className="ml-4 font-mono text-xs text-white/50">Light</p>
        </div>
        <div className="flex-1 p-3">
          <p className="font-mono text-[10px] text-white/40">PROPERTIES</p>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div><span className="text-white/40">X:</span> <span className="text-white/70">0.00</span></div>
            <div><span className="text-white/40">Y:</span> <span className="text-white/70">0.00</span></div>
            <div><span className="text-white/40">Z:</span> <span className="text-white/70">0.00</span></div>
            <div><span className="text-white/40">Scale:</span> <span className="text-white/70">1.00</span></div>
            <div><span className="text-white/40">Rot:</span> <span className="text-white/70">0°</span></div>
            <div><span className="text-white/40">Verts:</span> <span className="text-white/70">8</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Toolchains — installed software panel (like a real OS, languages are runtimes not apps) ─── */
const RUNTIMES = [
  { id: 'python', name: 'Python', kind: 'Interpreter', version: '3.12.1', size: '184 MB', desc: 'Interpreted, high-level, general-purpose language. Great for scripting, web, data science, ML.', features: ['pip 24', 'venv', 'pytest', 'numpy', 'pandas', 'flask'], code: 'import sys\nprint(f"Hello from Python {sys.version}")' },
  { id: 'rust', name: 'Rust', kind: 'Compiler', version: '1.82.0', size: '412 MB', desc: 'Systems language focused on safety, speed, and concurrency. Memory-safe without a GC.', features: ['cargo 1.82', 'clippy', 'rustfmt', 'rust-analyzer', 'wasm-pack'], code: 'fn main() {\n    println!("Hello from Rust!");\n}' },
  { id: 'node', name: 'Node.js', kind: 'Runtime', version: '22.9.0', size: '96 MB', desc: 'JavaScript runtime built on V8. Servers, tooling, and everything npm.', features: ['npm 10.8', 'npx', 'corepack', 'pnpm'], code: 'console.log(`hello from node ${process.version}`)' },
  { id: 'java', name: 'OpenJDK', kind: 'Runtime', version: '21.0.4', size: '318 MB', desc: 'Platform-independent, object-oriented runtime. Write once, run anywhere.', features: ['javac', 'maven', 'gradle', 'junit', 'spring-boot'], code: 'public class Main {\n    public static void main(String[] a) {\n        System.out.println("Hello from Java!");\n    }\n}' },
  { id: 'go', name: 'Go', kind: 'Compiler', version: '1.23.2', size: '276 MB', desc: 'Simple, fast, compiled language by Google. Built for concurrency and cloud services.', features: ['goroutines', 'go mod', 'testing', 'net/http'], code: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello from Go!")\n}' },
  { id: 'cpp', name: 'C / C++', kind: 'Toolchain', version: 'GCC 14.2 · Clang 18', size: '640 MB', desc: 'Low-level systems languages. Maximum performance and control.', features: ['g++', 'clang++', 'gdb', 'lldb', 'valgrind', 'cmake'], code: '#include <stdio.h>\n\nint main() {\n    printf("Hello from C!\\n");\n    return 0;\n}' },
  { id: 'docker', name: 'Docker / Podman', kind: 'Runtime', version: '27.3 / 5.2', size: '128 MB', desc: 'Container engine powering your isolated per-user environment.', features: ['compose', 'buildkit', 'rootless'], code: 'docker compose up -d' },
  { id: 'android', name: 'Android SDK + NDK', kind: 'SDK', version: 'r35 / 27.0', size: '4.2 GB', desc: 'Full Android toolchain for building, debugging and emulating.', features: ['adb', 'gradle', 'emulator', 'platform-tools'], code: './gradlew assembleDebug' },
  { id: 'blender', name: 'Blender', kind: 'GUI app', version: '4.2 LTS', size: '1.1 GB', desc: '3D creation suite, streamed to your browser over noVNC.', features: ['cycles', 'eevee', 'geometry nodes'], code: 'blender -b scene.blend -a' },
  { id: 'terraform', name: 'Terraform', kind: 'CLI', version: '1.9.8', size: '72 MB', desc: 'Infrastructure as code for provisioning cloud resources.', features: ['hcl', 'plan', 'apply', 'state'], code: 'terraform apply -auto-approve' },
  { id: 'git', name: 'Git + GitHub CLI', kind: 'CLI', version: '2.46 / 2.62', size: '48 MB', desc: 'Version control and GitHub workflow from the shell.', features: ['gh', 'rebase', 'worktree'], code: 'gh pr create --fill' },
]
const RUNTIME_KINDS = ['All', 'Interpreter', 'Runtime', 'Compiler', 'Toolchain', 'CLI', 'SDK', 'GUI app']

function ToolchainsApp() {
  const [q, setQ] = useState('')
  const [kind, setKind] = useState('All')
  const [open, setOpen] = useState('python')
  const list = RUNTIMES.filter((r) =>
    (kind === 'All' || r.kind === kind) &&
    (r.name.toLowerCase().includes(q.toLowerCase()) || r.version.toLowerCase().includes(q.toLowerCase()))
  )
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/[0.08] bg-[#16161a] px-4 py-3">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search installed software…"
            className="w-full rounded-lg border border-white/10 bg-white/5 py-1.5 pl-8 pr-3 font-mono text-xs text-white/80 outline-none placeholder:text-white/30 focus:border-ember/60" />
        </div>
        <span className="hidden font-mono text-[10px] text-white/35 sm:inline">{list.length} items</span>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] px-4 py-2.5">
        {RUNTIME_KINDS.map((k) => (
          <button key={k} onClick={() => setKind(k)}
            className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${kind === k ? 'border-ember bg-ember/15 text-ember' : 'border-white/10 text-white/45 hover:border-white/30 hover:text-white/80'}`}>
            {k}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {list.map((r) => (
          <div key={r.id} className="border-b border-white/[0.05]">
            <button onClick={() => setOpen(open === r.id ? null : r.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 font-mono text-[10px] font-bold text-white/85">{r.name.slice(0, 2)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-paper/90">{r.name}</span>
                <span className="block font-mono text-[10px] text-white/35">{r.kind}</span>
              </span>
              <span className="hidden shrink-0 font-mono text-[11px] text-white/50 sm:block">{r.version}</span>
              <span className="hidden shrink-0 font-mono text-[11px] text-white/30 md:block">{r.size}</span>
              <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-white/75"><span className="h-1.5 w-1.5 rounded-full bg-white/75" />verified</span>
              <ChevronRight size={14} className={`shrink-0 text-white/30 transition-transform ${open === r.id ? 'rotate-90' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === r.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden bg-black/30">
                  <div className="px-4 py-4">
                    <p className="text-[13px] leading-relaxed text-paper/60">{r.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {r.features.map((f) => (<span key={f} className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white/50">{f}</span>))}
                    </div>
                    <pre className="mt-3 overflow-auto rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-[11px] leading-relaxed text-white/80">{r.code}</pre>
                    <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[10px] text-white/35">
                      <span>path: /usr/bin/{r.id}</span>
                      <span>manifest: verified on boot</span>
                      <span className="text-white">$ orian tools info {r.id}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {list.length === 0 && <p className="px-4 py-10 text-center font-mono text-xs text-white/30">No packages match “{q}”.</p>}
      </div>
    </div>
  )
}

/* ─── System info ─── */
function SystemApp() {
  return (
    <div className="h-full overflow-auto p-5">
      <div className="mb-3 flex items-center gap-2"><Cpu size={16} className="text-paper/60" /><span className="font-mono text-[10px] uppercase tracking-widest text-paper/40">System Information</span></div>
      <div className="space-y-3">
        {[
          ['Hostname', 'orian-dev-4f2a'], ['OS', 'Orian Linux 6.5.0 (Arch-based)'], ['CPU', '4 vCPU (reserved)'], ['RAM', '32768 MB'], ['Disk', '200 GB persistent storage'], ['GPU', 'Shared (rendering via server)'], ['Shell', 'arsh (Orian Shell)'], ['Network', 'WebSocket bridge → noVNC'], ['Container', 'Docker · isolated per user'], ['Uptime', '…still running when you left'],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2.5 border border-white/10">
            <span className="font-mono text-xs text-paper/50">{k}</span>
            <span className="font-mono text-xs text-paper/80">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Settings ─── */
function SettingsApp({ wallpapers, wallpaperIdx, setWallpaperIdx }) {
  return (
    <div className="h-full overflow-auto p-5">
      <div className="mb-3 flex items-center gap-2"><Settings size={16} className="text-paper/60" /><span className="font-mono text-[10px] uppercase tracking-widest text-paper/40">Settings</span></div>
      <div className="space-y-4">
        <div>
          <p className="mb-2 font-mono text-xs text-paper/50">WALLPAPER</p>
          <div className="flex gap-2">
            {wallpapers.map((bg, i) => (
              <button key={i} onClick={() => setWallpaperIdx(i)}
                className={`h-14 w-20 rounded-lg border-2 transition-all ${wallpaperIdx === i ? 'border-ember scale-105' : 'border-white/20'}`}
                style={{ background: bg }} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 font-mono text-xs text-paper/50">TERM COLORS</p>
          <div className="flex gap-2">
            {['#F5F5F2', '#B4B4B8', '#6E6E74', '#2C2C31'].map((c) => (
              <span key={c} className="h-6 w-6 rounded-full border border-white/20" style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Files ─── */
function FilesApp() {
  const dirs = ['Desktop/', 'Documents/', 'workspace/', 'Downloads/', '.cargo/', '.config/']
  const files = ['README.md', 'Cargo.toml', '.gitignore']
  return (
    <div className="h-full overflow-auto p-4">
      <div className="mb-3 flex items-center gap-2"><FolderOpen size={16} className="text-paper/60" /><span className="font-mono text-[10px] uppercase tracking-widest text-paper/40">Files</span></div>
      <p className="mb-2 font-mono text-[10px] text-paper/30">/home/user</p>
      <div className="space-y-0.5">
        {dirs.map((d) => (
          <div key={d} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5 cursor-pointer">
            <FolderOpen size={14} className="text-ember" />
            <span className="font-mono text-xs text-paper/70">{d}</span>
          </div>
        ))}
        {files.map((f) => (
          <div key={f} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5 cursor-pointer">
            <FileText size={14} className="text-paper/40" />
            <span className="font-mono text-xs text-paper/70">{f}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── App content router ─── */
function AppContent({ app, wallpapers, wallpaperIdx, setWallpaperIdx }) {
  switch (app) {
    case 'terminal': return <TerminalApp />
    case 'vscode': return <VSCodeApp />
    case 'android-studio': return <AndroidStudioApp />
    case 'blender': return <BlenderApp />
    case 'toolchains': return <ToolchainsApp />
    case 'system': return <SystemApp />
    case 'settings': return <SettingsApp wallpapers={wallpapers} wallpaperIdx={wallpaperIdx} setWallpaperIdx={setWallpaperIdx} />
    case 'files': return <FilesApp />
    default: return <div className="flex h-full items-center justify-center text-paper/30">Coming soon</div>
  }
}

/* ─── Context menu ─── */
function ContextMenu({ x, y, onClose, onOpenApp, onPower, onLogout }) {
  const items = [
    { label: 'New Terminal', action: () => onOpenApp('terminal') },
    { label: 'VS Code', action: () => onOpenApp('vscode') },
    { label: 'Toolchains', action: () => onOpenApp('toolchains') },
    { divider: true },
    { label: 'Sleep', action: () => onPower('sleep') },
    { label: 'Restart', action: () => onPower('restart') },
    { label: 'Shut down', action: () => onPower('shutdown'), danger: true },
    { divider: true },
    { label: 'Log out', action: onLogout, danger: true },
  ]
  const clampedY = Math.min(y, window.innerHeight - 330)
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
      className="fixed z-[1300] min-w-[170px] rounded-xl border border-white/15 bg-[#1a1a1f]/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
      style={{ left: Math.min(x, window.innerWidth - 190), top: clampedY }} onClick={(e) => e.stopPropagation()}>
      {items.map((item, i) => item.divider
        ? <div key={i} className="my-1 border-t border-white/10" />
        : <button key={i} onClick={() => { item.action(); onClose() }}
            className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${item.danger ? 'font-bold text-white hover:bg-white/15' : 'text-white/70 hover:bg-white/10'}`}>{item.label}</button>
      )}
    </motion.div>
  )
}

/* ─── Menu bar ─── */
function MenuBar({ focusedApp, onLauncher, onPower, onOpenApp }) {
  const [now, setNow] = useState(new Date())
  const [powerOpen, setPowerOpen] = useState(false)
  const [isFs, setIsFs] = useState(() => typeof document !== 'undefined' && !!document.fullscreenElement)
  const [cpu, setCpu] = useState([40, 65, 30, 55])
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const id = setInterval(() => setCpu(Array.from({ length: 4 }, () => 15 + Math.random() * 80)), 1600)
    const onChange = () => setIsFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => { clearInterval(id); document.removeEventListener('fullscreenchange', onChange) }
  }, [])

  const toggleFullscreen = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
      else document.documentElement.requestFullscreen?.().catch(() => {})
    } catch { /* ignore */ }
  }

  const focused = APP_DEFS.find((a) => a.id === focusedApp)
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const date = now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })

  const powerItems = [
    { id: 'sleep', label: 'Sleep', icon: Moon },
    { id: 'restart', label: 'Restart', icon: RotateCcw },
    { id: 'shutdown', label: 'Shut down', icon: Power },
    { id: 'logout', label: 'Log out', icon: LogOut, divider: true },
  ]

  return (
    <div className="absolute inset-x-0 top-0 z-[1100] flex h-8 select-none items-center gap-1 border-b border-white/10 bg-black/45 px-2 backdrop-blur-xl" style={{ height: MENUBAR_H }} onClick={(e) => e.stopPropagation()}>
      <button onClick={onLauncher} title="Launcher" className="flex h-6 items-center gap-1.5 rounded-md px-2 transition-colors hover:bg-white/10">
        <span className="h-2 w-2 rotate-45 bg-ember" />
        <span className="font-display text-[11px] font-bold tracking-[0.22em] text-paper">ORIAN</span>
      </button>
      <span className="ml-1 hidden font-semibold text-[12px] text-paper/90 sm:inline">{focused ? focused.label : 'ArcOS'}</span>
      <div className="ml-1 hidden items-center md:flex">
        {MENUS.map((m) => (
          <button key={m} className="rounded px-2 py-1 text-[12px] text-paper/55 transition-colors hover:bg-white/10 hover:text-paper">{m}</button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden items-end gap-[3px] sm:flex" title="CPU">
          {cpu.map((h, i) => (<span key={i} className="w-[3px] rounded-sm bg-ember/70 transition-all duration-700" style={{ height: `${(h / 100) * 14 + 3}px` }} />))}
        </span>
        <span className="hidden font-mono text-[10px] text-paper/45 sm:inline">4 vCPU</span>
        <Volume2 size={13} className="hidden text-paper/55 sm:block" />
        <Wifi size={13} className="text-paper/55" />
        <span className="font-mono text-[11px] tabular-nums text-paper/85">{date} {time}</span>

        <button onClick={toggleFullscreen} aria-label={isFs ? 'Exit fullscreen' : 'Enter fullscreen'}
          className={`flex h-6 w-6 items-center justify-center rounded-md transition-colors ${isFs ? 'bg-white/15 text-paper' : 'text-paper/70 hover:bg-white/10'}`}>
          {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>

        <div className="relative">
          <button onClick={() => setPowerOpen((v) => !v)} aria-label="Power"
            className={`flex h-6 w-6 items-center justify-center rounded-md transition-colors ${powerOpen ? 'bg-ember text-ink' : 'text-paper/70 hover:bg-white/10'}`}>
            <Power size={13} />
          </button>
          <AnimatePresence>
            {powerOpen && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.16 }}
                className="absolute right-0 top-8 w-44 rounded-xl border border-white/15 bg-[#1a1a1f]/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
                {powerItems.map((p) => (
                  <div key={p.id}>
                    {p.divider && <div className="my-1 border-t border-white/10" />}
                    <button onClick={() => { setPowerOpen(false); onPower(p.id) }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-white/75 transition-colors hover:bg-white/10">
                      <p.icon size={13} className="text-white/50" />{p.label}
                    </button>
                  </div>
                ))}
                <div className="my-1 border-t border-white/10" />
                <button onClick={() => { setPowerOpen(false); onOpenApp('system') }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-white/75 transition-colors hover:bg-white/10">
                  <Cpu size={13} className="text-white/50" />About this machine
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* ─── Launcher (start menu / launchpad) ─── */
function Launcher({ onClose, onOpenApp }) {
  const [q, setQ] = useState('')
  const list = APP_DEFS.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()))
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      className="absolute inset-0 z-[1200] flex items-start justify-center bg-black/50 pt-20 backdrop-blur-md">
      <motion.div initial={{ opacity: 0, y: -18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -18, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 340, damping: 30 }} onClick={(e) => e.stopPropagation()}
        className="w-[min(92vw,560px)] overflow-hidden rounded-2xl border border-white/15 bg-[#151519]/95 shadow-2xl shadow-black/70">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search size={15} className="text-white/40" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps…"
            className="flex-1 bg-transparent font-mono text-sm text-paper/90 outline-none placeholder:text-white/30" />
          <span className="font-mono text-[10px] text-white/30">ESC</span>
        </div>
        <div className="grid grid-cols-4 gap-2 p-4">
          {list.map((a) => (
            <button key={a.id} onClick={() => { onOpenApp(a.id); onClose() }}
              className="group flex flex-col items-center gap-2 rounded-xl p-3 transition-colors hover:bg-white/10">
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform group-hover:scale-110 ${a.color}`}><a.icon size={22} className={a.textColor} /></span>
              <span className="text-center font-mono text-[10px] leading-tight text-paper/65 group-hover:text-paper">{a.label}</span>
            </button>
          ))}
          {list.length === 0 && <p className="col-span-4 py-8 text-center font-mono text-xs text-white/30">No apps found.</p>}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── Main ArcOS ─── */
export default function ArcOS({ user, onLogout, wallpapers, wallpaperIdx, setWallpaperIdx, onPower }) {
  const [windows, setWindows] = useState({})
  const [focusedId, setFocusedId] = useState(null)
  const [minimized, setMinimized] = useState({})
  const [context, setContext] = useState(null)
  const [launcher, setLauncher] = useState(false)
  const nextZ = useRef(10)
  const deskRef = useRef(null)

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { setLauncher(false); setContext(null) } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const openApp = useCallback((id) => {
    if (minimized[id]) {
      setMinimized((m) => { const n = { ...m }; delete n[id]; return n })
      setFocusedId(id)
      return
    }
    if (windows[id]) {
      setFocusedId(id)
      setWindows((w) => ({ ...w, [id]: { ...w[id], z: ++nextZ.current } }))
      return
    }
    const A = APP_DEFS.find((d) => d.id === id)
    const pad = 28
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800
    const w = Math.min(A.defaultW, vw - pad * 2)
    const h = Math.min(A.defaultH, vh - MENUBAR_H - 110)
    const x = Math.max(pad, (vw - w) / 2 + (Math.random() * 44 - 22))
    const y = Math.max(pad, ((vh - MENUBAR_H - h) / 2) + (Math.random() * 40 - 20))
    setWindows((prev) => ({ ...prev, [id]: { x, y, w, h, z: ++nextZ.current } }))
    setFocusedId(id)
  }, [windows, minimized])

  const closeApp = useCallback((id) => {
    setWindows((prev) => { const n = { ...prev }; delete n[id]; return n })
    setMinimized((m) => { const n = { ...m }; delete n[id]; return n })
    if (focusedId === id) setFocusedId(null)
  }, [focusedId])

  const minApp = useCallback((id) => {
    setMinimized((m) => ({ ...m, [id]: true }))
    if (focusedId === id) setFocusedId(null)
  }, [focusedId])

  const maxApp = useCallback((id) => {
    setWindows((w) => ({ ...w, [id]: { ...w[id], maximized: !w[id].maximized } }))
  }, [])

  const focusApp = useCallback((id) => {
    setFocusedId(id)
    setWindows((w) => ({ ...w, [id]: { ...w[id], z: ++nextZ.current } }))
  }, [])

  const handleContext = (e) => {
    e.preventDefault()
    if (launcher) return
    setContext({ x: e.clientX, y: e.clientY })
  }

  const desktopIcons = useMemo(() => APP_DEFS.filter((a) => ['terminal', 'files', 'toolchains', 'settings'].includes(a.id)), [])
  const devApps = APP_DEFS.filter((a) => a.group === 'dev')
  const sysApps = APP_DEFS.filter((a) => a.group === 'sys')

  return (
    <div ref={deskRef} className="relative h-full w-full overflow-hidden" onContextMenu={handleContext} onClick={() => { setContext(null) }}>
      {/* wallpaper texture */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 50% at 65% 20%, rgba(255,106,42,0.10), transparent 60%)' }} />

      {/* Menu bar */}
      <MenuBar focusedApp={focusedId} onLauncher={() => setLauncher((v) => !v)} onPower={onPower} onOpenApp={openApp} />

      {/* Desktop icons */}
      <div className="absolute left-4 top-12 flex flex-col gap-1">
        {desktopIcons.map((A) => (
          <button key={A.id} onDoubleClick={() => openApp(A.id)} className="flex w-20 flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-white/10 focus:bg-white/15">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${A.color}`}><A.icon size={20} className={A.textColor} /></span>
            <span className="text-center font-mono text-[10px] leading-tight text-white/75 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">{A.label}</span>
          </button>
        ))}
      </div>

      {/* Windows */}
      <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: MENUBAR_H }}>
        <AnimatePresence>
          {Object.entries(windows).map(([id, win]) => (
            !minimized[id] && (
              <WindowFrame key={id} app={id} win={{ ...win, z: focusedId === id ? 999 : win.z }} constraintsRef={deskRef}
                onFocus={() => focusApp(id)} onClose={() => closeApp(id)} onMin={() => minApp(id)}
                onMax={() => maxApp(id)} isMax={win.maximized}>
                <AppContent app={id} wallpapers={wallpapers} wallpaperIdx={wallpaperIdx} setWallpaperIdx={setWallpaperIdx} />
              </WindowFrame>
            )
          ))}
        </AnimatePresence>
      </div>

      {/* Dock */}
      <motion.div initial={{ y: 90 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.15 }}
        className="absolute bottom-3 left-1/2 z-[1050] flex -translate-x-1/2 items-end gap-1 rounded-2xl border border-white/15 bg-[#141418]/85 px-3 py-2 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <button onClick={() => setLauncher(true)} title="Launcher"
          className="group relative mr-1 flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 hover:-translate-y-1.5 hover:bg-white/10">
          <LayoutGrid size={19} className="text-paper/75" />
          <DockLabel>Launcher</DockLabel>
        </button>
        <span className="mx-1 mb-1 h-9 w-px bg-white/15" />
        {[...devApps, ...sysApps].map((A) => {
          const isOpen = !!windows[A.id]
          const isMin = minimized[A.id]
          const isFocused = focusedId === A.id && !isMin
          return (
            <button key={A.id} onClick={() => openApp(A.id)} title={A.label}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 hover:-translate-y-1.5 ${isFocused ? 'bg-white/15' : ''}`}>
              <A.icon size={20} className={A.textColor} />
              {isOpen && <span className={`absolute -bottom-1 h-1 w-1 rounded-full ${isMin ? 'bg-white/35' : 'bg-ember'}`} />}
              <DockLabel>{A.label}</DockLabel>
            </button>
          )
        })}
      </motion.div>

      {/* Launcher */}
      <AnimatePresence>{launcher && <Launcher onClose={() => setLauncher(false)} onOpenApp={openApp} />}</AnimatePresence>

      {/* Context menu */}
      <AnimatePresence>{context && <ContextMenu x={context.x} y={context.y} onClose={() => setContext(null)} onOpenApp={openApp} onPower={onPower} onLogout={onLogout} />}</AnimatePresence>
    </div>
  )
}

function DockLabel({ children }) {
  return (
    <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-black/85 px-2 py-1 font-mono text-[10px] text-paper/80 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
      {children}
    </span>
  )
}
