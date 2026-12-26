import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, IconButton, Stack, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/format';
import HashtagText from './HashtagText';
import UserAvatar from './UserAvatar';

export default function CommentSection({ comments, canComment, onAdd }) {
  const { user } = useAuth();
  const [text, setText] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText('');
    // Give the text back if saving failed.
    if (!(await onAdd(value))) setText((current) => current || value);
  };

  return (
    <Stack className="comments-in" spacing={1.5} sx={{ px: 2, pb: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
      {comments.length === 0 && (
        <Typography variant="body2" color="text.secondary">No comments yet.</Typography>
      )}
      {comments.map((c) => (
        <Stack key={c.id} direction="row" spacing={1} sx={{ opacity: c.pending ? 0.6 : 1 }}>
          <UserAvatar username={c.username} src={user?.username === c.username ? user.avatarUrl : c.avatarUrl} size={28} />
          <Box sx={{ bgcolor: 'background.default', borderRadius: 1, px: 1.5, py: 0.75, minWidth: 0 }}>
            <Typography variant="subtitle2">
              <Box component={RouterLink} to={`/u/${encodeURIComponent(c.username)}`}
                sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                {c.username}
              </Box>{' '}
              <Typography component="span" variant="caption" color="text.secondary">{timeAgo(c.createdAt)}</Typography>
            </Typography>
            <Typography variant="body2" className="user-text"><HashtagText>{c.text}</HashtagText></Typography>
          </Box>
        </Stack>
      ))}

      {canComment && (
        <Stack component="form" direction="row" spacing={1} onSubmit={submit}>
          <TextField value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment"
            size="small" fullWidth slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'Comment' } }} />
          <IconButton type="submit" color="primary" disabled={!text.trim()} aria-label="Send comment">
            <SendIcon />
          </IconButton>
        </Stack>
      )}
    </Stack>
  );
}
