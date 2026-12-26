import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress, Divider, IconButton, ListItemIcon, Menu, MenuItem, Snackbar } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import MenuIcon from '@mui/icons-material/MenuRounded';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useColorMode } from '../context/ColorModeContext';

const MAX_BYTES = 5 * 1024 * 1024;

/** Menu button in the header; opens a menu with your profile, photo options and log out. */
export default function ProfilePhotoButton() {
  const { user, updateUser, signOut } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const [anchor, setAnchor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const fileInput = useRef(null);
  const navigate = useNavigate();

  const save = async (request, done) => {
    setBusy(true);
    try {
      updateUser((await request()).user);
      setToast(done);
    } catch (err) {
      setToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pick = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (file.size > MAX_BYTES) return setToast('Image must be under 5 MB');
    const form = new FormData();
    form.append('avatar', file);
    save(() => api.setAvatar(form), 'Profile photo updated');
  };

  const choose = () => {
    setAnchor(null);
    fileInput.current.click();
  };

  const remove = () => {
    setAnchor(null);
    save(api.removeAvatar, 'Profile photo removed');
  };

  return (
    <>
      <IconButton onClick={(e) => setAnchor(e.currentTarget)} disabled={busy} aria-label="Account menu"
        aria-haspopup="menu" aria-expanded={Boolean(anchor)} color="inherit">
        {busy ? <CircularProgress size={24} aria-label="Uploading" color="inherit" /> : <MenuIcon />}
      </IconButton>
      <input ref={fileInput} type="file" hidden accept="image/jpeg,image/png,image/gif,image/webp" onChange={pick}
        aria-label="Choose profile photo" />
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: '18px', mt: 1, minWidth: 200 } } }}>
        <MenuItem onClick={() => { setAnchor(null); navigate(`/u/${encodeURIComponent(user.username)}`); }} sx={{ minHeight: 44 }}>
          <ListItemIcon><PersonOutlinedIcon fontSize="small" /></ListItemIcon>
          My profile
        </MenuItem>
        {/* The demo account is shared, so its photo stays fixed. */}
        {!user.isDemo && (
          <MenuItem onClick={choose} sx={{ minHeight: 44 }}>
            <ListItemIcon><PhotoCameraOutlinedIcon fontSize="small" /></ListItemIcon>
            {user.avatarUrl ? 'Change photo' : 'Upload photo'}
          </MenuItem>
        )}
        {!user.isDemo && user.avatarUrl && (
          <MenuItem onClick={remove} sx={{ minHeight: 44, color: 'error.main' }}>
            <ListItemIcon><DeleteOutlineIcon fontSize="small" color="error" /></ListItemIcon>
            Remove photo
          </MenuItem>
        )}
        <MenuItem onClick={() => { setAnchor(null); toggleMode(); }} sx={{ minHeight: 44 }}>
          <ListItemIcon>{mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
          {mode === 'dark' ? 'Light mode' : 'Dark mode'}
        </MenuItem>
        <Divider />
        {/* Signing out sends the visitor to the login page. */}
        <MenuItem onClick={signOut} sx={{ minHeight: 44 }}>
          <ListItemIcon>{user.isDemo ? <LoginIcon fontSize="small" /> : <LogoutIcon fontSize="small" />}</ListItemIcon>
          {user.isDemo ? 'Log in' : 'Log out'}
        </MenuItem>
      </Menu>
      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast('')} message={toast}
        sx={{ bottom: { xs: 96, sm: 96 } }} />
    </>
  );
}
