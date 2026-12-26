import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container, Stack } from '@mui/material';
import BottomNav from '../components/BottomNav';
import CreatePost from '../components/CreatePost';
import Header from '../components/Header';
import PostList from '../components/PostList';
import useFeed from '../hooks/useFeed';

export default function Feed() {
  const feed = useFeed();
  const location = useLocation();
  const navigate = useNavigate();
  const [composing, setComposing] = useState(false);

  const clearCompose = useCallback(() => setComposing(false), []);

  // The + button on other pages comes here to write a post.
  useEffect(() => {
    if (!location.state?.compose) return;
    setComposing(true);
    // Forget the request, so Back or a refresh does not jump to the box again.
    navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  return (
    <>
      <Header />
      <Container maxWidth="sm" component="main" sx={{ pt: 0.5, pb: 'calc(96px + env(safe-area-inset-bottom))', px: { xs: 1.5, sm: 3 } }}>
        <Stack spacing={2}>
          <CreatePost focus={composing} onFocused={clearCompose}
            onCreated={feed.prependPost} />
          <PostList feed={feed} empty="No posts yet. Be the first!" />
        </Stack>
      </Container>
      <BottomNav onNewPost={() => setComposing(true)} />
    </>
  );
}
