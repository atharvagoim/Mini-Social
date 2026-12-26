import { memo, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box, Button, ButtonBase, Card, CardActions, CardHeader, IconButton, ListItemIcon, Menu, MenuItem, Stack, Typography,
} from '@mui/material';
import FlagIcon from '@mui/icons-material/FlagOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ShareIcon from '@mui/icons-material/ShareOutlined';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { compactCount, timeAgo } from '../utils/format';
import { CommentIcon, HeartIcon, ShareNodesIcon } from './ActionIcons';
import CommentSection from './CommentSection';
import FollowButton from './FollowButton';
import HashtagText from './HashtagText';
import ReportDialog from './ReportDialog';
import UserAvatar from './UserAvatar';

// The big heart that bursts over a photo, then fades.
const burstSx = {
  position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', opacity: 0,
  filter: 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.35))',
  '@keyframes burst': {
    '0%': { opacity: 0, transform: 'scale(0.2) rotate(-15deg)' },
    '30%': { opacity: 1, transform: 'scale(1.2) rotate(6deg)' },
    '50%': { opacity: 1, transform: 'scale(1)' },
    '100%': { opacity: 0, transform: 'scale(1.1) translateY(-30px)' },
  },
  animation: 'burst 0.9s ease-out',
};

const popSx = {
  '@keyframes pop': { '40%': { transform: 'scale(1.45)' } },
  animation: 'pop 0.4s ease-out',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

function PostCard({ post, onChange, onFollow, onError, showFollow = true }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const likeBusy = useRef(false);
  const [burst, setBurst] = useState(0); // goes up on each double tap to replay the big heart
  const [popped, setPopped] = useState(false); // bounce the small heart only after a like made here
  const [menu, setMenu] = useState(null);
  const [reporting, setReporting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const mine = user?.username === post.author.username;
  const liked = Boolean(user) && post.likes.includes(user.username);
  // Your own photo updates straight away, without reloading the feed.
  const profileUrl = `/u/${encodeURIComponent(post.author.username)}`;
  const authorPhoto = user?.username === post.author.username ? user.avatarUrl : post.author.avatarUrl;

  const withLike = (likes, on) => {
    const others = likes.filter((name) => name !== user.username);
    return on ? [...others, user.username] : others;
  };

  // Optimistic: update the screen first, then confirm with the server.
  const toggleLike = async () => {
    if (!user) return navigate('/login');
    if (likeBusy.current) return;
    likeBusy.current = true;
    const next = !liked;
    setPopped(next);
    onChange(post.id, (p) => ({ ...p, likes: withLike(p.likes, next) }));
    try {
      const data = await api.setLike(post.id, next);
      onChange(post.id, (p) => ({ ...p, likes: data.post.likes }));
    } catch (err) {
      onChange(post.id, (p) => ({ ...p, likes: withLike(p.likes, !next) }));
      onError(err.message);
    } finally {
      likeBusy.current = false;
    }
  };

  // Double tapping a photo likes it (never unlikes).
  const doubleTap = () => {
    if (!user) return navigate('/login');
    setBurst((n) => n + 1);
    if (!liked) toggleLike();
  };

  const addComment = async (text) => {
    const temp = {
      id: `temp-${crypto.randomUUID()}`,
      username: user.username,
      avatarUrl: user.avatarUrl,
      text,
      createdAt: new Date().toISOString(),
      pending: true,
    };
    onChange(post.id, (p) => ({ ...p, comments: [...p.comments, temp] }));
    try {
      const data = await api.addComment(post.id, text);
      // Keep any other comments that are still being saved.
      onChange(post.id, (p) => ({
        ...p,
        comments: [...data.post.comments, ...p.comments.filter((c) => c.pending && c.id !== temp.id)],
      }));
      return true;
    } catch (err) {
      onChange(post.id, (p) => ({ ...p, comments: p.comments.filter((c) => c.id !== temp.id) }));
      onError(err.message);
      return false;
    }
  };

  const countShare = async () => {
    try {
      const { shares } = await api.share(post.id);
      onChange(post.id, (p) => ({ ...p, shares }));
    } catch {
      // The link was shared; only the counter missed it.
    }
  };

  // Uses the phone's share sheet where there is one, otherwise copies the link.
  const share = async () => {
    setMenu(null);
    const url = `${window.location.origin}/p/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Post by ${post.author.username}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        onError('Link copied');
      }
      countShare();
    } catch (err) {
      if (err.name !== 'AbortError') onError(`Copy this link: ${url}`);
    }
  };

  const report = () => {
    setMenu(null);
    if (!user) return navigate('/login');
    setReporting(true);
  };

  const long = post.text.length > 160 || post.text.split('\n').length > 3;
  const caption = post.text && (
    <Typography className="user-text" sx={{ px: 2, pb: post.imageUrl ? 2 : 1 }}>
      <HashtagText>
        {long && !expanded ? `${post.text.split('\n').slice(0, 3).join('\n').slice(0, 140).trimEnd()}… ` : post.text}
      </HashtagText>
      {long && !expanded && (
        <ButtonBase onClick={() => setExpanded(true)} sx={{ font: 'inherit', color: 'text.secondary', verticalAlign: 'baseline' }}>
          more
        </ButtonBase>
      )}
    </Typography>
  );

  return (
    <Card component="article">
      <CardHeader
        sx={{ px: 1.5, py: 1.25 }}
        avatar={
          <Box component={RouterLink} to={profileUrl} tabIndex={-1} aria-hidden="true"
            sx={{ display: 'block', borderRadius: '50%', textDecoration: 'none' }}>
            <UserAvatar username={post.author.username} src={authorPhoto} size={40} />
          </Box>
        }
        title={
          <Box component={RouterLink} to={profileUrl}
            sx={{ color: 'inherit', textDecoration: 'none', overflowWrap: 'anywhere', '&:hover': { textDecoration: 'underline' } }}>
            {post.author.username}
          </Box>
        }
        subheader={timeAgo(post.createdAt)}
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            {showFollow && user && !mine && (
              <FollowButton username={post.author.username} following={post.author.isFollowing}
                onChange={(next) => onFollow(post.author.username, next)} onError={onError} />
            )}
            <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="Post options" aria-haspopup="menu"
              sx={{ minWidth: 36, minHeight: 36, width: 36, height: 36, color: 'text.secondary' }}>
              <MoreVertIcon fontSize="small" />
            </IconButton>
          </Stack>
        }
        slotProps={{
          title: { sx: { fontSize: 15, fontWeight: 600 } },
          subheader: { sx: { fontSize: 13 } },
          content: { sx: { minWidth: 0 } },
          action: { sx: { alignSelf: 'center', m: 0, ml: 1 } },
        }}
      />
      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: '16px', minWidth: 180 } } }}>
        <MenuItem onClick={share} sx={{ minHeight: 44 }}>
          <ListItemIcon><ShareIcon fontSize="small" /></ListItemIcon>
          Share
        </MenuItem>
        {!mine && (
          <MenuItem onClick={report} sx={{ minHeight: 44, color: 'error.main' }}>
            <ListItemIcon><FlagIcon fontSize="small" color="error" /></ListItemIcon>
            Report
          </MenuItem>
        )}
      </Menu>

      {post.imageUrl ? (
        <Box onDoubleClick={doubleTap} sx={{ position: 'relative', userSelect: 'none', touchAction: 'manipulation' }}>
          <img className="post-image post-image--full" src={post.imageUrl} alt={`Posted by ${post.author.username}`} loading="lazy"
            draggable={false} />
          {burst > 0 && (
            <Box key={burst} aria-hidden="true" sx={burstSx}>
              <HeartIcon filled sx={{ fontSize: 110, color: '#fff' }} />
            </Box>
          )}
        </Box>
      ) : (
        caption
      )}
      <CardActions disableSpacing
        sx={{ px: 1, py: 0.5, justifyContent: 'space-between', '& .MuiButton-root': { color: 'text.secondary', fontSize: 16, fontWeight: 500 },
          '& .MuiButton-startIcon': { transition: 'transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1.6)' },
          '& .MuiButton-root:hover .MuiButton-startIcon': { transform: 'scale(1.25) rotate(-8deg)' },
        }}>
        <Button onClick={toggleLike} aria-pressed={liked} sx={{ '&:hover': { color: '#ff3040 !important', bgcolor: 'rgba(255, 48, 64, 0.1)' } }}
          aria-label={`${post.likes.length} ${post.likes.length === 1 ? 'Like' : 'Likes'}`}
          startIcon={<HeartIcon filled={liked} sx={liked ? { color: '#ff3040', ...(popped && popSx) } : undefined} />}>
          {compactCount(post.likes.length)}
        </Button>
        <Button onClick={() => setOpen(!open)} aria-expanded={open} sx={{ '&:hover': { color: 'primary.main', bgcolor: 'rgba(11, 74, 184, 0.1)' } }}
          aria-label={`${post.comments.length} ${post.comments.length === 1 ? 'Comment' : 'Comments'}`}
          startIcon={<CommentIcon />}>
          {compactCount(post.comments.length)}
        </Button>
        <Button onClick={share} aria-label="Share post" startIcon={<ShareNodesIcon />}
          sx={{ '&:hover': { color: '#12a150 !important', bgcolor: 'rgba(18, 161, 80, 0.12)' } }}>
          {compactCount(post.shares || 0)}
        </Button>
      </CardActions>
      {post.imageUrl && caption}
      {open && <CommentSection comments={post.comments} canComment={Boolean(user)} onAdd={addComment} />}
      {reporting && <ReportDialog postId={post.id} onClose={() => setReporting(false)} onDone={onError} />}
    </Card>
  );
}

export default memo(PostCard);
