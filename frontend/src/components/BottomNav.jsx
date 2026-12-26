import { useNavigate } from 'react-router-dom';
import { IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

/** Floating glass "new post" button. Without `onNewPost` it goes to the feed and opens the composer there. */
export default function BottomNav({ onNewPost }) {
  const navigate = useNavigate();

  const newPost = onNewPost ?? (() => navigate('/', { state: { compose: true } }));

  return (
    <IconButton onClick={newPost} aria-label="New post"
      sx={{
        position: 'fixed', zIndex: 'appBar',
        // Right side of the screen on phones; lined up with the post column on wide screens.
        right: 'max(20px, calc(50% - 276px))',
        bottom: 'calc(16px + env(safe-area-inset-bottom))', width: 48, height: 48,
        color: 'text.primary',
        bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(60, 60, 64, 0.45)' : 'rgba(255, 255, 255, 0.35)'),
        backdropFilter: 'blur(14px) saturate(180%)',
        WebkitBackdropFilter: 'blur(14px) saturate(180%)',
        border: '1px solid',
        borderColor: (t) => (t.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.65)'),
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        '&:hover': { bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(80, 80, 84, 0.6)' : 'rgba(255, 255, 255, 0.55)') },
      }}>
      <AddIcon />
    </IconButton>
  );
}
