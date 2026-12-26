import { IconButton, InputAdornment, TextField } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';

/** Password input with a show/hide button. The parent owns `show` so two fields can share it. */
export default function PasswordField({ show, onToggle, ...props }) {
  return (
    <TextField {...props} type={show ? 'text' : 'password'} required
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={onToggle} edge="end" aria-label="Show password" aria-pressed={show}>
                {show ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }} />
  );
}
