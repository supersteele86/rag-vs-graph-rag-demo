#!/usr/bin/env node
import { existsSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const root = join(__dirname, '..')

const src = join(root, '.env.example')
const dest = join(root, '.env')

if (existsSync(dest)) {
  console.log('.env already exists — skipping.')
} else {
  copyFileSync(src, dest)
  console.log('.env created from .env.example')
}
