import React, { useContext } from 'react';
import { FaPalette } from 'react-icons/fa';
import { GlobalContext } from '../../../context/GlobalContext';
import Footer from '../../widgets/Footer';
import Header from '../../widgets/Header';
import { createProfileStyles } from './profileStyles';
import ProfileMainColorSelector from './ProfileMainColorSelector';
import './profilePage.css';

export default function AppUiSettings() {
	const { mainColor } = useContext(GlobalContext);
	const profileStyles = createProfileStyles(mainColor);

	return (
		<div className="profile-page-shell">
			<Header />
			<main className="profile-page-main app-ui-page-main" style={profileStyles.profileSection}>
				<section className="profile-card">
					<div className="profile-section-heading">
						<span className="profile-section-icon" aria-hidden="true"><FaPalette /></span>
						<div>
							<h1>App UI</h1>
							<p>Customize app colors, surfaces, text, and navigation</p>
						</div>
					</div>
					<div className="profile-app-ui-content">
						<ProfileMainColorSelector />
					</div>
				</section>
			</main>
			<Footer />
		</div>
	);
}
