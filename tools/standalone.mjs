import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'

const read = path => readFileSync(path, 'utf8')
const mime = {'.svg':'image/svg+xml', '.jpg':'image/jpeg', '.woff2':'font/woff2'}
function inline(path){
  const kind = mime[extname(path)]
  if(!kind) throw Error('Unsupported asset ' + path)
  return 'data:' + kind + ';base64,' + readFileSync(join('dist',path)).toString('base64')
}

const credits = [
  'Coastlines from Natural Earth public domain geographic data via world-atlas.\nhttps://www.naturalearthdata.com/about/terms-of-use/',
  'Technology logos from Simple Icons (https://simpleicons.org, CC0). Trademarks belong to their respective owners.',
  'LinkedIn and GitHub logos from Font Awesome Free, by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0. Paths embedded as inline SVG.',
  ...['@fortawesome/free-brands-svg-icons/LICENSE.txt','lucide/LICENSE','@fontsource-variable/geist/LICENSE','@fontsource/ibm-plex-mono/LICENSE'].map(p=>p+'\n\n'+read('node_modules/'+p))
].join('\n\n')
writeFileSync('dist/credits.txt',credits)

const page = read('dist/index.html')
  .replace(/\b(href|src)="(\.\/[^"]+\.(?:jpg|svg))"/g, (_,attr,src) => attr+'="'+inline(src)+'"')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (_,src) => {
    const css = read(join('dist',src)).replace(/url\(["']?([^)"']+\.woff2)["']?\)/g,(_,font)=>'url("'+inline(join(dirname(src),font))+'")')
    return '<style>'+css+'</style>'
  })
  .replace(/<script type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_,src) => {
    const js = read(join('dist',src)).replace(/<\/script/gi,'<\\/script')
    return '<script type="module">'+js+'</script>'
  })
if (/(?:href|src)="\.\/|url\(["']?\.\//.test(page)) throw Error('Standalone document has unresolved dependencies')
mkdirSync('offline',{recursive:true})
writeFileSync('offline/Murshid-S-Portfolio.html', page+'\n<!--\n'+credits.replaceAll('--','–')+'\n-->\n')
console.log('Offline edition ready in offline/Murshid-S-Portfolio.html')
