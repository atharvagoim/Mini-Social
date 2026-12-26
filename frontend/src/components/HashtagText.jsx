import { Box } from '@mui/material';

const HASHTAG = /(#[\p{L}\p{N}_]+)/u;

/** Plain text with its #hashtags in blue. */
export default function HashtagText({ children }) {
  // Splitting on a captured pattern puts the hashtags at the odd positions.
  return children.split(HASHTAG).map((part, i) =>
    i % 2 ? <Box key={i} component="span" sx={{ color: 'primary.main', fontWeight: 500 }}>{part}</Box> : part
  );
}
