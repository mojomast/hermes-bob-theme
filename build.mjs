// Builds desktop/plugin.js from src/. Asset tokens:
//   ASSET(name)  -> data: URI of src/assets/name
//   /*css*/      -> contents of src/theme.css (which may itself contain ASSET tokens)
import fs from 'node:fs'
import path from 'node:path'
const here = path.dirname(new URL(import.meta.url).pathname)
const mime = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', mp3: 'audio/mpeg', svg: 'image/svg+xml' }
const data = name => {
  const p = path.join(here, 'src/assets', name)
  const ext = name.split('.').pop()
  return 'data:' + mime[ext] + ';base64,' + fs.readFileSync(p).toString('base64')
}
const fill = s => s.replace(/ASSET\(([\w.-]+)\)/g, (_, n) => data(n))
const css = fill(fs.readFileSync(path.join(here, 'src/theme.css'), 'utf8'))
let js = fs.readFileSync(path.join(here, 'src/plugin.js'), 'utf8')
js = js.replace('/*css*/', () => css)
js = fill(js)
if (/ASSET\(|\/\*css\*\//.test(js)) throw new Error('unreplaced token')
fs.mkdirSync(path.join(here, 'desktop'), { recursive: true })
fs.writeFileSync(path.join(here, 'desktop/plugin.js'), js)
console.log('wrote desktop/plugin.js', js.length, 'chars')
