import React, { useContext, useSyncExternalStore } from 'react';
import { createCommonStyle, toRem } from '../../../styles/commonStyle';
import { GlobalContext } from '../../../context/GlobalContext';
import MuscleGroupProgressBarsSection from './MuscleGroupProgressBarsSection';
import ProgressEllipseVisual from './ProgressEllipseVisual';
import ProgressStatItem from './ProgressStatItem';
import { formatDate } from './progressUtils';

const TABLET_MEDIA_QUERY = '(max-width: 1024px)';

const subscribeToTabletLayout = (callback) => {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
		return () => {};
	}

	const mediaQuery = window.matchMedia(TABLET_MEDIA_QUERY);
	if (typeof mediaQuery.addEventListener === 'function') {
		mediaQuery.addEventListener('change', callback);
		return () => mediaQuery.removeEventListener('change', callback);
	}

	mediaQuery.addListener(callback);
	return () => mediaQuery.removeListener(callback);
};

const getTabletLayout = () =>
	typeof window !== 'undefined' &&
	typeof window.matchMedia === 'function' &&
	window.matchMedia(TABLET_MEDIA_QUERY).matches;

const getServerTabletLayout = () => false;

export default function OverallProgressSection({
	overall,
	period,
	startDate,
	endDate,
	progressStyles,
	muscleGroups,
}) {
	const isTabletLayout = useSyncExternalStore(
		subscribeToTabletLayout,
		getTabletLayout,
		getServerTabletLayout
	);
	const { mainColor } = useContext(GlobalContext);
	const commonStyle = createCommonStyle(mainColor);
	const ringSize = isTabletLayout ? 120 : 180;
	const ringStroke = isTabletLayout ? 12 : 18;

	return (
		<section style={progressStyles.card}>
			<div style={progressStyles.overallHeading}>
				<h2 style={{ ...commonStyle.title, fontSize: toRem(16) }}>
					Overall statistics
				</h2>
				<p style={{ ...progressStyles.subtitle, fontSize: toRem(14) }}>
					From {formatDate(startDate || period.firstDate)} to {formatDate(endDate || period.lastDate)}
				</p>
			</div>
			<div style={progressStyles.overallVisualBlock}>
				<ProgressEllipseVisual
					progressPercent={overall?.progressPercent}
					progressStyles={progressStyles}
					label="Overall"
					size={ringSize}
					stroke={ringStroke}
					valueFontSize={isTabletLayout ? 18 : 26}
					labelFontSize={isTabletLayout ? 10 : 14}
				/>
				<MuscleGroupProgressBarsSection
					muscleGroups={muscleGroups}
					progressStyles={progressStyles}
				/>
			</div>
			<div style={progressStyles.statsGrid}>
				<ProgressStatItem label="Training days" value={period.trainingDays} styles={progressStyles} />
				<ProgressStatItem label="Calendar days" value={period.calendarDays} styles={progressStyles} />
				<ProgressStatItem label="Training plans" value={period.trainingFiles} styles={progressStyles} />
				<ProgressStatItem label="Exercises tracked" value={period.trackedExercises} styles={progressStyles} />
			</div>
		</section>
	);
}
