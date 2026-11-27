import {defineConfig} from 'vite';
export default defineConfig({base:'./',server:{watch:{ignored:['**/program/target/**','**/program/integration/target/**']}},resolve:{alias:{buffer:'buffer/'}},build:{rollupOptions:{output:{manualChunks:{react:['react','react-dom/client'],solana:['@solana/web3.js']}}}}});
