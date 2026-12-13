import React from 'react';
import ProfilePasswordSettings from './ProfilePasswordSettings';

export default function ProfileSettings({
	onError,
	onSuccess,
}) {
	return (
		<ProfilePasswordSettings
			onError={onError}
			onSuccess={onSuccess}
		/>
	);
}
