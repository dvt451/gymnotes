import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { GlobalContext } from '../../../context/GlobalContext';
import { getToken } from '../../utils/getToken';
import Footer from '../../widgets/Footer';
import Header from '../../widgets/Header';
import './Support.css';

const MAX_MESSAGE_LENGTH = 4000;

export default function Support() {
	const { BASE_URL } = useContext(AuthContext);
	const { mainColor } = useContext(GlobalContext);
	const [conversation, setConversation] = useState(null);
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [isSending, setIsSending] = useState(false);
	const messageListRef = useRef(null);

	const loadConversation = useCallback(async () => {
		setIsLoading(true);
		setError('');

		try {
			const token = getToken();
			if (!token) throw new Error('Please sign in again to contact support.');

			const response = await fetch(`${BASE_URL}/api/support`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.message || 'Unable to load your support conversation.');
			}

			setConversation(data.conversation);
		} catch (loadError) {
			setError(loadError.message);
		} finally {
			setIsLoading(false);
		}
	}, [BASE_URL]);

	useEffect(() => {
		loadConversation();
	}, [loadConversation]);

	useEffect(() => {
		if (messageListRef.current) {
			messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
		}
	}, [conversation?.messages?.length]);

	const handleSend = async (event) => {
		event.preventDefault();
		const trimmedMessage = message.trim();
		if (!trimmedMessage || isSending || isLoading) return;

		setIsSending(true);
		setError('');

		try {
			const token = getToken();
			if (!token) throw new Error('Please sign in again to contact support.');

			const response = await fetch(`${BASE_URL}/api/support/messages`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ message: trimmedMessage }),
			});
			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.message || 'Unable to send your message.');
			}

			setConversation(data.conversation);
			setMessage('');
		} catch (sendError) {
			setError(sendError.message);
		} finally {
			setIsSending(false);
		}
	};

	return (
		<>
			<div className="support-page" style={{ '--support-accent': mainColor || 'var(--green)' }}>
				<Header />
				<main className="support-content">
					<section className="support-card">
						<div className="support-heading">
							<div>
								<p className="support-eyebrow">Lift Log</p>
								<h1>Support</h1>
								<p>Send a message to the support team. Replies will appear here.</p>
							</div>
							<button
								type="button"
								className="support-refresh"
								onClick={loadConversation}
								disabled={isLoading || isSending}
							>
								Refresh
							</button>
						</div>

						<div className="support-message-list" ref={messageListRef} aria-live="polite">
							{isLoading ? (
								<p className="support-empty">Loading conversation...</p>
							) : conversation?.messages?.length ? (
								conversation.messages.map((item) => (
									<article
										key={item._id}
										className={`support-message ${item.senderType === 'admin' ? 'support-message-admin' : 'support-message-user'}`}
									>
										<div className="support-message-meta">
											<strong>{item.senderType === 'admin' ? 'Support team' : 'You'}</strong>
											<time dateTime={item.createdAt}>
												{new Date(item.createdAt).toLocaleString()}
											</time>
										</div>
										<p>{item.message}</p>
									</article>
								))
							) : (
								<p className="support-empty">
									No messages yet. Send us a message and we’ll reply here.
								</p>
							)}
						</div>

						{error && <p className="support-error" role="alert">{error}</p>}

						<form className="support-compose" onSubmit={handleSend}>
							<label htmlFor="support-message">Your message</label>
							<textarea
								id="support-message"
								value={message}
								onChange={(event) => setMessage(event.target.value)}
								maxLength={MAX_MESSAGE_LENGTH}
								placeholder="How can we help?"
								rows={4}
								disabled={isSending || isLoading}
								required
							/>
							<div className="support-compose-footer">
								<span>{message.length}/{MAX_MESSAGE_LENGTH}</span>
								<button
									type="submit"
									disabled={!message.trim() || isSending || isLoading}
								>
									{isSending ? 'Sending...' : 'Send message'}
								</button>
							</div>
						</form>
					</section>
				</main>
				<Footer />
			</div>
		</>
	);
}
