import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, ButtonBase, Card, IconButton, Popover, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EmojiIcon from '@mui/icons-material/SentimentSatisfiedAltRounded';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import UserAvatar from './UserAvatar';

const MAX_BYTES = 5 * 1024 * 1024;

const EMOJIS = ['😀', '😂', '😍', '🥳', '😎', '🤔', '😢', '😡', '👍', '👏', '🙏', '🔥', '✨', '🎉', '❤️', '🌸'];

/**
 * Composer card at the top of the feed: text, image, or both.
 * Setting `focus` scrolls here and puts the cursor in the box; `onFocused` then clears it.
 */
export default function CreatePost({ focus, onFocused, onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const fileInput = useRef(null);
  const textInput = useRef(null);

  useEffect(() => {
    if (!focus) return;
    textInput.current.scrollIntoView({ block: 'center' });
    textInput.current.focus({ preventScroll: true });
    onFocused();
  }, [focus, onFocused]);

  // Goes where the cursor is, within the length limit.
  const addEmoji = (emoji) => {
    const { selectionStart, selectionEnd } = textInput.current;
    const next = text.slice(0, selectionStart) + emoji + text.slice(selectionEnd);
    if (next.length <= 2000) setText(next);
    setEmojiAnchor(null);
  };

  // Object URLs hold memory until revoked.
  useEffect(() => {
    if (!image) return setPreview('');
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const pickImage = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (file.size > MAX_BYTES) return setError('Image must be under 5 MB');
    setError('');
    setImage(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('text', text.trim());
    if (image) form.append('image', image);

    setBusy(true);
    setError('');
    try {
      const { post } = await api.createPost(form);
      onCreated(post);
      setText('');
      setImage(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card component="form" onSubmit={submit} aria-labelledby="create-post-title" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography id="create-post-title" component="h2" sx={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>
          Create Post
        </Typography>

        {error && <Alert severity="error" onClose={() => setError('')}>{error}</Alert>}

        <TextField value={text} onChange={(e) => setText(e.target.value)} placeholder="What's on your mind?"
          multiline minRows={2} fullWidth variant="standard" inputRef={textInput}
          sx={{ pb: 1, borderBottom: 1, borderColor: 'divider' }}
          slotProps={{ input: { disableUnderline: true }, htmlInput: { id: 'post-text', maxLength: 2000, 'aria-label': 'Post text' } }} />

        {preview && (
          <Box sx={{ position: 'relative' }}>
            <img className="post-image post-image--rounded" src={preview} alt="Selected upload preview" />
            <IconButton onClick={() => setImage(null)} aria-label="Remove image" size="small"
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        <Stack direction="row" sx={{ alignItems: 'center' }}>
          <IconButton sx={{ color: 'text.secondary' }} onClick={() => fileInput.current.click()} aria-label="Add photo">
            <ImageOutlinedIcon />
          </IconButton>
          <input ref={fileInput} type="file" hidden accept="image/jpeg,image/png,image/gif,image/webp" onChange={pickImage} />
          <IconButton sx={{ color: 'text.secondary' }} onClick={(e) => setEmojiAnchor(e.currentTarget)} aria-label="Add emoji">
            <EmojiIcon />
          </IconButton>
          <Button type="submit" variant="contained" loading={busy} disabled={!text.trim() && !image}
            sx={{ ml: 'auto', px: 3.5 }}>
            Post
          </Button>
        </Stack>
      </Stack>

      <Popover anchorEl={emojiAnchor} open={Boolean(emojiAnchor)} onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 44px)', p: 1 }}>
          {EMOJIS.map((emoji) => (
            <IconButton key={emoji} onClick={() => addEmoji(emoji)} sx={{ fontSize: 22, color: 'text.primary' }}>{emoji}</IconButton>
          ))}
        </Box>
      </Popover>
    </Card>
  );
}
