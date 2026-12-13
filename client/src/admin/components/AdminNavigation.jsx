import { NavLink } from 'react-router-dom'
import { useContext } from 'react'
import { GlobalContext } from '../../context/GlobalContext.jsx'

const sectionDescriptions = {
	dashboard: 'Overview and backups',
	permissions: 'Role access rules',
	users: 'Members and moderation',
	admins: 'Privileged accounts',
	support: 'User messages and replies',
	notifications: 'Send in-app updates',
	audit: 'Action history',
}

export default function AdminNavigation({ activeTab, tabs = [] }) {
	const { setAdminBarState } = useContext(GlobalContext)

	return (
		<nav className="admin-navigation" aria-label="Admin sections">
			{tabs.map(({ id, label }) => (
				<NavLink
					key={id}
					to={`/admin/${id}`}
					className={activeTab === id ? 'admin-navigation-link active' : 'admin-navigation-link'}
					aria-current={activeTab === id ? 'page' : undefined}
					onClick={() => setAdminBarState(false)}
				>
					<strong>{label}</strong>
					<small>{sectionDescriptions[id] || 'Admin section'}</small>
				</NavLink>
			))}
		</nav>
	)
}
