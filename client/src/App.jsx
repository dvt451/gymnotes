import React, { lazy, Suspense, useContext } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider';
// import GlobalStyles from './styles/GlobalStyles';
// import './scss/style.scss';
import './styles/style.css';
import Login from './components/pages/Log/Login';
import { GlobalProvider } from './context/GlobalProvider';
import AppLoadingScreen from './components/widgets/Loading/AppLoadingScreen';
import { AuthContext } from './context/AuthContext';

const Home = lazy(() => import('./components/pages/Home/Home'));
const Register = lazy(() => import('./components/pages/Log/Register'));
const ForgotPassword = lazy(() => import('./components/pages/Log/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/pages/Log/ResetPassword'));
const DateList = lazy(() => import('./components/pages/DateList/DateList'));
const Exercises = lazy(() => import('./components/pages/Exercises/Exercises'));
const ExerciseLibrary = lazy(() => import('./components/pages/exerciseLibrary/ExerciseLibrary'));
const Goals = lazy(() => import('./components/pages/Goals/Goals'));
const Progress = lazy(() => import('./components/pages/Progress/Progress'));
const Support = lazy(() => import('./components/pages/Support/Support'));
const Notifications = lazy(() => import('./components/pages/Notifications/Notifications'));
const Profile = lazy(() => import('./components/pages/profile/Profile'));
const AppUiSettings = lazy(() => import('./components/pages/profile/AppUiSettings'));

function AppRoutes() {
	const { isBootstrapping, userToken } = useContext(AuthContext);
	const requireAuth = (element) =>
		userToken ? element : <Navigate to='/' replace />;

	if (isBootstrapping) {
		return <AppLoadingScreen />;
	}

	return (
		<Suspense fallback={<AppLoadingScreen />}>
			<Routes>
				<Route element={<Login />} path='/' />
				<Route element={requireAuth(<Home />)} path='/home' />
				<Route element={requireAuth(<Profile />)} path='/profile' />
				<Route element={requireAuth(<AppUiSettings />)} path='/profile/app-ui' />
				<Route element={<Register />} path='/register' />
				<Route element={<ForgotPassword />} path='/forgot-password' />
				<Route element={<ResetPassword />} path='/reset-password/:token' />
				<Route element={requireAuth(<DateList />)} path='/date-list/:trainingId' />
				<Route element={requireAuth(<Exercises />)} path='/exercises/:trainingId/:date' />
				<Route element={requireAuth(<ExerciseLibrary />)} path='/exercise-library' />
				<Route element={requireAuth(<Progress />)} path='/progress' />
				<Route element={requireAuth(<Goals />)} path='/goals' />
				<Route element={requireAuth(<Support />)} path='/support' />
				<Route element={requireAuth(<Notifications />)} path='/notifications' />
			</Routes>
		</Suspense>
	);
}

function App() {

	return (
		
		<div className="wrapper">
			{/* <GlobalStyles /> */}
			<div className="app-content-layer" style={{
				maxWidth: '1200px',
				margin: '0 auto',
				height: '100%',
				width: '100%',
				display: 'flex',
				flexDirection: 'column',
			}}>
				<BrowserRouter>
					<AuthProvider>
						<GlobalProvider>
							<AppRoutes />
						</GlobalProvider>
					</AuthProvider>
				</BrowserRouter>
			</div>
		</div >
	);
}

export default App;
