import React, { useContext, useState } from 'react'
import { FaArrowDown, FaArrowUp, FaPen, FaTrash } from 'react-icons/fa'
import { GlobalContext } from '../../../../../context/GlobalContext';
import { createTemplatesStyles } from '../TemplatesStyles';

export default function EditExerciseList({
	editingExercises,
	removeExerciseFromEditing,
	moveExerciseInEditingList,
	title = 'Exercises in template',
	emptyMessage = 'Add exercises from the library to build this template.',
}) {
	const { mainColor } = useContext(GlobalContext);
	const templatesStyles = createTemplatesStyles(mainColor);
	const [isReordering, setIsReordering] = useState(false)

	return (
		<section style={templatesStyles.templateExerciseList}>
			<div style={templatesStyles.templateExerciseListHeader}>
				<div style={{ minWidth: 0 }}>
					<h3 style={templatesStyles.modalSectionTitle}>{title}</h3>
					<span style={{ ...templatesStyles.modalEyebrow, display: 'block', marginTop: '3px' }}>
						{editingExercises.length} {editingExercises.length === 1 ? 'exercise' : 'exercises'}
					</span>
				</div>
				<button
					type="button"
					style={{
						...templatesStyles.editButton,
						...(isReordering && templatesStyles.editButtonEditing)
					}}
					onClick={() => setIsReordering((current) => !current)}
					aria-pressed={isReordering}
				>
					{isReordering ? 'Done' : 'Reorder'}
					<FaPen style={{ marginLeft: '5px' }} />
				</button>
			</div>
			{editingExercises.length > 0 ? (
				<div style={{ display: 'grid', gap: '8px' }}>
					{editingExercises.map((exercise, index) => (
						<div key={`${exercise}_${index}`} style={templatesStyles.templateExerciseRow}>
							<span style={templatesStyles.templateExerciseIndex}>{index + 1}</span>
							<span style={templatesStyles.templateExerciseName}>{exercise}</span>
							<div style={templatesStyles.templateExerciseActions}>
								{isReordering ? (
									<>
										<button
											type="button"
											style={{
												...templatesStyles.templateExerciseAction,
												...(index === editingExercises.length - 1 && { opacity: 0.45 }),
											}}
											onClick={() => moveExerciseInEditingList(index, 1)}
											disabled={index === editingExercises.length - 1}
											aria-label={`Move ${exercise} down`}
										>
											<FaArrowDown aria-hidden="true" />
										</button>
										<button
											type="button"
											style={{
												...templatesStyles.templateExerciseAction,
												...(index === 0 && { opacity: 0.45 }),
											}}
											onClick={() => moveExerciseInEditingList(index, -1)}
											disabled={index === 0}
											aria-label={`Move ${exercise} up`}
										>
											<FaArrowUp aria-hidden="true" />
										</button>
									</>
								) : (
									<button
										type="button"
										style={{
											...templatesStyles.templateExerciseAction,
											...templatesStyles.templateExerciseActionDanger,
										}}
										onClick={() => removeExerciseFromEditing(exercise)}
										aria-label={`Remove ${exercise}`}
									>
										<FaTrash aria-hidden="true" />
									</button>
								)}
							</div>
						</div>
					))}
				</div>
			) : (
				<p style={templatesStyles.modalEmptyState}>{emptyMessage}</p>
			)}
		</section>
	)
}
