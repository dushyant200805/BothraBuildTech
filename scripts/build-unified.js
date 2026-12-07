import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

const ROOT_DIR = process.cwd()
const WEB_DIST = path.join(ROOT_DIR, 'apps', 'web', 'dist')
const ADMIN_DIST = path.join(ROOT_DIR, 'apps', 'admin', 'dist')
const OUTPUT_DIR = path.join(ROOT_DIR, 'dist')

console.log('🚀 [Build] Building Apps...')
console.log('📦 1/2 Building apps/web...')
execSync('npm --prefix apps/web run build', { stdio: 'inherit' })

console.log('📦 2/2 Building apps/admin...')
execSync('npm --prefix apps/admin run build', { stdio: 'inherit' })

console.log('📁 Assembling unified dist directory...')
if (fs.existsSync(OUTPUT_DIR)) {
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true })
}
fs.mkdirSync(OUTPUT_DIR, { recursive: true })

// Copy web dist to root of output dist
fs.cpSync(WEB_DIST, OUTPUT_DIR, { recursive: true })

// Copy admin dist to /dist/admin
const adminDest = path.join(OUTPUT_DIR, 'admin')
fs.mkdirSync(adminDest, { recursive: true })
fs.cpSync(ADMIN_DIST, adminDest, { recursive: true })

console.log('✅ [Build] Successfully unified web and admin outputs into dist/')
