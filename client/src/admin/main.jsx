import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GlobalProvider } from '../context/GlobalProvider.jsx'
import './admin.css'
import AdminApp from './AdminApp.jsx'

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<BrowserRouter>
			<GlobalProvider>
				<AdminApp />
			</GlobalProvider>
		</BrowserRouter>
	</StrictMode>,
)
