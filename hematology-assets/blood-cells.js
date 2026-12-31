// Original schematic marrow smears. Draw in a 200-unit field at the display resolution.
function paintBloodCell(canvas, type, family = '') {
  const c = canvas.getContext('2d');
  let seed = 113;
  for (const letter of type + family) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  c.setTransform(canvas.width / 200, 0, 0, canvas.height / 200, 0, 0);
  c.clearRect(0, 0, 200, 200);
  c.save();
  c.translate(100, 100);
  function circle(x, y, radius) {
    const path = new Path2D();
    path.arc(x, y, radius, 0, Math.PI * 2);
    return path;
  }
  function draw(path, fill, border, width = 1.6) {
    c.fillStyle = fill;
    c.fill(path);
    if (border) {
      c.lineWidth = width;
      c.strokeStyle = border;
      c.stroke(path);
    }
  }
  function glow(x,y,r,colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((v,i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function grain(path, number, palette, size, radius = 92) {
    c.save();
    c.clip(path);
    for(let i=0; i<number; i++) {
      const angle = random()*Math.PI*2;
      const d = Math.sqrt(random())*radius;
      draw(circle(d*Math.cos(angle), d*Math.sin(angle), .35+size*random()),
        palette[i % palette.length]);
    }
    c.restore();
  }
  function blob(x, y, w, h, ripples = .025) {
    const path = new Path2D();
    const phase = random()*6;
    for(let i=0;i<96;i++){
      const a=i*Math.PI/48;
      const k=1+ripples*(Math.cos(5*a+phase)+.55*Math.sin(9*a)+.3*Math.sin(17*a));
      path.lineTo(x+w*k*Math.cos(a),y+h*k*Math.sin(a));
    }
    path.closePath();
    return path;
  }
  function nucleus(path, dark=false, nucleoli=0, center=0) {
    draw(path,glow(center-13,-20,90,dark?['#794d94','#502869','#351843']:['#b28ad0','#885cab','#543477']),'#53286db0',2);
    grain(path,2000,['#f9d6ff40','#52285f52','#2a073843','#ac86ce55'],2.3);
    grain(path,220,['#44154e45','#44155755','#ffeafb23'],5.5);
    for(let j=0;j<nucleoli;j++) {
      const x=center+[-18,17,-4][j], y=[-14,4,22][j];
      draw(circle(x,y,7.5),glow(x-3,y-3,12,['#f1e2fb','#b192d9']),'#704c9380');
    }
  }
  const gran = ['neut','eos','bas'].includes(family) && type!=='precursor';
  const eryth = ['ery','pronorm','basoery','poly','ortho','retic'].includes(type);
  if (type==='rbc') {
    c.scale(1,.92);
    draw(circle(0,0,78),glow(-2,0,79,['#ffdec6','#f9b59f','#e55a61','#c43249','#ff8680']),'#c33548');
    grain(circle(0,0,76),1200,['#fffafa25','#98152218'],1.4);
  } else if (type==='platelets') {
    for (const [x,y,r] of [[-42,-15,18],[15,-37,19],[38,16,16],[-16,35,19]]) {
      const p=blob(x,y,r,r*.79,.09);
      draw(p,glow(x,y,r,['#8b4da4','#d6bbec','#897ac5']),'#9777bb');
      grain(p,1900,['#4f267497','#66317882'],2.1);
    }
  } else {
    const shades={
      ery:'#609fe0',pronorm:'#5597d9',basoery:'#628dd2',poly:'#bea6cb',ortho:'#e9a1ae',retic:'#e48b9b',
      megablast:'#7f9ede',promega:'#a994db',mega:'#99c7e9',plasmablast:'#5f8aca',proplasma:'#6489cc',plasma:'#6599db',
      mono:'#9ebad0',macro:'#78b9be',stem:'#67c6c3',precursor:'#77b7cc',early:'#78a5dc',branch:'#8fbcd8',
      myeloblast:'#93b4dd',lymphoblast:'#80a9de',monoblast:'#86acda',promyelo:'#a9b5e3',mast:'#9d8dcc'
    };
    const tone=shades[type] || (gran?'#dfc4da':'#a0c9e6');
    const cytoplasm=blob(0,0,80,type==='plasma'?67:80,type==='macro'?.11:type==='dc'?.18:.024);
    draw(cytoplasm,glow(-24,-24,119,['#fff5ff',tone,tone+'cc']),tone,3);
    grain(cytoplasm,2550,['#fffcf433','#2b1f6918','#fff0ff29'],1.55);
    if (gran && !['myeloblast','promyelo'].includes(type)) {
      if(family==='eos') grain(cytoplasm,590,['#dd5f27','#e99445','#be4622','#ffad54'],4.8);
      if(family==='neut') grain(cytoplasm,650,['#97557088','#aa586967','#ac4c5880'],1.95);
    }
    if(['promyelo','promega','mega','nk','nkimm','macro'].includes(type))
      grain(cytoplasm,type==='nk'?75:370,['#76358299','#854f85aa','#93387a80'],type==='nk'?4.1:2.55);
    if(type==='retic') {
      c.strokeStyle='#594a9d'; c.lineWidth=2.6;
      for(let j=0;j<18;j++){
        const x=random()*88-44, y=random()*88-44;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-12,y+16,x+19,y+13);c.stroke();
      }
    } else if (eryth) {
      const r={ery:60,pronorm:54,basoery:48,poly:38,ortho:26}[type];
      nucleus(blob(type==='ortho'?24:-5,0,r,r),!['ery','pronorm'].includes(type),type==='ery'?2:0);
    } else if (type==='mega'||type==='promega'){
      const lobes=type==='mega'?7:3;
      for(let i=0;i<lobes;i++){
        const a=i*2*Math.PI/lobes;
        nucleus(blob(28*Math.cos(a),25*Math.sin(a),24,28,.065),true);
      }
    } else if(type==='mature'&&gran) {
      const points=family==='eos'?[[-27,-6],[29,5]]:family==='bas'?[[-20,18],[19,-22]]:[[-37,9],[-10,-26],[25,-18],[37,25]];
      c.lineWidth=10;c.strokeStyle='#542465';c.beginPath();
      for(const [x,y] of points)c.lineTo(x,y);
      c.stroke();
      for(const [x,y] of points)nucleus(blob(x,y,points.length===2?27:18,points.length===2?33:22,.055),true);
    } else if(['band','meta','mono','promono','macro','dc'].includes(type)){
      const bean=type==='band'?'M-50 38 C-96 -76 86 -93 58 31 C52 67 19 60 29 28 C52 -53 -52 -35 -26 22 C-12 46 -37 63 -50 38Z':
        'M-42 38 C-89 -34 -8 -84 38 -43 C82 -2 31 16 15 0 C-11 -22 -23 2 3 21 C34 46 -21 71 -42 38Z';
      nucleus(new Path2D(bean),type==='band'||type==='meta');
      if(['macro','mono'].includes(type)) for(let j=0;j<6;j++)
        draw(circle(26+random()*32,23+random()*19,3+random()*7),'#fff9fd78','#6b7b9f70');
    } else if(['plasma','proplasma','plasmablast'].includes(type)){
      draw(circle(17,-4,23),'#f4f3fcaf');
      const x=type==='plasma'?-32:-19;
      nucleus(blob(x,0,type==='plasma'?35:46,41),type==='plasma',type==='plasma'?0:1,x);
      if(type==='plasma')for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        draw(blob(x+24*Math.cos(a),27*Math.sin(a),6,9),'#321040ad');
      }
    } else {
      const isBlast=type.endsWith('blast')||type==='stem';
      const size=isBlast?62:({nk:46,nkimm:52,early:56,myelo:40,promyelo:48,mast:34,activated:53}[type]||59);
      const x=gran?-17:-6;
      nucleus(blob(x,-3,size,size*.98),['lymph','nk','memory','activated'].includes(type),isBlast?2:type==='promyelo'?1:0,x);
    }
    if((family==='bas'&&!['myeloblast','promyelo'].includes(type))||type==='mast')
      grain(cytoplasm,type==='mast'?420:245,['#522268dc','#411957cc','#69378fea','#875295e0'],5.9);
  }
  c.restore();
}
