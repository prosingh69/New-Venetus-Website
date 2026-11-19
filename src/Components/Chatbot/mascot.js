// Which mascot to show: 'robot' (the Sketchfab flying robot) or 'toon' (the original Veni built from shapes).
export const MASCOT = 'robot'

// The robot model is CC BY 4.0, which requires visible credit wherever it is used.
export const MASCOT_CREDIT =
  MASCOT === 'robot'
    ? {
        author: 'Shayan',
        source: 'https://sketchfab.com/3d-models/futuristic-flying-animated-robot-low-poly-c5b92c281dc444448e64c0607719c7a2',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      }
    : null
