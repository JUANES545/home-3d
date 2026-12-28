const byId=id=>document.getElementById(id);
const groups=new Map();
for(const part of dividerParts){
  if(!groups.has(part.id))groups.set(part.id,[]);
  groups.get(part.id).push(part);
}
function dimensions(p){
  if(p.kind==='plinth')return [p.w,p.d,p.h];
  if(p.kind==='slat'||p.w<=18)return [p.h,p.d,p.w];
  return p.d===18?[p.w,p.h,p.d]:[p.w,p.d,p.h];
}
const measurements=p=>dimensions(p).join(' × ')+(p.kind==='scribe'?' aprox.':'');
const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b));
for(const [id,items] of sorted){
  const p=items[0],row=byId('cutRows').insertRow();
  row.innerHTML=`<td><button data-id="${id}" aria-pressed="false"><b>${id}</b> ${p.name}</button></td><td>${items.length}</td><td>${measurements(p)}</td>`;
}
byId('print').onclick=()=>window.print();
byId('csv').onclick=()=>{
  const lines=['Código;Pieza;Cantidad;Largo mm;Fondo o ancho mm;Espesor o alto mm;Estado'];
  for(const [id,items] of sorted){
    const p=items[0];
    const status=id==='F3'?'Sin tiradores. Herrajes para 2 puertas por separado':
      p.kind==='plinth'?'Apoyo bajo ambos costados y el tabique central':
      p.kind==='scribe'?'Medida aproximada':'Medida final para cotización';
    lines.push([id,p.name,items.length,...dimensions(p),status].join(';'));
  }
  lines.push(';Anclaje antivuelco a muro;;;;;Para cotizar',';Uniones entre los 3 tramos;;;;;Para cotizar');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='Galeria-A-cotizacion-mm.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};

function elevation(){
  const parts=[...dividerParts].sort((a,b)=>b.z-a.z);
  let svg='<g transform="translate(175 143)" stroke="#25483d" stroke-width="3">';
  for(const p of parts){
    const fill=p.kind==='slat'?'#b38552':p.kind==='plinth'?'#634939':p.kind==='base'?'#ebd2ae':'#cfaa77';
    svg+=`<rect x="${p.x}" y="${2370-p.y-p.h}" width="${p.w}" height="${p.h}" fill="${fill}"/>`;
    if(p.id==='F3'){
      const hinge=p.x<380?p.x:p.x+p.w;
      const free=p.x*2+p.w-hinge,top=2370-p.y-p.h;
      svg+=`<path d="M${free} ${top}L${hinge} ${top+p.h/2}L${free} ${top+p.h}" stroke="#674f37" stroke-dasharray="12 9" fill="none"/>`;
    }
  }
  svg+='<path fill="none" d="M0 -40V-95M760 -40V-95M0 -68H760M-60 0H-100M-60 2370H-100M-80 0V2370"/>';
  svg+='<g font-size="47" text-anchor="middle" stroke="none" fill="#153e33"><text x="380" y="-84">760</text><text transform="translate(-101 1185) rotate(-90)">2370</text>';
  for(const [i,v] of dividerLevels.entries()){
    const {floor,height,partition,slats}=v;
    const y=2370-floor;
    const row=byId('levels').insertRow();
    row.innerHTML=`<td>${i+1}</td><td>${floor}</td><td>${height}</td><td>${partition}</td><td>${slats}, ${slats+50}, ${slats+100}</td>`;
    for(const [x,width] of [[18,partition-18],[partition+18,724-partition]]){
      svg+=`<text font-size="42" x="${x+width/2}" y="${y-45}">${width}</text>`;
    }
    const labelX=slats===50?(partition+760)/2:partition/2;
    svg+=`<text x="${labelX}" y="${y-height/2}">↕ ${height}</text>`;
  }
  for(const y of [2370,...dividerLevels.map(v=>v.floor),80,0]){
    const top=2370-y;
    svg+=`<path d="M760 ${top}h60" stroke="#25483d"/><text x="840" y="${top+14}" text-anchor="start">${y}</text>`;
  }
  const [divider]=groups.get('F4');
  const top=2370-divider.y-divider.h;
  svg+=`<path d="M${divider.x} ${top}v${divider.h}M${divider.x+divider.w} ${top}v${divider.h}" stroke="#25483d" stroke-width="3" stroke-dasharray="12 9"/>`;
  svg+='<path d="M380 1970v-74" stroke="#25483d" stroke-width="3"/><text x="380" y="1885" font-size="40">F4</text>';
  svg+='<text x="198" y="2118">F3</text><text x="560" y="2118">F3</text><text x="198" y="2174">353</text><text x="560" y="2174">353</text><text x="380" y="2347" fill="white">G</text><text x="380" y="2460" font-size="42">Anchos libres · ↕ alto libre</text></g></g>';
  byId('front').innerHTML=svg;
}
elevation();

function viewer(T){
  const stage=byId('stage'),canvas=stage.querySelector('canvas'),overlay=byId('dimensions');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,16000);
  scene.add(new T.HemisphereLight(0xfffcf4,0xf2e4d0,1.55));
  const sun=new T.DirectionalLight(0xfff7eb,1.9);
  sun.position.set(2,4,3);scene.add(sun);
  const edges=new T.LineBasicMaterial({color:0x684b32,transparent:true,opacity:.65});
  const colors={slat:0xae7d43,base:0xe0bb87,panel:0xd4a367,plinth:0x70503a,scribe:0xb08a5a};
  const meshes=dividerParts.map(p=>{
    const cube=new T.BoxGeometry(p.w,p.h,p.d);
    const mesh=new T.Mesh(cube,new T.MeshStandardMaterial({color:colors[p.kind]}));
    mesh.userData=p;
    mesh.add(new T.LineSegments(new T.EdgesGeometry(cube),edges));
    scene.add(mesh);return mesh;
  });
  let yaw,pitch,zoom,mode,selected,drag,frame;
  let doorsOpen=false;
  const views=[...document.querySelectorAll('[data-view]')];
  const rows=[...document.querySelectorAll('[data-id]')];
  function render(){
    frame=0;
    const W=stage.clientWidth,H=stage.clientHeight;
    if(!W||!H)return;
    const split=mode==='split',storage=mode==='storage';
    const span=(storage?Math.max(960,1100*H/W):Math.max(split?3250:2880,1350*H/W))/zoom;
    camera.top=span/2;camera.bottom=-span/2;camera.right=span*W/H/2;camera.left=-camera.right;
    camera.position.set(7000*Math.cos(pitch)*Math.sin(yaw),7000*Math.sin(pitch),7000*Math.cos(pitch)*Math.cos(yaw));
    if(storage)camera.position.y-=975;
    camera.lookAt(0,storage?-975:0,0);camera.updateProjectionMatrix();
    for(const mesh of meshes){
      const p=mesh.userData;
      mesh.position.set(p.x+p.w/2-380,p.y+p.h/2-1185+(split?(1-p.module)*155:0),75-p.z-p.d/2);
      if(p.id==='F3'){
        // Pivot at the outer front edge, keeping both leaves inside the body width.
        const side=p.x<380?-1:1;
        mesh.rotation.y=doorsOpen?side*T.MathUtils.degToRad(80):0;
        const offset=new T.Vector3(-side*p.w/2,0,-p.d/2);
        mesh.position.sub(offset).add(offset.applyQuaternion(mesh.quaternion));
      }
      const faded=selected&&p.id!==selected;
      mesh.material.color.set(p.id===selected?0x00796a:colors[p.kind]);
      mesh.material.transparent=!!faded;mesh.material.opacity=faded ? .13 : 1;mesh.material.depthWrite=!faded;
      mesh.children[0].visible=!faded;
    }
    renderer.render(scene,camera);
    const point=(x,y,z)=>{
      const v=new T.Vector3(x-380,y-1185,75-z).project(camera);
      return [(v.x+1)*W/2,(1-v.y)*H/2];
    };
    overlay.replaceChildren();
    function dimension(a,b,value,vertical=false){
      const [x,y]=a,[u,v]=b;
      const cx=(x+u)/2,cy=(y+v)/2;
      const tick=vertical?'m-4 0h8':'m0 -4v8';
      overlay.insertAdjacentHTML('beforeend',`<path stroke="#194639" fill="none" d="M${x} ${y}L${u} ${v}M${x} ${y}${tick}M${u} ${v}${tick}"/><g transform="translate(${cx} ${cy}) rotate(${vertical?-90:0})"><rect x="-23" y="-10" width="46" height="20" fill="#eeeae1"/><text fill="#17483b" text-anchor="middle" font-size="14" font-weight="600" y="5">${value}</text></g>`);
    }
    if(storage||mode==='free'||zoom!==1)return;
    if(split){
      for(const [start,end] of [[1527,2525],[402,1372],[-155,247]])
        dimension(point(906,start,0),point(906,end,0),end-start,true);
    }else{
      const back=mode==='back',side=mode==='side';
      const heightX=back?885:-125;
      dimension(point(heightX,0,side?-130:back?150:0),point(heightX,2370,side?-130:back?150:0),2370,true);
      if(!side)dimension(point(0,2480,0),point(760,2480,0),760);
      if(side||mode==='iso')dimension(point(760,side?2490:0,0),point(760,side?2490:0,150),150);
    }
  }
  function update(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
  function highlight(id){
    selected=id;
    for(const btn of rows){
      const active=btn.dataset.id===id;
      btn.setAttribute('aria-pressed',active);btn.closest('tr').classList.toggle('active',active);
    }
    const items=groups.get(id);
    byId('hint').textContent=items?`${id} · ${items[0].name} · ${items.length} ud. · ${measurements(items[0])} mm`:
      mode==='split'?'Tramos: 998 + 970 + 402 mm':doorsOpen?'2 espacios de 353 × 304 × 114 mm cada uno (sin herrajes)':'Arrastra para girar · Toca una pieza para ver sus medidas';
    update();
  }
  function view(name){
    mode=name;zoom=1;
    yaw=({iso:.55,front:0,back:Math.PI,side:Math.PI/2,split:.45,storage:.24})[name];
    pitch=(name==='iso'||name==='split'||name==='storage') ? .14 : 0;
    for(const b of views)b.setAttribute('aria-pressed',b.dataset.view===mode);
    highlight(null);
  }
  for(const b of views)b.onclick=()=>view(b.dataset.view);
  byId('doors').onclick=()=>{
    doorsOpen=!doorsOpen;
    byId('doors').textContent=doorsOpen?'Cerrar puertas':'Abrir puertas';
    view(doorsOpen?'storage':'iso');
  };
  for(const b of rows)b.onclick=()=>{
    highlight(selected===b.dataset.id?null:b.dataset.id);
    if(stage.getBoundingClientRect().bottom<120)stage.scrollIntoView({block:'center'});
  };
  function turn(dx,dy){
    yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.45,1.45);
    if(mode!=='split'&&mode!=='storage'){
      mode='free';for(const b of views)b.setAttribute('aria-pressed','false');
    }
    update();
  }
  function scale(k){zoom=T.MathUtils.clamp(zoom*k,.7,3);update()}
  byId('plus').onclick=()=>scale(1.2);byId('minus').onclick=()=>scale(1/1.2);
  byId('reset').onclick=()=>view('iso');
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:false}};
  canvas.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<4)return;
    turn(-dx*.009,dy*.008);drag={x:e.clientX,y:e.clientY,moved:true};
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointerup=e=>{
    if(!drag||drag.moved)return;
    const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    const id=ray.intersectObjects(meshes,false)[0]?.object.userData.id;
    highlight(id===selected?null:id);
  };
  canvas.onkeydown=e=>{
    const actions={ArrowLeft:()=>turn(-.15,0),ArrowRight:()=>turn(.15,0),ArrowUp:()=>turn(0,.12),ArrowDown:()=>turn(0,-.12),'+':()=>scale(1.2),'-':()=>scale(1/1.2),Home:()=>view('iso'),Escape:()=>highlight(null)};
    if(actions[e.key]){e.preventDefault();actions[e.key]()}
  };
  new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight,false);update()}).observe(stage);
  document.addEventListener('visibilitychange',update);
  canvas.addEventListener('webglcontextlost',unavailable);
  view('iso');
}
function unavailable(){
  byId('stage').hidden=true;document.querySelector('.views').hidden=true;
  byId('hint').textContent='Vista 3D no disponible. Consulta el alzado y el despiece o recarga la página.';
  for(const b of document.querySelectorAll('[data-id]'))b.disabled=true;
}
try{viewer(THREE)}catch(error){console.error(error);unavailable()}
