import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'e2e',use:{baseURL:'http://127.0.0.1:4173',viewport:{width:393,height:852},isMobile:true,hasTouch:true,colorScheme:'dark'},webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI}})
