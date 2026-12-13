import React, { useContext } from 'react'
import PrevWeights from './PrevWeights'
import InlineSpinner from '../../../widgets/InlineSpinner'
import { GlobalContext } from '../../../../context/GlobalContext'

export default function PreviousData({
	prevHistoryEntries = [],
	prevWeights,
	prevComment,
	previousDate,
	isPreviousHistoryLoading,
}) {
	const { mainColor } = useContext(GlobalContext);

	if (isPreviousHistoryLoading) {
		return (
			<div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
				<InlineSpinner size={18} thickness={2} color={mainColor || 'var(--green)'} />
			</div>
		);
	}

	return (
		<PrevWeights
			historyEntries={prevHistoryEntries}
			weights={prevWeights}
			previousDate={previousDate}
			prevComment={prevComment}
		/>
	)
}
