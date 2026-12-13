import { lazy, Suspense } from 'react'
import AdminPageBar from './AdminPageBar.jsx'
const AdminAuditPanel = lazy(() => import('./AdminAuditPanel.jsx'))
const AdminDashboardPanel = lazy(() => import('./AdminDashboardPanel.jsx'))
const AdminPermissionsPanel = lazy(() => import('./AdminPermissionsPanel.jsx'))
const AdminUsersPanel = lazy(() => import('./AdminUsersPanel.jsx'))
const AdminSupportPanel = lazy(() => import('./AdminSupportPanel.jsx'))
const AdminNotificationsPanel = lazy(() => import('./AdminNotificationsPanel.jsx'))

export default function AdminWorkspace({
	adminToken,
	adminUser,
	message,
	isRefreshingSummary,
	onRefresh,
	onLogout,
	activeTab,
	visibleTabs,
	overview,
	isOverviewLoaded,
	canViewDashboard,
	canManageSupport,
	isSendingNotification,
	onSendNotification,
	canExportBackup,
	canRestoreBackup,
	isExportingBackup,
	isRestoringBackup,
	onExportBackup,
	onRestoreBackup,
	availableRoles,
	protectedRoles,
	rolePermissions,
	permissionDefinitions,
	newRoleName,
	isSavingPermissionRole,
	isCreatingRole,
	deletingRole,
	onNewRoleNameChange,
	onCreateRole,
	onDeleteRole,
	onPermissionToggle,
	onSaveRolePermissions,
	userQuery,
	adminSelectStyles,
	isUsersLoading,
	hasLoadedUsers,
	onLoadUsers,
	users,
	currentUserRole,
	canManageRoles,
	canSuspendUsers,
	canRestoreUsers,
	canSoftDeleteUsers,
	canPermanentDeleteUsers,
	canViewAccessMap,
	canManageUserPermissionOverrides,
	draftRoles,
	permissionOverrideDraft,
	busyActionKey,
	usersPagination,
	selectedUserId,
	supportTargetUserId,
	selectedUserDetail,
	isDetailLoading,
	onUserQueryChange,
	onRoleDraftChange,
	onSelectUser,
	onRoleSave,
	onPermissionOverrideChange,
	onPermissionOverrideReset,
	onPermissionOverrideSave,
	onStatusToggle,
	onRestoreUser,
	onDeleteUser,
	onPermanentDeleteUser,
	onCloseDetail,
	onStartSupportConversation,
	isStartingSupportConversation,
	auditQuery,
	canViewAuditLogs,
	canClearAuditLogs,
	isAuditLoading,
	isClearingAuditLogs,
	auditLogs,
	auditPagination,
	onAuditQueryChange,
	onClearAuditLogs,
}) {
	return (
		<div className="admin-shell">
			<div className="admin-shell-inner">
				{message?.text ? (
					<div className={`admin-message admin-message-${message.type}`}>{message.text}</div>
				) : null}

				<div className="admin-content-shell">
					<AdminPageBar
						adminUser={adminUser}
						isRefreshingSummary={isRefreshingSummary}
						onRefresh={onRefresh}
						onLogout={onLogout}
						activeTab={activeTab}
						visibleTabs={visibleTabs}
					/>
					<main className="admin-content">
						<Suspense fallback={<div className="admin-empty-state">Loading section...</div>}>
							{activeTab === 'dashboard' ? (
								<AdminDashboardPanel
									overview={overview}
									canViewDashboard={canViewDashboard}
									isOverviewLoaded={isOverviewLoaded}
									isLoading={isRefreshingSummary}
									onLoadData={onRefresh}
									canExportBackup={canExportBackup}
									canRestoreBackup={canRestoreBackup}
									isExportingBackup={isExportingBackup}
									isRestoringBackup={isRestoringBackup}
									onExportBackup={onExportBackup}
									onRestoreBackup={onRestoreBackup}
								/>
							) : null}

						{activeTab === 'permissions' ? (
							<AdminPermissionsPanel
								roles={availableRoles.filter((role) => role !== 'admin')}
								protectedRoles={protectedRoles}
								rolePermissions={rolePermissions}
								permissionDefinitions={permissionDefinitions}
								newRoleName={newRoleName}
								isSavingPermissionRole={isSavingPermissionRole}
								isCreatingRole={isCreatingRole}
								deletingRole={deletingRole}
								onNewRoleNameChange={onNewRoleNameChange}
								onCreateRole={onCreateRole}
								onDeleteRole={onDeleteRole}
								onPermissionToggle={onPermissionToggle}
								onSaveRolePermissions={onSaveRolePermissions}
							/>
						) : null}

						{activeTab === 'users' || activeTab === 'admins' ? (
							<AdminUsersPanel
								activeTab={activeTab}
								userQuery={userQuery}
								adminSelectStyles={adminSelectStyles}
								isUsersLoading={isUsersLoading}
								hasLoadedUsers={hasLoadedUsers}
								onLoadUsers={onLoadUsers}
								users={users}
								availableRoles={availableRoles}
								rolePermissions={rolePermissions}
								permissionDefinitions={permissionDefinitions}
								adminUser={adminUser}
								currentUserRole={currentUserRole}
								canManageSupport={canManageSupport}
								canManageRoles={canManageRoles}
								canSuspendUsers={canSuspendUsers}
								canRestoreUsers={canRestoreUsers}
								canSoftDeleteUsers={canSoftDeleteUsers}
								canPermanentDeleteUsers={canPermanentDeleteUsers}
								canViewAccessMap={canViewAccessMap}
								canManageUserPermissionOverrides={canManageUserPermissionOverrides}
								draftRoles={draftRoles}
								permissionOverrideDraft={permissionOverrideDraft}
								busyActionKey={busyActionKey}
								usersPagination={usersPagination}
								selectedUserId={selectedUserId}
								onStartSupportConversation={onStartSupportConversation}
								isStartingSupportConversation={isStartingSupportConversation}
								selectedUserDetail={selectedUserDetail}
								isDetailLoading={isDetailLoading}
								onUserQueryChange={onUserQueryChange}
								onRoleDraftChange={onRoleDraftChange}
								onSelectUser={onSelectUser}
								onRoleSave={onRoleSave}
								onPermissionOverrideChange={onPermissionOverrideChange}
								onPermissionOverrideReset={onPermissionOverrideReset}
								onPermissionOverrideSave={onPermissionOverrideSave}
								onStatusToggle={onStatusToggle}
								onRestoreUser={onRestoreUser}
								onDeleteUser={onDeleteUser}
								onPermanentDeleteUser={onPermanentDeleteUser}
								onCloseDetail={onCloseDetail}
							/>
						) : null}

						{activeTab === 'audit' ? (
							<AdminAuditPanel
								auditQuery={auditQuery}
								adminSelectStyles={adminSelectStyles}
								canViewAuditLogs={canViewAuditLogs}
								canClearAuditLogs={canClearAuditLogs}
								isAuditLoading={isAuditLoading}
								isClearingAuditLogs={isClearingAuditLogs}
								auditLogs={auditLogs}
								auditPagination={auditPagination}
								onAuditQueryChange={onAuditQueryChange}
								onClearAuditLogs={onClearAuditLogs}
							/>
						) : null}

						{activeTab === 'support' ? (
							<AdminSupportPanel
								token={adminToken}
								initialUserId={supportTargetUserId}
							/>
						) : null}

						{activeTab === 'notifications' ? (
							<AdminNotificationsPanel
								isSending={isSendingNotification}
								onSubmit={onSendNotification}
							/>
						) : null}
						</Suspense>
					</main>
				</div>
			</div>
		</div>
	)
}
