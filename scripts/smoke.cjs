const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 4178
const DIST = path.join(__dirname, '..', 'dist')

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0]
  let filePath = path.join(DIST, url === '/' ? 'index.html' : url)
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html')
  }
  const ext = path.extname(filePath)
  const mime = MIME[ext] || 'application/octet-stream'
  const content = fs.readFileSync(filePath)
  res.writeHead(200, { 'Content-Type': mime })
  res.end(content)
})

server.listen(PORT, () => {
  const routes = ['/', '/login', '/signup', '/studio']
  const checks = routes.map((route) => new Promise((resolve) => {
    http.get(`http://127.0.0.1:${PORT}${route}`, (res) => {
      const ok = res.statusCode === 200
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString()
        const size = body.length
        resolve({ route, ok, size })
      })
    }).on('error', (e) => resolve({ route, ok: false, size: 0, error: e.message }))
  }))

  Promise.all(checks).then((results) => {
    let allPass = true
    console.log('\n  Orian Studio — Smoke Test')
    console.log('  ─────────────────────────')
    results.forEach(({ route, ok, size, error }) => {
      const mark = ok ? '✓' : '✗'
      const detail = error || `${size.toLocaleString()} bytes`
      console.log(`  ${mark}  ${route.padEnd(12)} ${detail}`)
      if (!ok) allPass = false
    })
    console.log('  ─────────────────────────')
    console.log(`  ${allPass ? '✓ All routes pass' : '✗ Some routes failed'}`)
    console.log('')
    server.close()
    process.exit(allPass ? 0 : 1)
  })
})
