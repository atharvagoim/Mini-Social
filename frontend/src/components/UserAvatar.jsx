import { Avatar } from '@mui/material';

const COLORS = ['#1976d2', '#7b1fa2', '#c2185b', '#00796b', '#c43e00', '#455a64'];

/** Profile photo, or an initial on a stable colour per username. */
export default function UserAvatar({ username, src, size = 40, sx }) {
  const hash = [...username].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const color = COLORS[hash % COLORS.length];
  return (
    <Avatar src={src || undefined} alt={src ? username : undefined} sx={{ width: size, height: size, fontSize: size * 0.45, fontWeight: 600, bgcolor: color, ...sx }}>
      {username[0].toUpperCase()}
    </Avatar>
  );
}
