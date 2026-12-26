import { useRef } from 'react';
import { Box, Button } from '@mui/material';
import { api } from '../api';

const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

/**
 * Follow / Following toggle. Optimistic: `onChange(isFollowing)` runs first, then again with the
 * server's profile as a second argument, or with the old value if the request failed.
 */
export default function FollowButton({ username, following, onChange, onError, fullWidth = false }) {
  const busy = useRef(false);

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    const next = !following;
    onChange(next);
    try {
      const { user } = await api.setFollow(username, next);
      onChange(user.isFollowing, user);
    } catch (err) {
      onChange(!next);
      onError?.(err.message);
    } finally {
      busy.current = false;
    }
  };

  return (
    <Button onClick={toggle} fullWidth={fullWidth} size="small" variant="text"
      sx={{
        px: 1.75, minHeight: 30, minWidth: 0, fontSize: 13, lineHeight: 1.2, flexShrink: 0, borderRadius: 999,
        color: '#4884f4', border: '1.5px solid #4884f4', bgcolor: 'transparent',
        '&:hover': { bgcolor: 'rgba(72, 132, 244, 0.1)' },
      }}>
      {following ? 'Following' : 'Follow'}
      <Box component="span" sx={hidden}> {username}</Box>
    </Button>
  );
}
