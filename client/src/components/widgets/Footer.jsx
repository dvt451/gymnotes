import React, { useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaChartLine, FaRegUser, FaBullseye } from "react-icons/fa";
import { createFooterStyle } from './footerStyle.js'
import { MdHomeFilled } from "react-icons/md";
import { GlobalContext } from '../../context/GlobalContext.jsx';
import { GiMuscleUp } from "react-icons/gi";

export default function Footer() {
	const location = useLocation().pathname;
	const isProfileLocation = location.startsWith('/profile');
	const { mainColor } = useContext(GlobalContext);

	const footerStyle = createFooterStyle(mainColor);

	return (
		<footer style={footerStyle.footer}>
			<div style={footerStyle.footerContainer}>
				<div style={footerStyle.linkList}>
					<Link
						to="/home"
						aria-current={location === '/home' ? 'page' : undefined}
						style={{
							...footerStyle.footerLink,
							...(location === '/home' && footerStyle.footerLinkActive)
						}}
					>
						<MdHomeFilled style={{
							...footerStyle.footerLinkIcon,
							...(location === '/home' && footerStyle.footerLinkActive)
						}} />
						<span style={footerStyle.footerLinkText}>Home</span>
						{location === '/home' && <span aria-hidden="true" style={footerStyle.footerActiveIndicator} />}
					</Link>
					<Link
						to="/progress"
						aria-current={location === '/progress' ? 'page' : undefined}
						style={{
							...footerStyle.footerLink,
							...(location === '/progress' && footerStyle.footerLinkActive)
						}}
					>
						<FaChartLine style={{
							...footerStyle.footerLinkIcon,
							...(location === '/progress' && footerStyle.footerLinkActive)
						}} />
						<span style={footerStyle.footerLinkText}>Progress</span>
						{location === '/progress' && <span aria-hidden="true" style={footerStyle.footerActiveIndicator} />}
					</Link>
					<Link
						to="/exercise-library"
						aria-current={location === '/exercise-library' ? 'page' : undefined}
						style={{
							...footerStyle.footerLink,
							...(location === '/exercise-library' && footerStyle.footerLinkActive)
						}}
					>
						<GiMuscleUp style={{
							...footerStyle.footerLinkIcon,
							...(location === '/exercise-library' && footerStyle.footerLinkActive)
						}} />
						<span style={footerStyle.footerLinkText}>Library</span>
						{location === '/exercise-library' && <span aria-hidden="true" style={footerStyle.footerActiveIndicator} />}
					</Link>
					<Link
						to="/goals"
						aria-current={location === '/goals' ? 'page' : undefined}
						style={{
							...footerStyle.footerLink,
							...(location === '/goals' && footerStyle.footerLinkActive)
						}}
					>
						<FaBullseye style={{
							...footerStyle.footerLinkIcon,
							...(location === '/goals' && footerStyle.footerLinkActive)
						}} />
						<span style={footerStyle.footerLinkText}>Goals</span>
						{location === '/goals' && <span aria-hidden="true" style={footerStyle.footerActiveIndicator} />}
					</Link>
					<Link
						to="/profile"
						aria-current={isProfileLocation ? 'page' : undefined}
						style={{
							...footerStyle.footerLink,
							...(isProfileLocation && footerStyle.footerLinkActive)
						}}
					>
						<FaRegUser style={{
							...footerStyle.footerLinkIcon,
							...(isProfileLocation && footerStyle.footerLinkActive)
						}} />
						<span style={footerStyle.footerLinkText}>Profile</span>
						{isProfileLocation && <span aria-hidden="true" style={footerStyle.footerActiveIndicator} />}
					</Link>
				</div>
			</div>
		</footer>
	)
}
