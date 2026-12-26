import { Link as RouterLink } from 'react-router-dom';
import { Button, Stack } from '@mui/material';

/** Segmented control made of links: [{ label, to, active }]. */
export default function PillTabs({ tabs, label, disabled = false, onSelect, sx }) {
  return (
    <Stack component="nav" direction="row" aria-label={label}
      sx={{ p: 0.5, borderRadius: 999, bgcolor: 'action.hover', ...sx }}>
      {tabs.map((tab) => (
        <Button key={tab.to} component={RouterLink} to={tab.to} replace fullWidth disabled={disabled}
          aria-current={tab.active ? 'page' : undefined} onClick={onSelect}
          sx={{
            color: tab.active ? 'text.primary' : 'text.secondary',
            bgcolor: tab.active ? (t) => (t.palette.mode === 'dark' ? '#333336' : '#fff') : 'transparent',
            boxShadow: tab.active ? '0 2px 8px rgba(0, 0, 0, 0.1)' : 'none',
            '&:hover': { bgcolor: tab.active ? (t) => (t.palette.mode === 'dark' ? '#333336' : '#fff') : 'action.hover' },
          }}>
          {tab.label}
        </Button>
      ))}
    </Stack>
  );
}
