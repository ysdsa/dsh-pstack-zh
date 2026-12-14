/**
 * 公开仓库脱敏门禁。
 *
 * 只读取当前仓库文件系统；不联网，不读取任何凭据，不打印命中的完整令牌。
 * 这是人工复核的辅助：截图内容和二进制文件仍需人工确认。
 */
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const failures = []
const warnings = []

const IGNORED_DIRS = new Set(['.git', 'node_modules'])
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tiff', '.tif', '.ico'])
const ALLOWED_IMAGES = new Set([
  'docs/guide/images/design.jpg',
  'docs/guide/images/overnight.jpg',
  'docs/guide/images/recipes.jpg',
  'docs/guide/images/router.jpg',
  'docs/guide/images/understanding.jpg',
  'docs/guide/images/verification.jpg',
  'docs/screenshots/dsh-pstack-zh-dark.png',
  'docs/screenshots/dsh-pstack-zh-light.png',
])
const REQUIRED_FILES = [
  '.gitignore',
  'AGENTS.md',
  'LICENSE',
  'NOTICE.md',
  'README.md',
  'docs/发布与脱敏规则.md',
  ...ALLOWED_IMAGES,
]
const FORBIDDEN_BASENAME = [
  /^\.env(?:\..*)?$/i,
  /^id_(?:rsa|ed25519|ecdsa)(?:\.pub)?$/i,
  /\.(?:pem|key|p12|pfx|jks|keystore|log|sqlite|sqlite3|db|tsbuildinfo)$/i,
  /^(?:\.ds_store|thumbs\.db|credentials\.json|auth\.json)$/i,
]
const ALLOWED_EMAILS = new Set(['git@github.com', 'noreply@example.com'])

const patterns = [
  {
    label: 'Windows 盘符绝对路径',
    regex: /(?<![A-Za-z])[A-Za-z]:[\\/][A-Za-z0-9_.-]+/g,
  },
  {
    label: 'UNC 路径',
    // 至少两字符的主机名与共享名，避免把 JS 字符串里的 \\n\\t 转义误判成 UNC 路径。
    regex: /\\\\[A-Za-z0-9_.-]{2,}\\[A-Za-z0-9_.$ -]{2,}/g,
  },
  {
    label: 'macOS 用户目录路径',
    regex: /(?<![\w.-])\/Users\/[A-Za-z0-9_.-]+/g,
  },
  {
    label: 'Linux 用户目录路径',
    regex: /(?<![\w.-])\/home\/[A-Za-z0-9_.-]+/g,
  },
  {
    label: '邮箱地址',
    regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    allowed: value => ALLOWED_EMAILS.has(value),
  },
  {
    label: '疑似中国大陆手机号',
    regex: /(?<!\d)1[3-9]\d{9}(?!\d)/g,
  },
  {
    label: '疑似 API 令牌',
    regex: /(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})/g,
    secret: true,
  },
  {
    label: '私钥头',
    regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g,
    secret: true,
  },
]

function normalizeRelative(path) {
  return path.split(sep).join('/')
}

function maskSensitive(label, value) {
  if (label.includes('令牌') || label.includes('私钥')) return `[${label}，已遮蔽长度 ${value.length}]`
  return value.length > 100 ? `${value.slice(0, 100)}…` : value
}

function checkLine(relativePath, line, lineNumber) {
  for (const pattern of patterns) {
    for (const match of line.matchAll(new RegExp(pattern.regex.source, pattern.regex.flags))) {
      if (pattern.allowed?.(match[0])) continue
      failures.push(`${relativePath}:${lineNumber}: 命中“${pattern.label}”：${maskSensitive(pattern.label, match[0])}`)
    }
  }
}

function walk(directory) {
  const files = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const fullPath = join(directory, entry.name)
    const stat = lstatSync(fullPath)
    if (stat.isSymbolicLink()) {
      failures.push(`${normalizeRelative(relative(root, fullPath))}: 不允许符号链接`)
      continue
    }
    if (stat.isDirectory()) files.push(...walk(fullPath))
    else if (stat.isFile()) files.push(fullPath)
  }
  return files
}

if (!existsSync(join(root, '.gitignore'))) failures.push('缺少 .gitignore')

for (const relativePath of REQUIRED_FILES) {
  if (!existsSync(join(root, relativePath))) failures.push(`缺少必需文件：${relativePath}`)
}

const files = walk(root).map(fullPath => ({
  fullPath,
  relativePath: normalizeRelative(relative(root, fullPath)),
}))

let scannedText = 0
for (const { fullPath, relativePath } of files) {
  const base = relativePath.split('/').pop() ?? relativePath
  if (FORBIDDEN_BASENAME.some(pattern => pattern.test(base))) {
    failures.push(`${relativePath}: 禁止文件名（密钥、日志、环境或本地状态）`)
  }

  const extension = extname(relativePath).toLowerCase()
  if (IMAGE_EXTS.has(extension)) {
    if (!ALLOWED_IMAGES.has(relativePath)) {
      failures.push(`${relativePath}: 图片不在公开白名单中；请裁剪、重命名或按规则更新白名单`)
    }
    continue
  }

  const bytes = readFileSync(fullPath)
  if (bytes.includes(0)) {
    failures.push(`${relativePath}: 未预期的二进制文件`)
    continue
  }
  const text = bytes.toString('utf8')
  scannedText += 1
  text.split(/\r?\n/).forEach((line, index) => checkLine(relativePath, line, index + 1))
}

const gitignorePath = join(root, '.gitignore')
if (existsSync(gitignorePath)) {
  const gitignore = readFileSync(gitignorePath, 'utf8')
  for (const required of ['node_modules/', '.env', '.dsh/', '*.log', 'docs/screenshots/']) {
    if (!gitignore.includes(required)) failures.push(`.gitignore 缺少必要规则：${required}`)
  }
}

if (failures.length > 0) {
  console.error(`FAIL：公开脱敏门禁未通过（${failures.length} 项）`)
  for (const failure of failures.slice(0, 80)) console.error(`- ${failure}`)
  if (failures.length > 80) console.error(`- ……还有 ${failures.length - 80} 项`)
  process.exit(1)
}

console.log(`ok: 公开脱敏门禁通过；扫描 ${files.length} 个文件（文本 ${scannedText} 个），允许 ${ALLOWED_IMAGES.size} 张公开图片`)
if (warnings.length > 0) for (const warning of warnings) console.warn(`- ${warning}`)
console.log('提醒：自动门禁不能识别图片像素中的隐私；两张截图仍需人工复核后才能推送。')
