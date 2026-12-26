import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, IconButton, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded';
import BottomNav from '../components/BottomNav';
import FollowButton from '../components/FollowButton';
import Header from '../components/Header';
import PostList from '../components/PostList';
import UserAvatar from '../components/UserAvatar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import useFeed from '../hooks/useFeed';
import { compactCount } from '../utils/format';

function Stat({ value, label }) {
  return (
    <Box sx={{ flex: 1, textAlign: 'center' }}>
      <Typography sx={{ fontSize: 20, fontWeight: 700 }}>{compactCount(value)}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Box>
  );
}

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const feed = useFeed({ author: username });
  const { updateAuthor } = feed;

  useEffect(() => {
    let live = true;
    setProfile(null);
    setError('');
    api.profile(username).then((data) => live && setProfile(data.user)).catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, [username]);

  const onFollow = (next, fresh) => {
    setProfile((p) => fresh ?? {
      ...p,
      isFollowing: next,
      followers: p.followers + (next === p.isFollowing ? 0 : next ? 1 : -1),
    });
    updateAuthor(profile.username, { isFollowing: next });
  };

  // Leave the app's history only if this page was opened directly.
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));
  const photo = profile?.isMe ? user.avatarUrl : profile?.avatarUrl;

  return (
    <>
      <Header />
      <Container maxWidth="sm" component="main" sx={{ pt: 0.5, pb: 'calc(96px + env(safe-area-inset-bottom))', px: { xs: 1.5, sm: 3 } }}>
        <Stack spacing={2}>
          <Box className="profile-head" sx={{ mx: { xs: -1.5, sm: 0 } }}>
            <Box sx={{ p: 2.5 }}>
              <IconButton onClick={back} aria-label="Back" sx={{ ml: -1, mt: -1 }}><ArrowBackIcon /></IconButton>
              {error && (
                <Alert severity="error" action={<Button color="inherit" component={RouterLink} to="/">Home</Button>}>{error}</Alert>
              )}
              {!profile && !error && <Box sx={{ textAlign: 'center', py: 4 }}><CircularProgress size={28} /></Box>}
              {profile && (
                <Stack spacing={2} sx={{ alignItems: 'center' }}>
                  <UserAvatar username={profile.username} src={photo} size={96} />
                  <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, overflowWrap: 'anywhere', textAlign: 'center' }}>
                    {profile.username}
                  </Typography>
                  <Stack direction="row" sx={{ width: 1 }}>
                    <Stat value={profile.posts} label={profile.posts === 1 ? 'Post' : 'Posts'} />
                    <Stat value={profile.followers} label={profile.followers === 1 ? 'Follower' : 'Followers'} />
                    <Stat value={profile.following} label="Following" />
                  </Stack>
                  {profile.isMe ? (
                    <Typography variant="body2" color="text.secondary">This is your profile</Typography>
                  ) : (
                    <FollowButton username={profile.username} following={profile.isFollowing} onChange={onFollow}
                      onError={setError} fullWidth />
                  )}
                </Stack>
              )}
            </Box>
          </Box>
          {!error && <PostList feed={feed} empty="No posts yet." showFollow={false} />}
        </Stack>
      </Container>
      <BottomNav />
    </>
  );
}
