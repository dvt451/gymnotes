import React from 'react';
import { FaPalette } from 'react-icons/fa';
import ProfileMainColorSelector from './ProfileMainColorSelector';
import ProfilePasswordSettings from './ProfilePasswordSettings';

export default function ProfileSettings({
	onError,
	onSuccess,
}) {
	return (
		<>
			<section className="profile-card profile-app-ui-card">
				<div className="profile-section-heading">
					<span className="profile-section-icon" aria-hidden="true"><FaPalette /></span>
					<div>
						<h2>App UI</h2>
						<p>Customize the app appearance</p>
					</div>
				</div>
				<div className="profile-app-ui-content">
					<ProfileMainColorSelector />
				</div>
			</section>

			<ProfilePasswordSettings
				onError={onError}
				onSuccess={onSuccess}
			/>
		</>
	);
}
