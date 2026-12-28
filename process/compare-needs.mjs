/*
 What a mill may need, and how each pathway answers it. These are the general trade-offs already told on
 the page (cost, land, energy, water, staff), in three steps. They are not measurements.
 Order of the ways: ponds, UASB with biogas, integrated recovery. Text is 'English|Bahasa Melayu'.
*/
const HOW=['None|Tiada','Low|Rendah','Medium|Sederhana','High|Tinggi'],MUCH=['None|Tiada','Little|Sedikit','Medium|Sederhana','A lot|Banyak'],STAFF=['None|Tiada','Few|Sedikit','Some|Sederhana','Many|Ramai'],YES=['None|Tiada','Some|Sedikit','Yes|Ya','Yes|Ya'];
export const NEEDS=[
 {id:'cost',row:'Cost to build|Kos bina',ask:'Low cost|Kos rendah',level:[1,2,3],words:HOW,less:true,
  tell:'Ponds cost the least to build. But they need the most land, and their methane goes into the air.|Kolam paling murah dibina. Tetapi ia memerlukan tanah paling luas, dan metananya terlepas ke udara.'},
 {id:'land',row:'Land|Tanah',ask:'Little land|Tanah sedikit',level:[3,1,2],words:MUCH,less:true,
  tell:'A tall tank stands on a small place. But it costs more than ponds and needs trained staff.|Tangki tinggi memerlukan ruang yang kecil. Tetapi kosnya lebih tinggi daripada kolam dan ia perlukan pekerja terlatih.'},
 {id:'energy',row:'Energy from methane|Tenaga daripada metana',ask:'Energy|Tenaga',level:[0,3,3],words:YES,less:false,
  tell:'Both closed tanks catch methane for energy. The bacteria inside need steady care.|Kedua-dua tangki tertutup menangkap metana untuk tenaga. Bakteria di dalamnya perlu dijaga dengan teliti.'},
 {id:'water',row:'Water used again|Air diguna semula',ask:'Water to use again|Air untuk diguna semula',level:[0,0,3],words:YES,less:false,
  tell:'Only integrated recovery cleans water to use again. It costs the most, and somebody must want that water.|Hanya pemulihan bersepadu membersihkan air untuk diguna semula. Kosnya paling tinggi, dan mesti ada pihak yang mahukan air itu.'},
 {id:'staff',row:'Skilled staff|Pekerja mahir',ask:'Few skilled staff|Kurang pekerja mahir',level:[1,2,3],words:STAFF,less:true,
  tell:'Ponds are the simplest to run. But simple does not mean clean: the water must still be tested.|Kolam paling mudah dikendalikan. Tetapi mudah tidak bermakna bersih: airnya masih perlu diuji.'}];
export const wordOf=(need,way)=>need.words[need.level[way]];
// The ways that answer this need best. There can be two.
export function best(need){const top=need.less?Math.min(...need.level):Math.max(...need.level);return need.level.map((v,i)=>v===top?i:-1).filter(i=>i>=0)}
