/**
 * HYDRASKRIPT Brand Colors
 * Official brand color palette for consistent theming across the platform
 */

export const brandColors = {
  // Primary brand colors
  primary: {
    blue: '#0000FF',        // Vibrant Blue - Primary brand color
    amber: '#FFBF00',       // Amber/Gold - Secondary accent
    lime: '#BEF754',        // Lime Green - Success/positive actions
    magenta: '#FF00FF',     // Magenta - Creative/highlight
    cyan: '#00FFFF',        // Cyan - Information/links
    silver: '#DCDFD5',      // Silver/Light Gray - Backgrounds/subtle elements
  },

  // Semantic color mappings
  semantic: {
    primary: '#0000FF',     // Primary actions, buttons
    secondary: '#FFBF00',   // Secondary actions, accents
    success: '#BEF754',     // Success states, confirmations
    info: '#00FFFF',        // Information, links
    warning: '#FFBF00',     // Warnings, alerts
    creative: '#FF00FF',    // Creative features, highlights
    neutral: '#DCDFD5',     // Backgrounds, borders
  },

  // UI component mappings
  ui: {
    buttonPrimary: '#0000FF',
    buttonPrimaryHover: '#0000CC',
    buttonSecondary: '#FFBF00',
    buttonSecondaryHover: '#E6AC00',
    buttonSuccess: '#BEF754',
    buttonSuccessHover: '#A8E040',
    
    linkDefault: '#00FFFF',
    linkHover: '#00CCCC',
    
    accentCreative: '#FF00FF',
    accentInfo: '#00FFFF',
    
    backgroundLight: '#DCDFD5',
    backgroundDark: '#0A0A0A',
    
    borderDefault: '#DCDFD5',
    borderAccent: '#0000FF',
  },

  // Gradient combinations
  gradients: {
    primary: 'linear-gradient(135deg, #0000FF 0%, #00FFFF 100%)',
    creative: 'linear-gradient(135deg, #FF00FF 0%, #FFBF00 100%)',
    success: 'linear-gradient(135deg, #BEF754 0%, #00FFFF 100%)',
    hero: 'linear-gradient(135deg, #0000FF 0%, #FF00FF 50%, #00FFFF 100%)',
  },

  // Opacity variants for overlays and backgrounds
  alpha: {
    blue10: 'rgba(0, 0, 255, 0.1)',
    blue20: 'rgba(0, 0, 255, 0.2)',
    blue50: 'rgba(0, 0, 255, 0.5)',
    amber10: 'rgba(255, 191, 0, 0.1)',
    amber20: 'rgba(255, 191, 0, 0.2)',
    lime10: 'rgba(190, 247, 84, 0.1)',
    lime20: 'rgba(190, 247, 84, 0.2)',
    magenta10: 'rgba(255, 0, 255, 0.1)',
    magenta20: 'rgba(255, 0, 255, 0.2)',
    cyan10: 'rgba(0, 255, 255, 0.1)',
    cyan20: 'rgba(0, 255, 255, 0.2)',
  }
};

export default brandColors;

