import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '../dist')
const adminSubDir = path.join(distDir, 'admin')

if (fs.existsSync(distDir)) {
  fs.mkdirSync(adminSubDir, { recursive: true })

  // Copy assets to /admin/assets
  const assetsDir = path.join(distDir, 'assets')
  if (fs.existsSync(assetsDir)) {
    const adminAssetsDir = path.join(adminSubDir, 'assets')
    fs.mkdirSync(adminAssetsDir, { recursive: true })
    fs.cpSync(assetsDir, adminAssetsDir, { recursive: true })
  }

  // Copy index.html and favicon.svg to /admin
  const indexHtml = path.join(distDir, 'index.html')
  if (fs.existsSync(indexHtml)) {
    fs.copyFileSync(indexHtml, path.join(adminSubDir, 'index.html'))
  }

  const favicon = path.join(distDir, 'favicon.svg')
  if (fs.existsSync(favicon)) {
    fs.copyFileSync(favicon, path.join(adminSubDir, 'favicon.svg'))
  }

  console.log('✅ [admin:postbuild] Mirror files created at dist/admin for bulletproof subpath routing.')
}
