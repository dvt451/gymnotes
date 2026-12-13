import React, { useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Header from '../../widgets/Header';
import Footer from '../../widgets/Footer';
import { AuthContext } from '../../../context/AuthContext';
import { GlobalContext } from '../../../context/GlobalContext';
import { createCommonStyle } from '../../../styles/commonStyle';
import { createProgressStyles } from './ProgressStyles';
import OverallProgressSection from './OverallProgressSection';
import ExerciseStatisticsSection from './ExerciseStatisticsSection';
import MuscleGroupStatisticsSection from './MuscleGroupStatisticsSection';
import ProgressDateRangeSection from './ProgressDateRangeSection';
import SectionSkeleton from '../../widgets/Loading/SectionSkeleton';
import DatePickerModal from '../DateList/DatePickerModal';


export default function Progress() {
	const { BASE_URL, getToken } = useContext(AuthContext);
	const { mainColor } = useContext(GlobalContext);
	const [progress, setProgress] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const [activeSection, setActiveSection] = useState('overall');
	const [datePickerVisible, setDatePickerVisible] = useState(false);
	const [datePickerMode, setDatePickerMode] = useState('start');
	const [selectedStartDate, setSelectedStartDate] = useState('');
	const [selectedEndDate, setSelectedEndDate] = useState('');
	const [appliedStartDate, setAppliedStartDate] = useState('');
	const [appliedEndDate, setAppliedEndDate] = useState('');
	const [pickerError, setPickerError] = useState('');
	const requestRef = useRef(0);

	const commonStyle = createCommonStyle(mainColor);
	const progressStyles = useMemo(() => createProgressStyles(mainColor), [mainColor]);

	const formatDateValue = (value) => {
		if (!value) return '';
		const date = value instanceof Date ? value : new Date(value);
		const year = date.getFullYear();
		const month = `${date.getMonth() + 1}`.padStart(2, '0');
		const day = `${date.getDate()}`.padStart(2, '0');
		return `${year}-${month}-${day}`;
	};

	const loadProgress = useCallback((startDate, endDate) => {
		const requestId = ++requestRef.current;
		let isCancelled = false;

		const runLoad = async () => {
			setIsLoading(true);
			setError('');

			try {
				const token = getToken?.();
				const params = new URLSearchParams();
				if (startDate) params.set('startDate', startDate);
				if (endDate) params.set('endDate', endDate);

				const response = await fetch(`${BASE_URL}/api/progress${params.toString() ? `?${params.toString()}` : ''}`, {
					headers: {
						Authorization: `Bearer ${token}`,
					},
				});

				if (!response.ok) {
					throw new Error('Failed to load progress statistics');
				}

				const data = await response.json();
				if (!isCancelled && requestRef.current === requestId) {
					setProgress(data);
				}
			} catch (err) {
				if (!isCancelled && requestRef.current === requestId) {
					setError(err.message || 'Failed to load progress statistics');
				}
			} finally {
				if (!isCancelled && requestRef.current === requestId) {
					setIsLoading(false);
				}
			}
		};

		runLoad();

		return () => {
			isCancelled = true;
		};
	}, [BASE_URL, getToken]);

	useEffect(() => {
		return loadProgress(appliedStartDate, appliedEndDate);
	}, [loadProgress, appliedStartDate, appliedEndDate]);

	const openDatePicker = (mode) => {
		setDatePickerMode(mode);
		setPickerError('');
		setDatePickerVisible(true);
	};

	const handleDateSelect = (date) => {
		const normalizedDate = formatDateValue(date);
		if (datePickerMode === 'start') {
			if (selectedEndDate && normalizedDate && normalizedDate > selectedEndDate) {
				setPickerError('Start date cannot be after end date');
				return;
			}
			setSelectedStartDate(normalizedDate);
		} else {
			if (selectedStartDate && normalizedDate && normalizedDate < selectedStartDate) {
				setPickerError('End date cannot be before start date');
				return;
			}
			setSelectedEndDate(normalizedDate);
		}
	};

	const handlePickerAdd = () => {
		setDatePickerVisible(false);
		setPickerError('');
	};

	const handleApplyRange = () => {
		if (selectedStartDate && selectedEndDate && selectedStartDate > selectedEndDate) {
			setPickerError('Start date cannot be after end date');
			return;
		}
		setAppliedStartDate(selectedStartDate);
		setAppliedEndDate(selectedEndDate);
		setPickerError('');
	};

	const handleResetRange = () => {
		setSelectedStartDate('');
		setSelectedEndDate('');
		setAppliedStartDate('');
		setAppliedEndDate('');
		setPickerError('');
	};

	const handleQuickRange = (dayCount) => {
		const endDateValue = formatDateValue(period?.lastDate || new Date());
		const endDate = new Date(`${endDateValue}T00:00:00`);
		if (Number.isNaN(endDate.getTime())) {
			setPickerError('Unable to determine the end date for this range');
			return;
		}

		const startDate = new Date(endDate);
		startDate.setDate(startDate.getDate() - dayCount + 1);
		const startDateValue = formatDateValue(startDate);
		setSelectedStartDate(startDateValue);
		setSelectedEndDate(endDateValue);
		setAppliedStartDate(startDateValue);
		setAppliedEndDate(endDateValue);
		setPickerError('');
	};

	const period = progress?.period;
	const overall = progress?.overall;
	const muscleGroups = progress?.muscleGroups || [];
	const exercises = progress?.exercises || [];

	return (
		<>
			<div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
				<Header />
				<main style={progressStyles.main}>
					<section style={progressStyles.section}>
						<div style={progressStyles.viewTabs} role="group" aria-label="Progress sections">
							<button
								type="button"
								aria-pressed={activeSection === 'overall'}
								onClick={() => setActiveSection('overall')}
								style={{
									...progressStyles.viewTab,
									...(activeSection === 'overall' ? progressStyles.viewTabActive : {}),
								}}
							>
								Overall statistics
							</button>
							<button
								type="button"
								aria-pressed={activeSection === 'exercises'}
								onClick={() => setActiveSection('exercises')}
								style={{
									...progressStyles.viewTab,
									...(activeSection === 'exercises' ? progressStyles.viewTabActive : {}),
								}}
							>
								Exercise list
							</button>
						</div>
						{activeSection === 'overall' && (
							<ProgressDateRangeSection
								appliedEndDate={appliedEndDate}
								appliedStartDate={appliedStartDate}
								commonStyle={commonStyle}
								firstCountedDate={period?.firstDate}
								lastCountedDate={period?.lastDate}
								onApplyRange={handleApplyRange}
								onOpenDatePicker={openDatePicker}
								onResetRange={handleResetRange}
								onSelectQuickRange={handleQuickRange}
								pickerError={pickerError}
								progressStyles={progressStyles}
								selectedEndDate={selectedEndDate}
								selectedStartDate={selectedStartDate}
							/>
						)}
						{isLoading ? (
							activeSection === 'overall' ? (
								<>
									<div style={progressStyles.card}>
										<SectionSkeleton
											showHeader={false}
											lines={2}
											lineHeight={24}
											lineGap={12}
										/>
										<div
											style={{
												display: 'grid',
												gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
												gap: '18px',
												alignItems: 'start',
											}}
										>
											<div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
												<div
													className="ui-skeleton"
													style={{ width: '220px', height: '220px', borderRadius: '50%', alignSelf: 'center' }}
												></div>
												<SectionSkeleton
													showHeader={false}
													cards={4}
													cardHeight={16}
													cardGap={10}
												/>
											</div>
											<SectionSkeleton
												showHeader={false}
												cards={4}
												columns={2}
												cardHeight={92}
												cardGap={10}
											/>
										</div>
									</div>
									<div style={progressStyles.section}>
										<div style={{ ...progressStyles.exerciseGroupCard, ...progressStyles.titleHeader }}>
											<SectionSkeleton
												showHeader={false}
												lines={1}
												lineHeight={24}
											/>
										</div>
										<SectionSkeleton
											showHeader={false}
											cards={3}
											cardHeight={132}
											cardGap={12}
										/>
									</div>
								</>
							) : (
								<div style={progressStyles.section}>
									<div style={{ ...progressStyles.exerciseGroupCard, ...progressStyles.titleHeader }}>
										<SectionSkeleton
											showHeader={false}
											lines={1}
											lineHeight={24}
										/>
									</div>
									<SectionSkeleton
										showHeader={false}
										cards={3}
										columns={3}
										cardHeight={170}
										cardGap={12}
									/>
								</div>
							)
						) : error ? (
							<div style={progressStyles.statusCard}>
								<p style={progressStyles.statusText}>{error}</p>
							</div>
						) : !period?.trackedExercises ? (
							<div style={progressStyles.statusCard}>
								<p style={progressStyles.statusText}>
									Add training days with weights to see your progress statistics.
								</p>
							</div>
						) : (
							activeSection === 'overall' ? (
								<>
									<OverallProgressSection
										overall={overall}
										period={period}
										startDate={appliedStartDate || period.firstDate}
										endDate={appliedEndDate || period.lastDate}
										progressStyles={progressStyles}
										muscleGroups={muscleGroups}
									/>
									<MuscleGroupStatisticsSection
										muscleGroups={muscleGroups}
										progressStyles={progressStyles}
									/>
								</>
							) : (
								<ExerciseStatisticsSection
									commonStyle={commonStyle}
									exercises={exercises}
									progressStyles={progressStyles}
								/>
							)
						)}
						<DatePickerModal
							visible={datePickerVisible}
							selectedDate={
								datePickerMode === 'start'
									? (selectedStartDate ? new Date(`${selectedStartDate}T00:00:00`) : null)
									: (selectedEndDate ? new Date(`${selectedEndDate}T00:00:00`) : null)
							}
							onSelect={handleDateSelect}
							onClose={() => {
								setDatePickerVisible(false);
								setPickerError('');
							}}
							onAdd={handlePickerAdd}
							error={pickerError}
							title={datePickerMode === 'start' ? 'Select start date' : 'Select end date'}
							buttonText="Select"
						/>
					</section>
				</main >
				<Footer />
			</div >
		</>
	);
}
