import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Snackbar, Stack, Typography } from '@mui/material';
import PostCard from './PostCard';

/** Posts from useFeed with infinite scroll, loading and error states. */
export default function PostList({ feed, empty, showFollow = true }) {
  const { posts, hasMore, loading, error, loadMore, updatePost, updateAuthor } = feed;
  const [toast, setToast] = useState('');
  const [slow, setSlow] = useState(false);
  const sentinel = useRef(null);
  const showError = useCallback((message) => setToast(message), []);
  const follow = useCallback((username, isFollowing) => updateAuthor(username, { isFollowing }), [updateAuthor]);

  // Infinite scroll. Paused after an error so it cannot retry in a loop.
  useEffect(() => {
    if (!hasMore || loading || error || !posts.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: '300px' }
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, loading, error, posts.length, loadMore]);

  // Free hosting sleeps when idle, so explain a long first load.
  useEffect(() => {
    if (!loading) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Stack spacing={2}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onChange={updatePost} onFollow={follow} onError={showError}
          showFollow={showFollow} />
      ))}

      <Box ref={sentinel} sx={{ textAlign: 'center', py: 2 }}>
        {loading && <CircularProgress size={28} />}
        {loading && slow && (
          <Typography variant="body2" color="text.secondary">Waking up the server, please wait...</Typography>
        )}
        {error && (
          <Alert severity="error" action={<Button color="inherit" onClick={loadMore}>Retry</Button>}>{error}</Alert>
        )}
        {!loading && !error && hasMore && <Button onClick={loadMore}>Load more</Button>}
        {!loading && !error && !hasMore && (
          <Typography variant="body2" color="text.secondary">{posts.length ? "You're all caught up" : empty}</Typography>
        )}
      </Box>
      <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast('')} message={toast}
        sx={{ bottom: { xs: 96, sm: 96 } }} />
    </Stack>
  );
}
