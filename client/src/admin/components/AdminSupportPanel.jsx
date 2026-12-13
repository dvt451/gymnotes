import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { API_BASE_URL } from '../constants.js'
import { fetchJson } from '../utils.js'

const MAX_MESSAGE_LENGTH = 4000

export default function AdminSupportPanel({ token, initialUserId = '' }) {
	const [conversations, setConversations] = useState([])
	const [selectedUserId, setSelectedUserId] = useState('')
	const [conversation, setConversation] = useState(null)
	const [reply, setReply] = useState('')
	const [searchInput, setSearchInput] = useState('')
	const [searchTerm, setSearchTerm] = useState('')
	const [error, setError] = useState('')
	const [isLoading, setIsLoading] = useState(true)
	const [isConversationLoading, setIsConversationLoading] = useState(false)
	const [isSending, setIsSending] = useState(false)
	const messageListRef = useRef(null)
	const initialSelectionAppliedRef = useRef(false)
	const inboxRequestRef = useRef(0)
	const authHeaders = useMemo(() => ({
		Authorization: `Bearer ${token}`,
		'Content-Type': 'application/json',
	}), [token])

	const loadConversations = useCallback(async () => {
		const requestId = ++inboxRequestRef.current
		setIsLoading(true)
		setError('')

		try {
			const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : ''
			const data = await fetchJson(`${API_BASE_URL}/api/admin/support/conversations${query}`, {
				headers: authHeaders,
			})
			if (requestId !== inboxRequestRef.current) return

			setConversations(data.conversations || [])
			const shouldSelectInitialUser =
				!initialSelectionAppliedRef.current &&
				initialUserId &&
				data.conversations?.some(({ user }) => user.id === initialUserId)

			if (shouldSelectInitialUser) {
				initialSelectionAppliedRef.current = true
			}

			setSelectedUserId((current) => (
				shouldSelectInitialUser
					? initialUserId
					: current && data.conversations?.some(({ user }) => user.id === current)
						? current
						: data.conversations?.[0]?.user.id || ''
			))
		} catch (loadError) {
			if (requestId === inboxRequestRef.current) {
				setError(loadError.message || 'Unable to load support conversations.')
			}
		} finally {
			if (requestId === inboxRequestRef.current) {
				setIsLoading(false)
			}
		}
	}, [authHeaders, initialUserId, searchTerm])

	useEffect(() => {
		loadConversations()
	}, [loadConversations])

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setSearchTerm(searchInput.trim())
		}, 250)

		return () => window.clearTimeout(timeoutId)
	}, [searchInput])

	useEffect(() => {
		if (!selectedUserId) {
			setConversation(null)
			return undefined
		}

		let isCurrent = true
		setIsConversationLoading(true)
		setError('')

		fetchJson(`${API_BASE_URL}/api/admin/support/conversations/${selectedUserId}`, {
			headers: authHeaders,
		})
			.then((data) => {
				if (!isCurrent) return
				setConversation(data.conversation)
				setConversations((current) => current.map((item) => (
					item.user.id === selectedUserId ? { ...item, adminUnread: false } : item
				)))
			})
			.catch((loadError) => {
				if (isCurrent) setError(loadError.message || 'Unable to load this conversation.')
			})
			.finally(() => {
				if (isCurrent) setIsConversationLoading(false)
			})

		return () => {
			isCurrent = false
		}
	}, [selectedUserId, authHeaders])

	useEffect(() => {
		if (messageListRef.current) {
			messageListRef.current.scrollTop = messageListRef.current.scrollHeight
		}
	}, [conversation?.messages?.length])

	const handleReply = async (event) => {
		event.preventDefault()
		const message = reply.trim()
		if (!message || !selectedUserId || isSending || isConversationLoading) return

		setIsSending(true)
		setError('')

		try {
			const data = await fetchJson(
				`${API_BASE_URL}/api/admin/support/conversations/${selectedUserId}/messages`,
				{
					method: 'POST',
					headers: authHeaders,
					body: JSON.stringify({ message }),
				}
			)
			setConversation(data.conversation)
			setReply('')
			await loadConversations()
		} catch (sendError) {
			setError(sendError.message || 'Unable to send your reply.')
		} finally {
			setIsSending(false)
		}
	}

	const refreshInbox = async () => {
		await loadConversations()
		if (!selectedUserId) return

		setIsConversationLoading(true)
		try {
			const data = await fetchJson(
				`${API_BASE_URL}/api/admin/support/conversations/${selectedUserId}`,
				{ headers: authHeaders }
			)
			setConversation(data.conversation)
			setConversations((current) => current.map((item) => (
				item.user.id === selectedUserId ? { ...item, adminUnread: false } : item
			)))
		} catch (refreshError) {
			setError(refreshError.message || 'Unable to refresh this conversation.')
		} finally {
			setIsConversationLoading(false)
		}
	}

	return (
		<section className="admin-panel admin-support-panel">
			<div className="admin-panel-heading">
				<div>
					<p className="admin-eyebrow">User care</p>
					<h2>Support inbox</h2>
					<p className="admin-panel-description">
						Read user messages and reply in their ongoing support conversation.
					</p>
				</div>
				<button
					type="button"
					className="admin-secondary-button"
					onClick={refreshInbox}
					disabled={isLoading || isSending}
				>
					{isLoading ? 'Refreshing...' : 'Refresh'}
				</button>
			</div>

			{error && <p className="admin-support-error" role="alert">{error}</p>}

			<div className="admin-support-layout">
				<aside className="admin-support-inbox" aria-label="Support conversations">
					<label className="admin-support-search">
						<span>Search users or messages</span>
						<input
							type="search"
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							maxLength={100}
							placeholder="Name, email, or message text"
						/>
					</label>
					{isLoading && conversations.length === 0 ? (
						<p className="admin-support-empty">Loading conversations...</p>
					) : conversations.length === 0 ? (
						<p className="admin-support-empty">
							{searchTerm ? 'No conversations match your search.' : 'No support messages yet.'}
						</p>
					) : conversations.map((item) => (
						<button
							key={item.user.id}
							type="button"
							disabled={isSending}
							className={`admin-support-conversation${selectedUserId === item.user.id ? ' is-selected' : ''}`}
							onClick={() => {
								if (selectedUserId === item.user.id) return
								setConversation(null)
								setSelectedUserId(item.user.id)
							}}
						>
							<span className="admin-support-conversation-heading">
								<strong>{item.user.name || item.user.email}</strong>
								{item.adminUnread && <span className="admin-support-unread">New</span>}
							</span>
							<span className="admin-support-email">{item.user.email}</span>
							<span className="admin-support-preview">{item.lastMessage?.message || 'No messages'}</span>
							<time>
								{item.lastMessageAt ? new Date(item.lastMessageAt).toLocaleString() : ''}
							</time>
						</button>
					))}
				</aside>

				<div className="admin-support-thread">
					{!selectedUserId ? (
						<p className="admin-support-empty">Select a conversation to view messages.</p>
					) : (
						<>
							<div className="admin-support-thread-heading">
								<div>
									<h3>{conversation?.userId?.name || 'Support conversation'}</h3>
									<p>{conversation?.userId?.email || ''}</p>
									{conversation?.userId?.isDeleted && (
										<span className="admin-support-deleted">Deleted account</span>
									)}
								</div>
							</div>

							<div className="admin-support-messages" ref={messageListRef} aria-live="polite">
								{isConversationLoading ? (
									<p className="admin-support-empty">Loading messages...</p>
								) : conversation?.messages?.length ? conversation.messages.map((message) => (
									<article
										key={message._id}
										className={`admin-support-message${message.senderType === 'admin' ? ' is-admin' : ''}`}
									>
										<div className="admin-support-message-meta">
											<strong>{message.senderType === 'admin' ? 'Support team' : 'User'}</strong>
											<time dateTime={message.createdAt}>
												{new Date(message.createdAt).toLocaleString()}
											</time>
										</div>
										<p>{message.message}</p>
									</article>
								)) : (
									<p className="admin-support-empty">Send the first message to start this conversation.</p>
								)}
							</div>

							<form className="admin-support-reply" onSubmit={handleReply}>
								<label htmlFor="admin-support-reply">Reply to user</label>
								<textarea
									id="admin-support-reply"
									value={reply}
									onChange={(event) => setReply(event.target.value)}
									maxLength={MAX_MESSAGE_LENGTH}
									rows={3}
									placeholder="Write a reply..."
									disabled={
										!conversation ||
										String(conversation.userId?._id) !== selectedUserId ||
										isConversationLoading ||
										isSending
									}
									required
								/>
								<div className="admin-support-reply-footer">
									<span>{reply.length}/{MAX_MESSAGE_LENGTH}</span>
									<button
										type="submit"
										className="admin-primary-button"
										disabled={
											!reply.trim() ||
											!conversation ||
											String(conversation.userId?._id) !== selectedUserId ||
											isConversationLoading ||
											isSending
										}
									>
										{isSending ? 'Sending...' : 'Send reply'}
									</button>
								</div>
							</form>
						</>
					)}
				</div>
			</div>
		</section>
	)
}
