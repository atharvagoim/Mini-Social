import { IconButton } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import { useColorMode } from '../context/ColorModeContext';

/** Light / dark switch for screens without the account menu. */
export default function ModeToggle() {
  const { mode, toggleMode } = useColorMode();
  return (
    <IconButton onClick={toggleMode} aria-label={mode === 'dark' ? 'Light mode' : 'Dark mode'}
      sx={{ position: 'absolute', top: 12, right: 12 }}>
      {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  );
}
