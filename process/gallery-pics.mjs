// The picture of every activity: pictures the site already has, from its own 3D models.
const own=id=>`./process/games/${id}.webp`,act=id=>`./process/act/${id}.webp`;
export const PICS={
 clues:act('clues'),days:act('pond-in'),lab:act('lab'),trust:'./meet-resident.webp',incident:act('incident'),millshift:'./story-mill.webp',
 tour:act('tour'),recovery:'./compare-full.webp','trail-ponds':act('ponds-trail'),'trail-reactor':act('trail'),'trail-arcade':'./mill-first.webp',treated:act('section'),
 shift:'./scene-crew-s.webp',adventure:act('ride'),bunch:'./story-farm.webp',live:'./compare-uasb.webp',
 versus:act('versus'),runs:'./story-plant.webp',conclude:act('skills'),viva:act('inside'),river:act('river'),case:'./story-river.webp',meeting:'./meet-manager.webp',decision:'./meet-engineer.webp',
 ...Object.fromEntries(['courier','flow','evidence','rescue','train','biogas','manager','arena','sorter','leak'].map(id=>[id,own(id)]))
};
