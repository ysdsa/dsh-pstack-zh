/**
 * 对交付 bundle 做静态自检：安装脚本、依赖、网络/执行原语、包清单和文件类型。
 * 这不是外部安全审计的替代品，而是防止后续改动悄悄引入显式外传或执行路径。
 */
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const failures = []

const forbiddenScripts = ['preinstall', 'install', 'postinstall', 'prepare', 'prepack', 'postpack']
for (const key of forbiddenScripts) {
  if (manifest.scripts?.[key] !== undefined) failures.push(`package.json 含安装/打包生命周期脚本：${key}`)
}
if (manifest.dependencies && Object.keys(manifest.dependencies).length > 0) failures.push('运行时不应有第三方 dependencies')
if (!manifest.engines?.dsh) failures.push('package.json 缺少 engines.dsh')
if (!manifest.dsh?.bundle?.patch) failures.push('package.json 缺少 dsh.bundle.patch')
if (manifest.dsh?.client?.platform !== 'web' || manifest.exports?.['./client'] !== './client.js') {
  failures.push('package.json 缺少 Web Client 声明或 ./client 导出')
}
if (!manifest.files?.includes('client.js')) failures.push('package.json files 缺少 client.js')

for (const required of ['index.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE', 'NOTICE.md', 'locale/en.json', 'locale/zh.json', 'lib/catalog.zh.json', 'lib/chinese.js']) {
  if (!existsSync(join(root, required))) failures.push(`缺少文件：${required}`)
}
for (const localeName of ['en', 'zh']) {
  const meta = JSON.parse(readFileSync(join(root, 'locale', `${localeName}.json`), 'utf8')).meta
  if (typeof meta?.title !== 'string' || typeof meta?.description !== 'string') failures.push(`locale/${localeName}.json 缺少标题或描述`)
}

function walk(directory) {
  const found = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const path = join(directory, entry.name)
    if (entry.isSymbolicLink()) {
      failures.push(`包内不允许符号链接：${relative(root, path)}`)
      continue
    }
    if (entry.isDirectory()) found.push(...walk(path))
    else found.push(path)
  }
  return found
}
walk(root)

const runtimeFiles = [
  join(root, 'index.js'),
  join(root, 'client.js'),
  ...readdirSync(join(root, 'lib')).filter(name => name.endsWith('.js')).map(name => join(root, 'lib', name)),
]
const checks = [
  ['child_process', /from\s+['"]node:child_process['"]|require\(\s*['"](?:node:)?child_process['"]\s*\)/],
  ['网络模块', /from\s+['"]node:(?:https?|net|dgram|tls)['"]|require\(\s*['"](?:node:)?(?:https?|net|dgram|tls)['"]\s*\)/],
  ['fetch', /\bfetch\s*\(/],
  ['WebSocket', /\bWebSocket\b/],
  ['eval', /\beval\s*\(/],
  ['new Function', /\bnew\s+Function\b/],
  ['动态 import', /(?<![\w.])import\s*\(/],
  ['子进程执行', /(?<![.\w])(?:exec|execSync|spawn|spawnSync|execFile|execFileSync)\s*\(/],
  ['文件写入', /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|rmSync|unlinkSync|renameSync|createWriteStream)\s*\(/],
  ['硬编码 IP', /\b(?:\d{1,3}\.){3}\d{1,3}\b/],
]
for (const file of runtimeFiles) {
  const text = readFileSync(file, 'utf8')
  const code = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\r\n]*/g, '$1')
  for (const [label, pattern] of checks) {
    if (pattern.test(code)) failures.push(`运行时 ${relative(root, file)} 命中禁止模式：${label}`)
  }
  if (text.includes('process.env') && relative(root, file) !== join('lib', 'routes.js')) {
    failures.push(`运行时 ${relative(root, file)} 读取未审查的环境变量`)
  }
}

const skillFiles = walk(join(root, 'skills'))
const suspiciousBinary = skillFiles.filter(file => ['.exe', '.dll', '.so', '.dylib', '.bat', '.cmd', '.ps1'].includes(extname(file).toLowerCase()))
if (suspiciousBinary.length > 0) failures.push(`技能内存在未审查二进制/脚本类型：${suspiciousBinary.map(file => relative(root, file)).join(', ')}`)
if (existsSync(join(root, 'skills', 'statechart', 'scripts', 'test'))) failures.push('statechart 自动安装测试目录不应出现在交付包')
const bootstrap = join(root, 'skills', 'poteto-mode', 'scripts', 'bootstrap.ts')
if (existsSync(bootstrap) && /Bun\.spawnSync|bun install --frozen-lockfile[^\n]*spawn/i.test(readFileSync(bootstrap, 'utf8'))) {
  failures.push('watch-pr bootstrap 不应自动安装依赖')
}

if (failures.length > 0) {
  console.error(`FAIL\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log(`ok: 运行时文件 ${runtimeFiles.length} 个，包内文件 ${walk(root).length} 个；未发现安装脚本、第三方依赖或禁止运行时原语`)
