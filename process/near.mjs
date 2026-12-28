/* Written by tools/preload.cjs: the files of a 3D view that the page does not have yet. */
export const NEAR={
 ponds:['ponds3d.mjs?v=lab105',
 'pond-detail.mjs?v=lab102',
 'pond-section.mjs?v=lab105',
 'pond-layers.mjs?v=pond37',
 'pond-surface.mjs?v=lab102',
 'pond-route.mjs?v=lab56',
 'pond-clues.mjs?v=lab104',
 'river-case.mjs?v=lab104',
 'river-build.mjs?v=lab102',
 'river-case-state.mjs?v=lab98',
 'pond-water.mjs?v=lab102',
 'pond-work.mjs?v=lab102',
 'pond-chemistry.mjs?v=lab102',
 'pond-voices.mjs?v=lab56'],
 mill:['mill3d.mjs?v=lab105',
 'words-mill.mjs?v=lab88',
 'mill-sound.mjs?v=lab101',
 'mill-model.mjs?v=lab99',
 'mill-wet.mjs?v=lab102',
 'mill-parts.mjs?v=lab102',
 'mill-yard.mjs?v=lab102',
 'mill-build.mjs?v=lab102',
 'mill-land.mjs?v=lab102',
 'mill-crew.mjs?v=lab88',
 'mill-follow.mjs?v=lab104',
 'mill-trip.mjs?v=lab88',
 'mill-ways.mjs?v=lab101',
 'mill-shift.mjs?v=lab104',
 'mill-work.mjs?v=lab90'],
 river:['river-time.mjs?v=lab105',
 'mill-model.mjs?v=lab99',
 'river-world.mjs?v=lab102',
 'river.mjs?v=lab102',
 'river-fish.mjs?v=lab101',
 'river-days.mjs?v=lab104',
 'river-case-state.mjs?v=lab98']
};
const asked=new Set();
export function near(kind){
 if(asked.has(kind)||!NEAR[kind])return;asked.add(kind);
 for(const f of NEAR[kind]){const l=document.createElement('link');l.rel='modulepreload';l.href=new URL('./'+f,import.meta.url).href;document.head.append(l)}
}
