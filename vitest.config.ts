import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    fileParallelism: false,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: [
            'src/App.test.tsx',
            'src/pages/**/*.test.{ts,tsx}',
            'src/**/*.integration.test.{ts,tsx}',
          ],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: [
            'src/App.test.tsx',
            'src/pages/**/*.test.{ts,tsx}',
            'src/**/*.integration.test.{ts,tsx}',
          ],
        },
      },
    ],
  },
})
