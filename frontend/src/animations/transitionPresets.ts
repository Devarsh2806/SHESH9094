/**
 * S9-DIAMOND ANIMATION MATRIX
 * Production-grade Framer Motion presets for high-depth interactions.
 */

export const glassFade = {
  initial: { opacity: 0, backdropFilter: 'blur(0px)' },
  animate: { opacity: 1, backdropFilter: 'blur(12px)' },
  exit: { opacity: 0, backdropFilter: 'blur(0px)' },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: -10 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
};

export const slideUp = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.6, ease: [0.33, 1, 0.68, 1] }
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const holographicScan = {
  initial: { backgroundPosition: '-200% 0%' },
  animate: {
    backgroundPosition: '200% 0%',
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'linear'
    }
  }
};

export const nodeEntrance = {
  initial: { clipPath: 'inset(100% 0% 0% 0%)' },
  animate: {
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: 0.8, ease: 'circOut' }
  }
};
