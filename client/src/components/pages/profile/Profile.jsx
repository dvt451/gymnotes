import React, { lazy, Suspense, useContext, useEffect, useState } from 'react';
import {
	FaCalendarAlt,
	FaCheck,
	FaChevronRight,
	FaDumbbell,
	FaHome,
	FaPalette,
	FaPen,
	FaSignOutAlt,
	FaTimes,
	FaUser,
	FaUtensils,
	FaWeight,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { GlobalContext } from '../../../context/GlobalContext';
import { createCommonStyle } from '../../../styles/commonStyle';
import Footer from '../../widgets/Footer';
import Header from '../../widgets/Header';
import SectionSkeleton from '../../widgets/Loading/SectionSkeleton';
import { createProfileStyles } from './profileStyles';
import './profilePage.css';

const ProfileSettings = lazy(() => import('./ProfileSettings'));

const Notification = ({ message, type, onClose }) => {
	const [isVisible, setIsVisible] = useState(true);

	useEffect(() => {
		if (message) {
			const timer = setTimeout(() => {
				setIsVisible(false);
				setTimeout(onClose, 300);
			}, 2700);

			return () => clearTimeout(timer);
		}
	}, [message, onClose]);

	if (!message || !isVisible) return null;

	return (
		<div style={{
			position: 'fixed',
			top: '20px',
			right: '20px',
			backgroundColor: type === 'success' ? '#4CAF50' : '#f44336',
			color: type === 'success'
				? 'var(--app-success-text-color, #11171e)'
				: 'var(--app-toast-error-text-color, #11171e)',
			padding: '15px 20px',
			borderRadius: '8px',
			boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
			zIndex: 9999,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: '15px',
			animation: 'notificationSlideIn 0.3s ease-out',
			maxWidth: '400px',
			width: '100%',
		}}>
			<span>{message}</span>
			<button
				onClick={() => {
					setIsVisible(false);
					setTimeout(onClose, 300);
				}}
				style={{
					background: 'none',
					border: 'none',
					color: 'inherit',
					cursor: 'pointer',
					fontSize: '18px',
					padding: '0 5px',
					fontWeight: 'bold',
				}}
			>
				x
			</button>
		</div>
	);
};

export default function Profile() {
	const { BASE_URL, logout, setUser, user } = useContext(AuthContext);
	const { mainColor, addNotification } = useContext(GlobalContext);
	const theUser = user?.user || {};
	const isProfileLoading = !user?.user;
	const scheduleState = theUser.showScheduleSection !== false;
	const nutritionState = theUser.showNutritionSection !== false;
	const [newName, setNewName] = useState(theUser?.name || '');
	const [newWeight, setNewWeight] = useState(theUser?.weight?.toString() || '');
	const [isNameEditing, setIsNameEditing] = useState(false);
	const [isWeightEditing, setIsWeightEditing] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSectionPreferenceSaving, setIsSectionPreferenceSaving] = useState(false);
	const [notification, setNotification] = useState({ message: '', type: '' });
	const commonStyle = createCommonStyle(mainColor);
	const profileStyles = createProfileStyles(mainColor);

	useEffect(() => {
		if (!isNameEditing) {
			setNewName(theUser?.name || '');
		}
		if (!isWeightEditing) {
			setNewWeight(theUser?.weight?.toString() || '');
		}
	}, [isNameEditing, isWeightEditing, theUser?.name, theUser?.weight]);

	const showNotification = (message, type = 'success') => {
		setNotification({ message, type });
		addNotification(message, type);
	};

	const updateSectionPreference = async (field, value) => {
		setIsSectionPreferenceSaving(true);

		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${BASE_URL}/api/auth/profile`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ [field]: value }),
			});

			if (!res.ok) {
				const text = await res.text();
				throw new Error(`Error ${res.status}: ${text}`);
			}

			const { user: updatedUser } = await res.json();
			setUser((currentUser) => ({
				...currentUser,
				user: {
					...currentUser.user,
					...updatedUser,
				},
			}));
		} catch (err) {
			console.error(`Error updating ${field}:`, err);
			showNotification(`Error: ${err.message}`, 'error');
		} finally {
			setIsSectionPreferenceSaving(false);
		}
	};

	const toggleSchedule = () => {
		return updateSectionPreference('showScheduleSection', !scheduleState);
	};

	const toggleNutrition = () => {
		return updateSectionPreference('showNutritionSection', !nutritionState);
	};

	const updateName = async () => {
		if (!newName.trim()) {
			showNotification('Enter a name', 'error');
			return;
		}

		setIsSubmitting(true);

		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${BASE_URL}/api/auth/profile`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ name: newName.trim() }),
			});

			if (!res.ok) {
				const text = await res.text();
				throw new Error(`Error ${res.status}: ${text}`);
			}

			setUser({
				...user,
				user: {
					...theUser,
					name: newName.trim(),
				},
			});

			setIsNameEditing(false);
			showNotification('Name updated successfully!', 'success');
		} catch (err) {
			console.error('Error updating name:', err);
			showNotification(`Error: ${err.message}`, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const updateWeight = async () => {
		const weightValue = parseFloat(newWeight);
		if (Number.isNaN(weightValue) || weightValue <= 0) {
			showNotification('Enter a valid weight', 'error');
			return;
		}

		setIsSubmitting(true);

		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${BASE_URL}/api/auth/profile`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ weight: weightValue }),
			});

			if (!res.ok) {
				const text = await res.text();
				throw new Error(`Error ${res.status}: ${text}`);
			}

			setUser({
				...user,
				user: {
					...theUser,
					weight: weightValue,
				},
			});

			setIsWeightEditing(false);
			showNotification('Weight updated successfully!', 'success');
		} catch (err) {
			console.error('Error updating weight:', err);
			showNotification(`Error: ${err.message}`, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const cancelNameEdit = () => {
		setNewName(theUser?.name || '');
		setIsNameEditing(false);
	};

	const cancelWeightEdit = () => {
		setNewWeight(theUser?.weight?.toString() || '');
		setIsWeightEditing(false);
	};

	return (
		<>
			<Notification
				key={notification.message || 'empty-notification'}
				message={notification.message}
				type={notification.type}
				onClose={() => setNotification({ message: '', type: '' })}
			/>
			<div className="profile-page-shell" style={{ position: 'relative', zIndex: 1 }}>
				<Header profileLayout />
				<main className="profile-page-main" style={profileStyles.profileSection}>
					{isProfileLoading ? (
						<>
							<div style={commonStyle.commonSection}>
								<SectionSkeleton
									headerWidth="30%"
									headerAsideWidth="18%"
									cards={2}
									cardHeight={56}
									cardGap={12}
								/>
							</div>
							<div style={commonStyle.commonSection}>
								<SectionSkeleton
									headerWidth="42%"
									headerAsideWidth="20%"
									cards={3}
									cardHeight={48}
									cardGap={12}
								/>
								<div className="ui-skeleton" style={{ height: '48px', borderRadius: '12px', marginTop: '20px' }}></div>
							</div>
						</>
					) : (
						<>
							<section className="profile-card profile-hero-card">
								<div className="profile-hero-mark" aria-hidden="true">
									<FaDumbbell />
								</div>
								<div className="profile-hero-content">
									<h1>My details</h1>
									<div className="profile-detail-row">
										<FaUser className="profile-detail-icon" aria-hidden="true" />
										<span className="profile-detail-label">Name</span>
										{isNameEditing ? (
											<div className="profile-detail-edit">
												<input
													type="text"
													value={newName}
													onChange={(event) => setNewName(event.target.value)}
													placeholder="Enter a new name"
													className="profile-edit-input"
													disabled={isSubmitting}
												/>
												<button
													type="button"
													className="profile-action-icon profile-action-save"
													onClick={updateName}
													disabled={isSubmitting}
													aria-label="Save name"
												>
													<FaCheck />
												</button>
												<button
													type="button"
													className="profile-action-icon profile-action-cancel"
													onClick={cancelNameEdit}
													disabled={isSubmitting}
													aria-label="Cancel name edit"
												>
													<FaTimes />
												</button>
											</div>
										) : (
											<strong className="profile-detail-value">{theUser?.name || 'Not specified'}</strong>
										)}
									</div>
									<div className="profile-detail-row">
										<FaWeight className="profile-detail-icon" aria-hidden="true" />
										<span className="profile-detail-label">Weight</span>
										{isWeightEditing ? (
											<div className="profile-detail-edit">
												<input
													type="number"
													step="0.1"
													min="1"
													value={newWeight}
													onChange={(event) => setNewWeight(event.target.value)}
													placeholder="Enter weight"
													className="profile-edit-input"
													disabled={isSubmitting}
												/>
												<button
													type="button"
													className="profile-action-icon profile-action-save"
													onClick={updateWeight}
													disabled={isSubmitting}
													aria-label="Save weight"
												>
													<FaCheck />
												</button>
												<button
													type="button"
													className="profile-action-icon profile-action-cancel"
													onClick={cancelWeightEdit}
													disabled={isSubmitting}
													aria-label="Cancel weight edit"
												>
													<FaTimes />
												</button>
											</div>
										) : (
											<strong className="profile-detail-value">
												{theUser?.weight ? `${theUser.weight} kg` : 'Not specified'}
											</strong>
										)}
									</div>
								</div>
								<button
									type="button"
									className="profile-hero-edit"
									onClick={() => {
										setIsNameEditing(true);
										setIsWeightEditing(true);
									}}
									disabled={isSubmitting}
									aria-label="Edit profile details"
								>
									<FaPen aria-hidden="true" />
								</button>
							</section>

							<section className="profile-card">
								<div className="profile-section-heading">
									<span className="profile-section-icon" aria-hidden="true"><FaHome /></span>
									<div>
										<h2>Home page settings</h2>
										<p>Choose what to show on the home page</p>
									</div>
								</div>
								<div className="profile-preference-grid">
									<div className="profile-preference-item">
										<FaCalendarAlt className="profile-preference-icon" aria-hidden="true" />
										<span>Schedule</span>
										<button
											type="button"
											className={`profile-toggle${scheduleState ? ' is-active' : ''}`}
											onClick={toggleSchedule}
											disabled={isSectionPreferenceSaving}
											aria-label={`Turn schedule section ${scheduleState ? 'off' : 'on'}`}
											aria-pressed={scheduleState}
										>
											<span />
										</button>
									</div>
									<div className="profile-preference-item">
										<FaUtensils className="profile-preference-icon" aria-hidden="true" />
										<span>Nutrition</span>
										<button
											type="button"
											className={`profile-toggle${nutritionState ? ' is-active' : ''}`}
											onClick={toggleNutrition}
											disabled={isSectionPreferenceSaving}
											aria-label={`Turn nutrition section ${nutritionState ? 'off' : 'on'}`}
											aria-pressed={nutritionState}
										>
											<span />
										</button>
									</div>
								</div>
							</section>

							<section className="profile-card profile-app-ui-link-card">
								<Link className="profile-app-ui-link" to="/profile/app-ui">
									<span className="profile-section-icon" aria-hidden="true"><FaPalette /></span>
									<span className="profile-app-ui-link-copy">
										<strong>App UI</strong>
										<small>Customize colors, surfaces, text, and navigation</small>
									</span>
									<FaChevronRight className="profile-app-ui-link-arrow" aria-hidden="true" />
								</Link>
							</section>

							<Suspense fallback={null}>
								<ProfileSettings
									onError={(message) => showNotification(`Error: ${message}`, 'error')}
									onSuccess={(message) => showNotification(message, 'success')}
								/>
							</Suspense>
							<button
								type="button"
								className="profile-logout-button"
								onClick={logout}
								disabled={isSubmitting}
							>
								<FaSignOutAlt aria-hidden="true" />
								<span>Log out</span>
							</button>
						</>
					)}
				</main>
				<Footer />
			</div>
			<style>{`
				@keyframes notificationSlideIn {
					from {
						transform: translateX(100%);
						opacity: 0;
					}
					to {
						transform: translateX(0);
						opacity: 1;
					}
				}

				@keyframes notificationSlideOut {
					from {
						transform: translateX(0);
						opacity: 1;
					}
					to {
						transform: translateX(100%);
						opacity: 0;
					}
				}
			`}</style>
		</>
	);
}
