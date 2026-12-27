/* The three treatment pathways as the mill sees them: where each pipe goes, and what comes back.
   No drawing here, so the printed page can use it too. Text is 'English|Bahasa Melayu'. */
export const WAYS=[
 {id:'ponds',name:'Conventional ponds|Kolam konvensional',z:-1.7,color:0xb5783f,to:'to the ponds|ke kolam',back:[],
  say:'The POME flows through open ponds. Nothing comes back to the mill, and the methane escapes into the air.|POME mengalir melalui kolam terbuka. Tiada apa-apa yang kembali ke kilang, dan metana terlepas ke udara.'},
 {id:'uasb',name:'UASB + aerobic|UASB + aerobik',z:0,color:0x35a98a,to:'to the UASB plant|ke loji UASB',back:['energy'],
  say:'A closed tank catches the biogas. An engine turns it into electricity for the mill.|Tangki tertutup memerangkap biogas. Enjin menukarkannya kepada elektrik untuk kilang.'},
 {id:'integrated',name:'Integrated recovery|Pemulihan bersepadu',z:1.7,color:0x3f8fd6,to:'to the recovery plant|ke loji pemulihan',back:['energy','heat','water','compost'],
  say:'Energy, heat and cleaned water come back to the mill. The solids become compost for the plantation.|Tenaga, haba dan air yang dibersihkan kembali ke kilang. Pepejal menjadi kompos untuk ladang.'}
];
export const BACK={
 energy:{name:'Biogas energy|Tenaga biogas',color:0xf4c542,for:'runs the machines|menggerakkan mesin',x:14.85,z:2.62,lane:5.02,tag:[18.6,.95]},
 heat:{name:'Heat|Haba',color:0xf07a4a,for:'keeps the tanks hot|memanaskan tangki',x:2.35,z:2.62,lane:5.24,tag:[4.4,.95]},
 water:{name:'Cleaned water|Air terawat',color:0x5cc3f2,for:'used again for washing|diguna semula untuk mencuci',x:9.6,z:2.62,lane:5.46,tag:[11.6,.95]},
 compost:{name:'Compost|Kompos',color:0x9ccc5a,for:'feeds the oil palms|menyuburkan pokok sawit',x:-27,z:7.4,lane:5.68,tag:[.3,.95]}
};
