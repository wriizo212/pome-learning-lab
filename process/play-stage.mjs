/*
 While a learner walks, the picture grows to the height of the window (play-hud.css). These two
 helpers tell the style sheet what stands above it and bring the picture into view.
*/
const above=()=>Math.max(0,...[...document.querySelectorAll('.lesson-bar,.demo-bar,.trial-bar')].filter(b=>getComputedStyle(b).position==='sticky').map(b=>b.offsetHeight));
export function stickyTop(frame){frame.parentElement.style.setProperty('--bar',above()+'px')}
export function showStage(frame){
 const box=frame.closest('.stage,.world')||frame;
 requestAnimationFrame(()=>scrollTo({top:box.getBoundingClientRect().top+scrollY-above()-4,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))
}
