import React, { useContext, useState } from 'react';
import { FaChevronRight, FaShieldAlt } from 'react-icons/fa';
import { AuthContext } from '../../../context/AuthContext';

export default function ProfilePasswordSettings({ onError, onSuccess }) {
	const { BASE_URL } = useContext(AuthContext);
	const [isChanging, setIsChanging] = useState(false);
	const [passwordForm, setPasswordForm] = useState({
		currentPassword: '',
		newPassword: '',
		confirmPassword: '',
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const closePasswordForm = () => {
		setPasswordForm({
			currentPassword: '',
			newPassword: '',
			confirmPassword: '',
		});
		setIsChanging(false);
	};

	const changePassword = async (event) => {
		event.preventDefault();

		if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			onError('New password and confirmation do not match');
			return;
		}

		setIsSubmitting(true);

		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${BASE_URL}/api/auth/change-password`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(passwordForm),
			});
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.message || `Error ${res.status}`);
			}

			closePasswordForm();
			onSuccess(data.message || 'Password updated successfully');
		} catch (error) {
			console.error('Error changing password:', error);
			onError(error.message);
		} finally {
			setIsSubmitting(false);
		}
	};

	const passwordFormContent = (
		<form onSubmit={changePassword} className="profile-password-form">
			<label className="profile-password-label">
				Current password
				<input
					type="password"
					autoComplete="current-password"
					value={passwordForm.currentPassword}
					onChange={(event) => setPasswordForm((current) => ({
						...current,
						currentPassword: event.target.value,
					}))}
					className="profile-password-input"
					disabled={isSubmitting}
				/>
			</label>
			<p className="profile-password-help">
				Required if you already have a password. Google-only accounts can leave this blank.
			</p>
			<label className="profile-password-label">
				New password
				<input
					type="password"
					autoComplete="new-password"
					value={passwordForm.newPassword}
					onChange={(event) => setPasswordForm((current) => ({
						...current,
						newPassword: event.target.value,
					}))}
					className="profile-password-input"
					minLength={6}
					required
					disabled={isSubmitting}
				/>
			</label>
			<label className="profile-password-label">
				Confirm new password
				<input
					type="password"
					autoComplete="new-password"
					value={passwordForm.confirmPassword}
					onChange={(event) => setPasswordForm((current) => ({
						...current,
						confirmPassword: event.target.value,
					}))}
					className="profile-password-input"
					minLength={6}
					required
					disabled={isSubmitting}
				/>
			</label>
			<div className="profile-password-actions">
				<button
					type="submit"
					disabled={isSubmitting}
					className="profile-form-save"
				>
					{isSubmitting ? 'Saving...' : 'Save password'}
				</button>
				<button
					type="button"
					onClick={closePasswordForm}
					disabled={isSubmitting}
					className="profile-form-cancel"
				>
					Cancel
				</button>
			</div>
		</form>
	);

	return (
		<section className="profile-card profile-security-card">
			<button
				type="button"
				className="profile-security-trigger"
				onClick={() => {
					if (isChanging) {
						closePasswordForm();
					} else {
						setIsChanging(true);
					}
				}}
				aria-expanded={isChanging}
			>
				<span className="profile-section-icon" aria-hidden="true"><FaShieldAlt /></span>
				<span className="profile-security-copy">
					<strong>Security</strong>
					<small>Manage your account security</small>
				</span>
				<FaChevronRight
					className={`profile-security-chevron${isChanging ? ' is-open' : ''}`}
					aria-hidden="true"
				/>
			</button>
			{isChanging && passwordFormContent}
		</section>
	);
}
