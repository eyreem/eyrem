/** What Eyrem is made of: a dark face, brass, and light. It is the same in every look. */

/** The light in the eyes and the antenna. */
export const LIGHT = '#ffd98a';
export const GLOW = '#ff9f2b';

/** Brass, for the one action a screen is for. Words and drawings on it use `INK`. */
export const BRASS = {
  backgroundColor: '#d9a655',
  backgroundImage: 'linear-gradient(160deg, #ffe9bd 0%, #e3b565 38%, #b67c34 78%, #d9a655 100%)',
  boxShadow: '0 3px 0 #6f4517',
};
export const INK = '#2a1906';

const RIM = '#c9974f';

/** The dark face in its brass rim, for whatever is chosen or on. Words on it use `LIGHT`. */
export const FACE = { backgroundColor: '#08090f', borderColor: RIM };
export const EAR = { backgroundColor: RIM };
