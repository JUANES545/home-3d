// Finished millimetres. X: from left body edge, Y: above floor, Z: from living-room face.
const dividerLevels = [
  {floor:1910, height:422, partition:430, slats:50},
  {floor:1390, height:502, partition:290, slats:600},
  {floor:860,  height:512, partition:480, slats:50},
  {floor:420,  height:422, partition:240, slats:600}
];
const dividerParts = (() => {
  const list = [];
  function add(id, name, module, x, y, z, w, h, d, kind='panel') {
    list.push({id,name,module,x,y,z,w,h,d,kind});
  }
  add('A1','Remate ajustable',0,0,2350,5,760,20,140);
  add('A2','Techo del cuerpo',0,0,2332,0,760,18,150);
  for (const x of [0,742]) {
    add('B1','Costado superior',0,x,1372,0,18,960,150);
    add('B2','Costado medio',1,x,402,0,18,970,150);
    add('B3','Costado de caja',2,x,80,0,18,322,150);
  }
  dividerLevels.forEach(({floor,height,partition,slats},i) => {
    const m=i<2?0:1, size=[1,2,3,1][i];
    add('C','Repisa / tapa de caja',m,18,floor-18,0,724,18,150);
    add('D'+size,'Tabique',m,partition,floor,0,18,height,150);
    for (let j=0;j<3;j++) add('E'+size,'Listón',m,slats+50*j,floor,117,19,height,30,'slat');
  });
  add('F1','Trasera de caja',2,18,80,132,724,322,18,'base');
  add('F2','Piso de caja',2,18,80,18,724,18,114);
  for (const x of [20,381]) add('F3','Puerta batiente lisa',2,x,82,0,359,318,18,'base');
  add('F4','Tabique central de caja',2,371,98,18,18,304,114,'base');
  add('G','Zócalo armado',2,0,0,20,760,80,110,'plinth');
  add('H1','Tapeta superior',0,-10,1372,2,10,978,146,'scribe');
  add('H2','Tapeta media',1,-10,402,2,10,970,146,'scribe');
  add('H3','Tapeta inferior',2,-10,85,2,10,317,146,'scribe');
  return list;
})();
