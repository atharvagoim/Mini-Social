import MonoTheme from './components/MonoTheme';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import SinglePost from './pages/SinglePost';
import Welcome from './pages/Welcome';

export default function App() {
  const { user, isNew } = useAuth();
  const guestOnly = (page) => (user ? <Navigate to={isNew ? '/welcome' : '/'} replace /> : page);

  return (
    <Routes>
      {/* Visitors start at login, or try the demo account from there. */}
      <Route path="/" element={user ? <Feed /> : <Navigate to="/login" replace />} />
      <Route path="/u/:username" element={user ? <Profile /> : <Navigate to="/login" replace />} />
      <Route path="/p/:id" element={<SinglePost />} />
      <Route path="/welcome" element={user ? <MonoTheme><Welcome /></MonoTheme> : <Navigate to="/login" replace />} />
      <Route path="/login" element={guestOnly(<MonoTheme><AuthPage key="auth" mode="login" /></MonoTheme>)} />
      <Route path="/signup" element={guestOnly(<MonoTheme><AuthPage key="auth" mode="signup" /></MonoTheme>)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
