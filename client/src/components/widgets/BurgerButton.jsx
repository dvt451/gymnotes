import React, { useContext } from 'react'
import { style } from './burgerMenuStyle'
import { GlobalContext } from '../../context/GlobalContext';
export default function BurgerButton({ buttonRef }) {
	const { showBurgerMenu, setShowBurgerMenu } = useContext(GlobalContext);

	return (
		<button
			type="button"
			ref={buttonRef}
			style={style.burgerButton}
			onClick={() => setShowBurgerMenu(!showBurgerMenu)}
			aria-label={showBurgerMenu ? 'Close menu' : 'Open menu'}
			aria-expanded={showBurgerMenu}
			aria-controls="main-navigation"
		>
			<span style={style.burgerButtonLine} aria-hidden="true"></span>
			<span style={style.burgerButtonLine} aria-hidden="true"></span>
			<span style={style.burgerButtonLine} aria-hidden="true"></span>
		</button>
	)
}
