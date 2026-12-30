# Charminar baarish mein: the real test
29 December 2026. Both prompts were sent once each, in a fresh context, to Claude Opus 5.5 (reasoning low). The pages are unedited. An earlier run on Claude Sonnet 5 showed no real benefit, so the reel says Opus 5.5.

- short-prompt.html: "Make a 3D scene of the Charminar on a rainy night, in Three.js, as one HTML file that runs in the browser. Make it look realistic."
- seven-words.html: the prompt with the seven numbered items (PBR materials, night lighting, reflections, particle system, bloom, fog, cinematic camera).
- seven-words-steps.html: the same page with a hook, so its seven parts can be switched on one by one and the camera held still. Only used for the 1/7 to 7/7 part and camera choice.
- frames.js, frames.sh: render the pages to pictures (three 0.160 from npm in t160/, next to the script).
