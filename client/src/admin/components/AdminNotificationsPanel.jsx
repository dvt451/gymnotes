import { useState } from 'react'

export default function AdminNotificationsPanel({
	isSending,
	onSubmit,
}) {
	const [audience, setAudience] = useState('all')
	const [recipientEmail, setRecipientEmail] = useState('')
	const [message, setMessage] = useState('')

	const handleSubmit = async (event) => {
		event.preventDefault()
		const didSend = await onSubmit({
			message,
			recipientEmail: audience === 'individual' ? recipientEmail : '',
		})

		if (didSend) {
			setMessage('')
			setRecipientEmail('')
		}
	}

	return (
		<section className="admin-panel">
			<div className="admin-panel-heading">
				<div>
					<p className="admin-eyebrow">Communication</p>
					<h2>Send a notification</h2>
					<p className="admin-panel-description">
						Send an in-app notification to every active account or to one account by email.
					</p>
				</div>
			</div>

			<form className="admin-notification-form" onSubmit={handleSubmit}>
				<label className="admin-field">
					<span>Recipients</span>
					<select value={audience} onChange={(event) => setAudience(event.target.value)}>
						<option value="all">All active accounts</option>
						<option value="individual">One account by email</option>
					</select>
				</label>

				{audience === 'individual' && (
					<label className="admin-field">
						<span>Recipient email</span>
						<input
							type="email"
							value={recipientEmail}
							onChange={(event) => setRecipientEmail(event.target.value)}
							maxLength={254}
							required
						/>
					</label>
				)}

				<div className="admin-notification-category">
					<strong>App Updates</strong>
					<span>Новости приложения, новые функции, исправления ошибок.</span>
				</div>

				<label className="admin-field">
					<span>Message</span>
					<textarea
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						maxLength={500}
						rows={5}
						placeholder="Write the notification message..."
						required
					/>
					<small className="admin-notification-character-count">{message.length}/500</small>
				</label>

				<div className="admin-notification-submit">
					<button className="admin-primary-button" type="submit" disabled={isSending || !message.trim()}>
						{isSending ? 'Sending...' : 'Send notification'}
					</button>
				</div>
			</form>
		</section>
	)
}
