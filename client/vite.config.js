import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const adminRouteFallback = {
	name: 'admin-route-fallback',
	configureServer(server) {
		server.middlewares.use((request, _response, next) => {
			const pathname = request.url?.split('?')[0]
			if (pathname === '/admin' || pathname?.startsWith('/admin/')) {
				const queryIndex = request.url.indexOf('?')
				const query = queryIndex >= 0 ? request.url.slice(queryIndex) : ''
				request.url = `/admin.html${query}`
			}
			next()
		})
	},
}

export default defineConfig({
	server: {
		host: true,
		port: 5173
	},
	plugins: [
		react(),
		adminRouteFallback,
		VitePWA({
			injectRegister: 'script-defer',
			registerType: 'autoUpdate',
			includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
			manifest: {
				name: 'Lift Log',
				short_name: 'Lift Log',
				description: 'Track your workouts, progress, and fitness goals',
				theme_color: '#06090d',
				background_color: '#06090d',
				display: 'standalone',
				scope: '/',
				start_url: '/',
				icons: [
					{
						src: 'img/icons/icon-192x192.png',
						sizes: '192x192',
						type: 'image/png',
						purpose: 'any'
					},
					{
						src: 'img/icons/icon-512x512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any'
					},
					{
						src: 'img/icons/icon-192x192-maskable.png',
						sizes: '192x192',
						type: 'image/png',
						purpose: 'maskable'
					},
					{
						src: 'img/icons/icon-512x512-maskable.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'maskable'
					}
				]
			},
			workbox: {
				skipWaiting: true,
				clientsClaim: true,
				globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
				navigateFallbackDenylist: [/^\/admin(?:\/|$)/],
				runtimeCaching: [
					{
						urlPattern: /\/api\//,
						handler: 'NetworkOnly'
					}
				]
			}
		})
	],
	build: {
		rollupOptions: {
			input: {
				main: resolve(__dirname, 'index.html'),
				admin: resolve(__dirname, 'admin.html')
			}
		}
	}
})
