/* =====================================================================
   SHOE + BOX SETTINGS  (the 3D unboxing on the home page, index.html)
   =====================================================================
   The scene uses two 3D model files from the  models/  folder:
      nike-shoe-box.glb                  the shoebox (its lid opens as you scroll)
      nike-air-zoom-alphafly-next.glb    the pair of shoes (one is lifted out)

   To use different models, put the new .glb files in the models folder and
   change the names below. The site must be opened through XAMPP
   (http://localhost/...), not by double-clicking.
   ===================================================================== */
window.AB_SHOE = {
  box:  'models/nike-shoe-box.glb',
  shoe: 'models/nike-air-zoom-alphafly-next.glb',

  // Size of the box compared with the shoes. 0.86 fits the pair snugly.
  // Make it bigger (0.95) for a roomier box, smaller (0.8) for a tighter one.
  boxScale: 0.86,

  // Move the shoes up (+) or down (-) inside the box, in metres. Try 0.003 or -0.003.
  restLift: 0,

  // true = turn both shoes around 180 degrees (if the heel faces forward instead of the toe).
  flipToe: false,

  // Which shoe is taken out: 'front' (the one nearer you) or 'back'.
  pull: 'front',

  // How much natural hand movement there is while the shoe is lifted. 0 = perfectly smooth, 1 = normal, 2 = more.
  handSway: 1
};
