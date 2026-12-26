import { SvgIcon } from '@mui/material';

// Thin, rounded line icons for the post actions.
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

export function HeartIcon({ filled, sx }) {
  return (
    <SvgIcon sx={sx}>
      <path {...line} fill={filled ? 'currentColor' : 'none'}
        d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </SvgIcon>
  );
}

export function CommentIcon() {
  return (
    <SvgIcon>
      <path {...line} d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </SvgIcon>
  );
}

export function ShareNodesIcon() {
  return (
    <SvgIcon>
      <g {...line}>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
      </g>
    </SvgIcon>
  );
}
