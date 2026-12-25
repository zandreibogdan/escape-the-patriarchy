import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'tests/e2e',
 globalSetup:'./scripts/test-server.mjs',
 use:{channel:'chrome',baseURL:'http://127.0.0.1:5187'}
})
