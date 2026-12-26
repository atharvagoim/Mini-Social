import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { api } from '../api';
import Brand from '../components/Brand';
import UserAvatar from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';

const MAX_BYTES = 5 * 1024 * 1024;

/** Shown once after signup: add a profile photo, or skip. */
export default function Welcome() {
  const { user, updateUser, finishWelcome } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const done = () => {
    finishWelcome();
    navigate('/', { replace: true });
  };

  const pick = (e) => {
    const next = e.target.files[0];
    e.target.value = '';
    if (!next) return;
    if (next.size > MAX_BYTES) return setError('Image must be under 5 MB');
    setError('');
    setFile(next);
  };

  const save = async () => {
    const form = new FormData();
    form.append('avatar', file);
    setBusy(true);
    setError('');
    try {
      updateUser((await api.setAvatar(form)).user);
      done();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const choose = () => fileInput.current.click();

  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', px: 3, py: 3 }}>
      <Stack spacing={2} sx={{ width: 1, maxWidth: 360, alignItems: 'center', textAlign: 'center' }}>
        <Brand />
        <Typography variant="h1" sx={{ fontSize: 28, fontWeight: 700 }}>Add a profile photo</Typography>
        <Typography color="text.secondary">So people can recognise you. You can change it later.</Typography>
        <UserAvatar username={user.username} src={preview} size={128} />
        <input ref={fileInput} type="file" hidden accept="image/jpeg,image/png,image/gif,image/webp" onChange={pick}
          aria-label="Choose profile photo" />
        {error && <Alert severity="error" sx={{ width: 1 }}>{error}</Alert>}
        {file ? (
          <>
            <Button variant="contained" size="large" fullWidth onClick={save} loading={busy}>Save and continue</Button>
            <Button onClick={choose} disabled={busy}>Choose another</Button>
          </>
        ) : (
          <Button variant="contained" size="large" fullWidth onClick={choose}>Choose photo</Button>
        )}
        <Button onClick={done} disabled={busy} sx={{ color: 'text.secondary' }}>Skip for now</Button>
      </Stack>
    </Box>
  );
}
