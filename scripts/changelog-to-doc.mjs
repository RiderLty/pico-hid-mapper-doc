#!/usr/bin/env node
/**
 * 把固件仓库根的 CHANGELOG.md（纯文本、无 markdown 标题）转成 `api/changelog.md`。
 *
 * 为什么需要这一步：
 * - CHANGELOG 是给 GitHub Release 和群机器人读的纯文本，每条版本以 `vX.Y.Z 更新日志` 开头，
 *   没有 `#` 标题；而机器人按 markdown 标题分块检索、VitePress 也需要标题出目录。
 * - 所以这里只做「版本行 → `## vX.Y.Z`」这一层结构提升，正文原样保留（emoji 组名不动）。
 *
 * 用法：node scripts/changelog-to-doc.mjs [--check]
 *   --check 只比对不写盘，有差异退出码 1（供发布流程判断）。
 * 源文件默认 ../pico-hid-mapper/CHANGELOG.md，可用 CHANGELOG_SRC 覆盖。
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const SRC = process.env.CHANGELOG_SRC
  ? resolve(process.env.CHANGELOG_SRC)
  : resolve(ROOT, '../pico-hid-mapper/CHANGELOG.md')
const OUT = resolve(ROOT, 'api/changelog.md')

const VERSION_LINE = /^v(\d+(?:\.\d+)*)\s*更新日志\s*$/

function convert(text) {
  const lines = text.split('\n')
  const out = []
  let versions = 0
  for (const line of lines) {
    const match = line.trim().match(VERSION_LINE)
    if (match) {
      versions += 1
      // 版本之间空一行（首个版本前由页头负责）
      if (out.length) out.push('')
      out.push(`## v${match[1]}`)
      continue
    }
    out.push(line)
  }
  if (!versions) {
    throw new Error(`${SRC} 里没有找到任何「vX.Y.Z 更新日志」版本行，格式可能变了`)
  }
  // 页面只给用户看：不放「请勿手改 / 由脚本生成」这类维护者说明。
  const header = ['# 更新日志', '', '', '']
  return header.join('\n') + out.join('\n').replace(/^\n+/, '') + '\n'
}

function main() {
  if (!existsSync(SRC)) {
    // CI 单独克隆本仓库时没有固件仓库：沿用已提交的 api/changelog.md，不阻断构建。
    if (existsSync(OUT)) {
      console.log(`未找到 ${SRC}，沿用已提交的 api/changelog.md`)
      return 0
    }
    console.error(`找不到更新日志源文件：${SRC}`)
    return 1
  }
  const next = convert(readFileSync(SRC, 'utf8'))
  if (process.argv.includes('--check')) {
    const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : ''
    if (current !== next) {
      console.error(`api/changelog.md 需要更新（来源 ${SRC}）`)
      return 1
    }
    console.log('api/changelog.md 已是最新')
    return 0
  }
  writeFileSync(OUT, next)
  const count = (next.match(/^## v/gm) || []).length
  console.log(`已生成 api/changelog.md，${count} 个版本，${Buffer.byteLength(next)} 字节`)
  return 0
}

process.exit(main())
