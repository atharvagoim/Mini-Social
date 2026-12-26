import { useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { api } from '../api';
import Brand from '../components/Brand';
import ModeToggle from '../components/ModeToggle';
import OrbitHero from '../components/OrbitHero';
import PasswordField from '../components/PasswordField';
import PillTabs from '../components/PillTabs';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { mode: 'login', label: 'Log in' },
  { mode: 'signup', label: 'Sign up' },
];

/** First screen for visitors: login and signup share one form; signup also asks for a username. */
export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { signIn } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const mismatch = isSignup && form.confirm !== '' && form.confirm !== form.password;
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  const update = (e) => {
    setError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (isSignup && form.password !== form.confirm) return setError("Passwords don't match");
    setBusy(true);
    try {
      // On success the route guard redirects to the feed.
      const { confirm, ...details } = form;
      signIn(await (isSignup ? api.signup(details) : api.login(details)), { isNew: isSignup });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const tryDemo = async () => {
    setError('');
    setDemoBusy(true);
    try {
      signIn(await api.demo());
    } catch (err) {
      setError(err.message);
      setDemoBusy(false);
    }
  };

  return (
    <Box component="main"
      sx={{
        minHeight: '100dvh', display: 'grid', alignItems: 'center', justifyContent: 'center',
        gridTemplateColumns: { xs: 'minmax(0, 360px)', md: 'minmax(0, 460px) 360px' },
        alignContent: 'center', columnGap: 10, rowGap: 2, px: 3, py: 3,
        position: 'relative',
      }}>
      <ModeToggle />
      <Box sx={{ textAlign: 'center' }}>
        <Brand sx={{ display: 'block', mb: 2 }} />
        <Box sx={{ display: { xs: 'block', md: 'none' } }}><OrbitHero size={isSignup ? 'min(44vw, 20dvh, 180px)' : 'min(60vw, 28dvh, 240px)'} /></Box>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}><OrbitHero size="420px" /></Box>
      </Box>

      <Box>
        <Typography variant="h1" align="center" sx={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
          {isSignup ? 'Join your people' : 'Welcome back'}
        </Typography>
        <Typography align="center" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
          {isSignup ? 'Share moments, like and comment.' : 'See what everyone is up to.'}
        </Typography>

        <PillTabs label="Log in or sign up" disabled={busy || demoBusy} onSelect={() => setError('')} sx={{ mb: 2 }}
          tabs={TABS.map((tab) => ({ ...tab, to: `/${tab.mode}`, active: tab.mode === mode }))} />

        <Stack component="form" spacing={1.5} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && (
            <TextField name="username" label="Username" value={form.username} onChange={update}
              required autoComplete="username" helperText="3-20 letters, numbers or underscores" />
          )}
          <TextField name="email" type="email" label="Email" value={form.email} onChange={update}
            required autoComplete="email" />
          <PasswordField name="password" label="Password" value={form.password} onChange={update}
            show={show} onToggle={() => setShow(!show)} autoComplete={isSignup ? 'new-password' : 'current-password'}
            helperText={isSignup ? 'At least 6 characters' : ''} />
          {isSignup && (
            <PasswordField name="confirm" label="Confirm password" value={form.confirm} onChange={update}
              show={show} onToggle={() => setShow(!show)} autoComplete="new-password"
              error={mismatch} helperText={mismatch ? "Passwords don't match" : ''} />
          )}
          <Button type="submit" variant="contained" size="large" loading={busy} disabled={demoBusy}
            sx={{ minHeight: 48, fontSize: 16 }}>
            {isSignup ? 'Create account' : 'Log in'}
          </Button>
        </Stack>

        <Button color="inherit" fullWidth onClick={tryDemo} loading={demoBusy} disabled={busy} sx={{ mt: 1, color: 'error.main' }}>
          Try the demo
        </Button>
      </Box>
    </Box>
  );
}
