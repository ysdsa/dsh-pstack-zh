/**
 * 从 lib/catalog.zh.json 生成浏览器端 client.js。
 * 页面在浏览器中运行，不能读取包内 JSON 文件，因此把同一份目录内嵌进生成的模块；
 * 文件里的 SHA-256 标记让测试能确认生成结果没有落后于中文目录。
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const catalogText = readFileSync(join(root, 'lib', 'catalog.zh.json'), 'utf8')
const catalog = JSON.parse(catalogText)
const digest = createHash('sha256').update(JSON.stringify(catalog)).digest('hex')
const template = readFileSync(join(root, 'scripts', 'client.template.js'), 'utf8')
if (!template.includes('/*__CATALOG__*/null')) throw new Error('client.template.js: missing catalog placeholder')
if (!template.includes('__CATALOG_SHA256__')) throw new Error('client.template.js: missing digest placeholder')
const output = template
  .replace('/*__CATALOG__*/null', () => JSON.stringify(catalog))
  .replace('__CATALOG_SHA256__', () => digest)
writeFileSync(join(root, 'client.js'), output, 'utf8')
console.log(`client.js generated: ${catalog.skills.length} skills, SHA-256 ${digest}`)
