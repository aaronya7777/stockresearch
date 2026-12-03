import { copyFileSync, cpSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const root = fileURLToPath(new URL('.', import.meta.url))
const template = resolve(root, 'index.source.html')
const indexHtml = resolve(root, 'index.html')

function pagesRoot(): Plugin {
  return {
    name: 'pages-root',
    config(_config, { command, mode }) {
      if (command === 'build' || mode === 'development') {
        copyFileSync(template, indexHtml)
      }
    },
    closeBundle() {
      const distIndex = resolve(root, 'dist/index.html')
      const distAssets = resolve(root, 'dist/assets')
      const assets = resolve(root, 'assets')
      if (!existsSync(distIndex) || !existsSync(distAssets)) {
        throw new Error('vite build did not emit dist/index.html and dist/assets')
      }
      const built = readFileSync(distIndex, 'utf8')
      if (!built.includes('/stockresearch/')) {
        throw new Error('built index.html is missing the /stockresearch/ Pages base')
      }
      if (existsSync(assets)) rmSync(assets, { recursive: true, force: true })
      cpSync(distAssets, assets, { recursive: true })
      copyFileSync(distIndex, indexHtml)
      const published = readFileSync(indexHtml, 'utf8')
      const assetMatch = published.match(/\/stockresearch\/assets\/[^"]+\.js(?=")/)
      if (!assetMatch) throw new Error('published index.html has no asset reference')
      const assetPath = resolve(root, assetMatch[0].replace('/stockresearch/', ''))
      const js = readFileSync(assetPath, 'utf8')
      const required = [
        '2026-12-02-r2',
        '本晨报仅作公开市场数据整理与研究方法演示，不构成任何证券投资建议',
        'quote.eastmoney.com',
        '600111.SH',
        'finance.yahoo.com/quote/',
      ]
      for (const snippet of required) {
        if (!js.includes(snippet)) {
          throw new Error(`built bundle is missing ${snippet}`)
        }
      }
    },
  }
}

export default defineConfig({
  base: '/stockresearch/',
  define: { __EDITION_UPDATED_AT__: JSON.stringify(new Date().toISOString()) },
  plugins: [react(), pagesRoot()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
