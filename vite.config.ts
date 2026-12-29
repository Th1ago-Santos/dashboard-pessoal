import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({base:'./',build:{rollupOptions:{output:{manualChunks:{charts:['recharts'],storage:['dexie','dexie-react-hooks','zod'],react:['react','react-dom']}}}},plugins:[react(),tailwind(),VitePWA({registerType:'prompt',includeAssets:['icon-192.png','icon-512.png'],manifest:{id:'./',name:'Dashboard Pessoal',short_name:'Meu Painel',description:'Organização e evolução pessoal',start_url:'./',scope:'./',display:'standalone',background_color:'#090b11',theme_color:'#090b11',lang:'pt-BR',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},workbox:{globPatterns:['**/*.{js,css,html,png,woff2,ico}'],navigateFallback:'index.html',cleanupOutdatedCaches:true}})]})
