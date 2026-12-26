import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Snackbar, Stack } from '@mui/material';
import Header from '../components/Header';
import PostCard from '../components/PostCard';
import { api } from '../api';

/** A single post, opened from a shared link. Visible without logging in. */
export default function SinglePost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let live = true;
    setPost(null);
    setError('');
    api.post(id).then((data) => live && setPost(data.post)).catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, [id]);

  const change = useCallback((_, update) => setPost((p) => update(p)), []);
  const follow = useCallback((_, isFollowing) => setPost((p) => ({ ...p, author: { ...p.author, isFollowing } })), []);

  return (
    <>
      <Header />
      <Container maxWidth="sm" component="main" sx={{ pt: 0.5, pb: 4, px: { xs: 1.5, sm: 3 } }}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {!post && !error && <Box sx={{ textAlign: 'center', py: 4 }}><CircularProgress size={28} /></Box>}
          {post && <PostCard post={post} onChange={change} onFollow={follow} onError={setToast} />}
          <Button component={RouterLink} to="/" sx={{ alignSelf: 'center' }}>See more posts</Button>
        </Stack>
      </Container>
      <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast('')} message={toast} />
    </>
  );
}
