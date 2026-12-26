import { Link as RouterLink } from 'react-router-dom';
import { AppBar, Box, Chip, Container, Stack, Toolbar } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import Brand from './Brand';
import ProfilePhotoButton from './ProfilePhotoButton';

export default function Header() {
  const { user } = useAuth();

  return (
    <AppBar position="static" elevation={0}
      sx={{ color: 'text.primary', bgcolor: 'transparent' }}>
      <Container maxWidth="sm" disableGutters>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box component={RouterLink} to="/" aria-label="Home" sx={{ color: 'inherit', textDecoration: 'none' }}>
              <Brand component="h1" />
            </Box>
            {user?.isDemo && <Chip label="Demo" size="small" sx={{ fontWeight: 600, color: 'error.main', bgcolor: 'rgba(211, 47, 47, 0.1)' }} />}
          </Stack>
          {user && <ProfilePhotoButton />}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
