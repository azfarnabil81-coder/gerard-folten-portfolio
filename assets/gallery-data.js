/* =====================================================================
   TROPHY ROOM PICTURES  (shown on achievements.html)
   =====================================================================
   HOW TO SHOW YOUR PICTURES TO EVERYONE
   1. Copy your picture files into the folder  photos/achievements/
      (JPG or PNG, about 1200 px on the long side is plenty).
   2. Add one block like the example below inside the [ ] list.
      Remove the two slashes (//) at the start of each line to switch it on.
   3. Save this file and refresh the page.

   Fields
     src      path to the picture file
     title    the big name on the card
     caption  one sentence under the title (optional)
     tier     'gold', 'silver', 'bronze' or 'rare'  (the glow colour)
     tag      small line, for example the year and level
     medal    which locked card this picture unlocks:
                'a' = 3rd place, road relay, UiTM Sarawak
                'b' = Dean's List, semester 2
                'c' = 3rd place, Larian PESKO 2026
                'd' = 2nd place, traditional-theme fashion show
              Leave it out (or '') for an extra bonus picture.

   Tip: you can also try pictures out without editing this file. Open
   achievements.html?edit and press "Add pictures". Those are saved in
   YOUR browser only, so visitors will not see them until you publish them here.
   ===================================================================== */

window.AB_SETTINGS = {
  showLocked: true   // true = visitors see locked cards for medals that have no picture yet; false = hide them
};

window.AB_TROPHIES = [
  // {
  //   src: 'photos/achievements/road-relay.jpg',
  //   title: '3rd Place',
  //   caption: 'Road relay, UiTM Sarawak.',
  //   tier: 'bronze',
  //   tag: 'Road relay · UiTM Sarawak',
  //   medal: 'a'
  // },
  // {
  //   src: 'photos/achievements/deans-list.jpg',
  //   title: "Dean's List",
  //   caption: 'Semester 2, Faculty of Accountancy.',
  //   tier: 'gold',
  //   tag: 'Semester 2 · Accountancy',
  //   medal: 'b'
  // },
];
