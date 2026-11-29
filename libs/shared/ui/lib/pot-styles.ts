/**
 * Colors shared by the Marmicode pot drawings (`mc-sad-pot`, `mc-loading`),
 * taken from the dark theme tokens.
 */
export const potStyles = `
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .glow {
    fill: rgba(var(--mc-violet-rgb), 0.22);
  }

  .metal {
    fill: rgb(var(--mc-violet-rgb));
  }

  .metal-dark {
    fill: #6c4399;
  }

  .shine {
    fill: rgba(255, 255, 255, 0.32);
  }

  .knob {
    fill: var(--mc-accent);
  }

  .knob-shine {
    fill: var(--mc-accent-bright);
  }
`;
