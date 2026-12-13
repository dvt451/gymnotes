import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getToken } from '../utils/getToken';
import {
	DEFAULT_MUSCLE_GROUP,
	buildMuscleGroupList,
	normalizeExerciseMuscleGroup,
} from '../pages/exerciseLibrary/muscleGroups';
import Select from './Select.jsx';

export default function MuscleGroupSelect({
	value = DEFAULT_MUSCLE_GROUP,
	onChange,
	style,
	styles,
	disabled = false,
	options,
}) {
	const { BASE_URL } = useContext(AuthContext);
	const [loadedOptions, setLoadedOptions] = useState([]);
	const providedOptions = Array.isArray(options) && options.length > 0;
	const muscleGroupOptions = useMemo(
		() => buildMuscleGroupList(providedOptions ? options : loadedOptions),
		[loadedOptions, options, providedOptions]
	);

	useEffect(() => {
		if (providedOptions) return undefined;

		let isMounted = true;

		const loadMuscleGroups = async () => {
			try {
				const token = getToken();
				if (!token) return;

				const response = await fetch(`${BASE_URL}/api/exercise-library/muscle-groups`, {
					headers: {
						Authorization: `Bearer ${token}`,
					},
				});

				if (!response.ok) return;

				const data = await response.json();
				if (isMounted) {
					setLoadedOptions(buildMuscleGroupList(data?.muscleGroups || []));
				}
			} catch (error) {
				console.error('Unable to load muscle groups:', error);
				if (isMounted) {
					setLoadedOptions(buildMuscleGroupList([]));
				}
			}
		};

		loadMuscleGroups();

		return () => {
			isMounted = false;
		};
	}, [BASE_URL, options, providedOptions]);

	const selectOptions = useMemo(
		() => buildMuscleGroupList([...muscleGroupOptions, value]),
		[muscleGroupOptions, value]
	);

	return (
		<Select
			options={selectOptions}
			value={normalizeExerciseMuscleGroup(value, selectOptions)}
			onChange={onChange}
			style={style}
			styles={styles}
			disabled={disabled}
		/>
	);
}
