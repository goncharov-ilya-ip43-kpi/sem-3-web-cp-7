import { defineConfig } from 'vite';

export default defineConfig({
    root: 'src/',
    base: '/cp7/',
    build: {
        outDir: '../dist/',
        emptyOutDir: true
    }
});
