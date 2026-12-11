/* ============================================================
   FlocX – How-to-use guide (Feature 1)

   - The "How to use" button in the header opens the guide.
   - The guide also opens by itself when the app starts,
     UNTIL the user ticks "Don't show again".
   - That choice is remembered in localStorage (like the readings).

   The guide's text is in index.html (the <dialog id="guide">).
   ============================================================ */

// The name of the "drawer" where we remember the choice
const GUIDE_HIDE_KEY = "flocx-guide-hidden";

const guide = document.getElementById("guide");
const guideHide = document.getElementById("guide-hide");      // the checkbox

// Is "Don't show again" switched on? (try/catch: storage can be blocked)
function isGuideHidden() {
  try {
    return localStorage.getItem(GUIDE_HIDE_KEY) === "yes";
  } catch (error) {
    return false;
  }
}

// Remember the checkbox: ticked = "yes", not ticked = forget it
function rememberGuideChoice() {
  try {
    if (guideHide.checked) {
      localStorage.setItem(GUIDE_HIDE_KEY, "yes");
    } else {
      localStorage.removeItem(GUIDE_HIDE_KEY);
    }
  } catch (error) {
    // storage blocked: nothing we can do, the guide will just show again
  }
}

function openGuide() {
  guideHide.checked = isGuideHidden();   // show the current choice
  guide.showModal();                     // showModal = pop-up with dark background
}

function closeGuide() {
  guide.close();
}

// Buttons
document.getElementById("help-btn").addEventListener("click", openGuide);
document.getElementById("guide-close").addEventListener("click", closeGuide);
document.getElementById("guide-ok").addEventListener("click", closeGuide);

// Save the choice when the checkbox changes
guideHide.addEventListener("change", rememberGuideChoice);

// Clicking the dark area outside the box also closes it
guide.addEventListener("click", event => {
  if (event.target === guide) {
    closeGuide();
  }
});
// (Pressing Esc closes a <dialog> automatically.)

// Open it by itself when the app starts, unless the user said "Don't show again".
// Very old browsers don't know <dialog>, so we check showModal exists first.
if (typeof guide.showModal === "function" && !isGuideHidden()) {
  openGuide();
}
