import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const spin = keyframes`to { transform: rotate(360deg); }`;
const bob = keyframes`from { transform: translateY(-0.07em); } to { transform: translateY(0.07em); }`;
const pop = keyframes`
  from { opacity: 0; transform: scale(0.2) rotate(-25deg); }
  70% { opacity: 1; transform: scale(1.15) rotate(6deg); }
  to { transform: scale(1) rotate(0); }
`;

// [emoji, size as a fraction of the whole hero]
const OUTER = [['👩🏽‍🦱', 0.1], ['🧑🏻‍🎤', 0.115], ['👩🏿‍🦱', 0.1], ['🧔🏽', 0.115], ['👵🏻', 0.09], ['👱🏼‍♀️', 0.11]];
const INNER = [['👨🏿', 0.09], ['👨🏼‍🦰', 0.08], ['🧑🏾‍🦲', 0.09], ['🧕🏽', 0.08]];

/** Emoji face that pops in, bobs and grows on hover. */
function Face({ emoji, size, delay, bobTime }) {
  return (
    <Box sx={{ fontSize: `calc(var(--orbit) * ${size})`, lineHeight: 1 }}>
      <Box sx={{ animation: `${bob} ${bobTime}s ease-in-out ${-delay * 3}s infinite alternate` }}>
        <Box sx={{
          position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -50%)',
          filter: 'drop-shadow(0 0.12em 0.14em rgba(0, 0, 0, 0.22))',
        }}>
          <Box sx={{
            animation: `${pop} 0.8s cubic-bezier(0.2, 0.9, 0.3, 1.3) ${delay}s backwards`,
            transition: 'transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.5)',
            '&:hover': { transform: 'scale(1.35) rotate(-12deg)' },
          }}>
            {emoji}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/** A ring of faces that orbits; each face turns the other way so it stays upright. */
function Ring({ faces, radius, duration, reverse, offset, firstDelay }) {
  const turn = (backwards) => `${spin} ${duration}s linear infinite ${backwards ? 'reverse' : 'normal'}`;
  return (
    <Box sx={{ position: 'absolute', inset: 0, animation: turn(reverse) }}>
      <Box sx={{
        position: 'absolute', inset: `${50 - radius}%`, borderRadius: '50%',
        border: '1.5px dashed',
        borderColor: (t) => (t.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.12)'),
      }} />
      {faces.map(([emoji, size], i) => {
        const angle = (i / faces.length) * 2 * Math.PI + offset;
        return (
          <Box key={emoji} sx={{
            position: 'absolute', width: 0, height: 0,
            left: `${50 + radius * Math.cos(angle)}%`, top: `${50 + radius * Math.sin(angle)}%`,
          }}>
            <Box sx={{ animation: turn(!reverse) }}>
              <Face emoji={emoji} size={size} delay={firstDelay + i * 0.09} bobTime={2.4 + (i % 3) * 0.45} />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

/** Decorative orbit of faces around a larger centre face. */
export default function OrbitHero({ size }) {
  return (
    <Box aria-hidden="true" sx={{
      '--orbit': size, position: 'relative', width: 'var(--orbit)', height: 'var(--orbit)', mx: 'auto',
      userSelect: 'none', cursor: 'default',
      '@media (prefers-reduced-motion: reduce)': { '& *': { animation: 'none !important' } },
    }}>
      <Box sx={{
        position: 'absolute', inset: '3%', borderRadius: '50%',
        background: (t) => (t.palette.mode === 'dark'
          ? 'radial-gradient(circle, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 70%)'
          : 'none'),
      }} />

      <Ring faces={INNER} radius={25} duration={30} reverse offset={Math.PI / 4} firstDelay={0.2} />
      <Ring faces={OUTER} radius={41} duration={46} offset={-Math.PI / 2} firstDelay={0.45} />

      <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}>
        <Face emoji="👩🏻" size={0.23} delay={0} bobTime={3.2} />
      </Box>
    </Box>
  );
}
