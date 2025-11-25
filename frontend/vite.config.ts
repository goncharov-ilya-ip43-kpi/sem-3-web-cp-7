import { defineConfig } from 'vite';

export default defineConfig({
    root: 'src/',
    base: '/sem-3-web-cp-7-front/',
    build: {
        outDir: '../dist/',
        emptyOutDir: true
    }
});