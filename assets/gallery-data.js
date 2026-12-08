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
     tier     'gold', 'silver', 'bronze', 'rare' or 'photo'  (the glow colour)
     tag      small line, for example the year and level
     video    path to an MP4 clip (optional); src is then the still shown before it plays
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
  {"src":"photos/achievements/deans-list.jpg","title":"Dean's List","caption":"Dean's Award, Diploma in Accountancy, Faculty of Accountancy.","tier":"gold","tag":"Semester 2 · Accountancy","medal":"b"},
  {"src":"photos/achievements/second-prize.jpg","title":"2nd Prize","caption":"Medal and prize hamper after a run.","tier":"silver","tag":"Running"},
  {"src":"photos/achievements/unimas-fun-run.jpg","title":"Fun Run Trophy","caption":"Receiving a trophy on stage at a fun run at UNIMAS.","tier":"photo","tag":"UNIMAS · 23 May 2026"},
  {"src":"photos/achievements/omsar-festival.jpg","title":"OMSAR Festival","caption":"With a medal at the OMSAR One Day Festival.","tier":"photo","tag":"UiTM Sarawak"},
  {"src":"photos/achievements/colour-run.jpg","title":"Colour Rush Run","caption":"Covered in colour at the JKM Colour Rush Run.","tier":"photo","tag":"Fun run"},
  {"src":"photos/achievements/lets-get-fit.jpg","title":"Let's Get Fit","caption":"Out on the course during Let's Get Fit.","tier":"photo","tag":"Student sports · 2025/2026"},
  {"src":"photos/achievements/discipline-exco.jpg","title":"Discipline Exco","caption":"Exco, Jawatankuasa Perwakilan Kolej, Kolej Seri Mulu.","tier":"photo","tag":"Faculty of Accountancy"},
  {"video":"photos/achievements/run-day.mp4","src":"photos/achievements/run-day.jpg","title":"Run Day","caption":"","tier":"photo","tag":"Video"},
];
