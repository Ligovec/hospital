/* Moving histology plates. Coordinates are schematic, not calibrated for measurement. */
(() => {
  'use strict';
  const W = 800, H = 440, tau = Math.PI * 2;
  const ice = '#a4f6fb', gold = '#ffdb8d', rose = '#ffafba', white = '#f6f7ff';
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,u) => a + (b-a)*u;
  function ease(t, a, b) {
    const u = clamp((t-a)/(b-a));
    return u*u*(3-2*u);
  }
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  let ctx;
  function local(x,y,angle,sx,sy,draw) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(sx,sy);
    draw();
    ctx.restore();
  }
  function fade(alpha, draw) {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    draw();
    ctx.restore();
  }
  function shades(gradient,colors) {
    colors.forEach((color,i) => gradient.addColorStop(i/(colors.length-1),color));
    return gradient;
  }
  const linear = (x,y,u,v,...colors) => shades(ctx.createLinearGradient(x,y,u,v),colors);
  const radial = (x,y,r,...colors) => shades(ctx.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(p, fill, line, width=1) {
    if (fill) {ctx.fillStyle = fill; ctx.fill(p);}
    if (line) {ctx.strokeStyle = line; ctx.lineWidth = width; ctx.stroke(p);}
  }
  function curve(d,fill,line,width) {paint(new Path2D(d),fill,line,width);}
  function oval(x,y,rx,ry,fill,line,width,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,tau);
    paint(p,fill,line,width);
  }
  function line(x,y,u,v,color,width=1) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  function word(label,x,y,color=white,size=25,align='center') {
    ctx.save();
    ctx.font = '600 '+size+'px "Golos Text",system-ui,sans-serif';
    ctx.textAlign=align;
    ctx.textBaseline='middle';
    ctx.shadowColor='#080c22';
    ctx.shadowBlur=6;
    ctx.fillStyle=color;
    ctx.fillText(label,x,y);
    ctx.restore();
  }
  function pointer(x,y,u,v,color) {
    const end = v>y ? v-22 : v+22;
    const knee = mix(y,end,.62);
    curve('M'+x+' '+y+' L'+u+' '+knee+' V'+end,null,color,1.8);
    oval(x,y,4.6,4.6,color,'#14223d',1.4);
  }

  // Cache intricate tissue and cell textures, so only moving parts require work per frame.
  const sprites = new Map();
  function texture(key,w,h,draw,quality=2) {
    if (!sprites.has(key)) {
      const canvas=document.createElement('canvas');
      canvas.width=w*quality;
      canvas.height=h*quality;
      const previous=ctx;
      ctx=canvas.getContext('2d');
      ctx.scale(quality,quality);
      ctx.lineCap=ctx.lineJoin='round';
      draw();
      ctx=previous;
      sprites.set(key,canvas);
    }
    return sprites.get(key);
  }
  function scatter(seed,count,x,y,r,colors,size) {
    const rng=random(seed);
    for(let i=0;i<count;i++) {
      const a=rng()*tau, d=r*Math.sqrt(rng()), s=.3+rng()*size;
      oval(x+d*Math.cos(a),y+d*Math.sin(a),s,s,colors[i%colors.length]);
    }
  }
  function field(seed=1) {
    const image=texture('field'+seed,W,H,()=>{
      const rng=random(seed);
      ctx.fillStyle=radial(385,194,480,'#254863','#152d46','#101c32','#0a1021');
      ctx.fillRect(0,0,W,H);
      for(let i=0;i<200;i++){
        const x=rng()*W, y=rng()*H, r=4+rng()*38;
        oval(x,y,r,r,radial(x,y,r,'#81dfed0c','#83deee00'));
      }
      for(let i=0;i<5100;i++) {
        const s=rng()*1.25;
        oval(rng()*W,rng()*H,s,s,i%3?'#aeedff1c':'#080a201f');
      }
    });
    ctx.drawImage(image,0,0,W,H);
  }
  function margins() {
    ctx.fillStyle=linear(0,0,0,100,'#080e20f7','#0a132900');
    ctx.fillRect(0,0,W,100);
    ctx.fillStyle=linear(0,H,0,H-98,'#080e20fa','#0a132900');
    ctx.fillRect(0,H-98,W,98);
  }
  function redImage(sphere) {
    return texture(sphere?'sphere':'disc',240,240,()=>{
      ctx.translate(120,120);
      ctx.shadowColor='#190820b3';ctx.shadowBlur=18;ctx.shadowOffsetY=9;
      oval(0,0,100,100,linear(-35,-100,40,99,'#ffe0cf','#fe6c69','#9b183d','#5c0e30'));
      ctx.shadowColor='transparent';ctx.shadowOffsetY=0;
      if(sphere) {
        oval(0,-2,98,97,radial(-35,-40,144,'#ffb998','#f85250','#c92140','#700d2b','#df3247'));
      } else {
        oval(0,-4,98,94,radial(0,-7,98,'#ff9b8a','#df494a','#a91934','#ff5e55','#c41d38'));
        oval(0,-6,97,92,linear(-22,-104,24,75,'#ffc1a8','#ff554831','#73031c00','#52062040'));
        oval(0,-2,56,48,radial(-8,9,55,'#ffac98','#fb796b99','#c6323900'));
        curve('M-54 -17 C-46 -60 34 -76 59 -20 C14 -55 -13 -47 -54 -17','#6b0c2542');
        curve('M-54 15 C-41 64 37 66 57 16 C27 52 -22 52 -54 15','#ffb8a365');
      }
      scatter(37,1300,0,-1,96,['#ffd9b91e','#6b03171d','#ffdec918'],1.15);
      curve('M-84 -32 Q-58 -98 13 -90 Q-47 -96 -84 -32','#fff1daba');
      curve('M-85 -35 Q-66 -80 -24 -88',null,'#fff0d987',3);
      curve('M-38 91 Q42 113 82 44',null,'#fb666967',2);
    });
  }
  function red(x,y,r,angle=0,ratio=.76,sphere=false) {
    const img=redImage(sphere);
    local(x,y,angle,r/100,r*ratio/100,()=>ctx.drawImage(img,-120,-120,240,240));
  }
  function nucleus(x,y,rx,ry,angle=0,seed=1) {
    local(x,y,angle,rx/40,ry/40,()=>{
      oval(0,0,40,40,linear(-15,-42,15,42,'#e1c4ff','#9763c4','#593686','#3d275f'),'#543974',1.5);
      scatter(seed,230,0,0,37,['#2d125953','#7e45b665','#e2bdff4d'],2.6);
      curve('M-33 -14 Q-18 -43 13 -34',null,'#f9d6ff94',1.5);
    });
  }
  function granule(x,y,r,light,dark) {
    oval(x,y,r,r,radial(x-r*.35,y-r*.42,r*1.6,light,dark));
    oval(x-r*.33,y-r*.43,r*.29,r*.22,'#fff8ed8c');
  }
  function outline(radius,amplitude,seed,n=84) {
    const rng=random(seed), path=new Path2D();
    for(let i=0;i<n;i++) {
      const a=tau*i/n, r=radius+amplitude*(.55*Math.cos(8*a)+.45*rng());
      path.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    path.closePath();
    return path;
  }
  function leukocyte(index) {
    return texture('white'+index,320,320,()=>{
      ctx.translate(160,160);
      const rng=random(235+index);
      const body=outline(137,4,36,160);
      const fill=radial(-40,-63,220,'#faf6ff',index===4?'#9abade':'#e0dafa','#ada5da','#4a548b');
      paint(body,fill,'#d7eaff',2.4);
      scatter(84,2300,0,0,134,['#edf5ff50','#615d9940','#ffffff45'],1.4);
      if(index===0) {
        curve('M-78 3 Q-66 -40 -18 -52 Q37 -90 69 -8 Q89 64 -26 78',null,'#543279',10);
        nucleus(-78,9,38,61,.19);
        nucleus(-25,-65,53,35,-.3,3);
        nucleus(66,-12,40,61,-.48,2);
        nucleus(14,77,59,32,-.22,7);
        scatter(39,420,0,0,130,['#ae678d8a','#b64d6c6d','#9965a78a'],2);
      } else if(index===1) {
        line(-51,16,51,25,'#4e2a72',13);
        nucleus(-54,-8,44,74,.32);
        nucleus(56,8,45,73,.18,4);
      } else if(index===2) {
        nucleus(-30,-31,63,86,-.66);
        nucleus(39,41,57,76,-.72);
      } else if(index===3) {
        nucleus(-12,-7,112,117,.2,31);
        scatter(92,1050,-12,-7,108,['#40205368','#2c175f52','#efe1ff33'],2.6);
      } else {
        const kidney = new Path2D('M72 -57 C12 -144 -103 -101 -111 -11 C-117 66 -55 126 36 95 C106 71 97 14 55 25 C-14 56 -48 14 -14 -24 C16 -50 61 11 80 -25 Q87 -40 72 -57Z');
        paint(kidney,linear(-32,-100,19,100,'#b698d9','#7863a3','#55467e'),'#655484',3);
        ctx.save();ctx.clip(kidney);
        scatter(16,1900,0,0,120,['#43295940','#ede4ff4a'],2.5);
        ctx.restore();
        for(const [x,y,r] of [[85,0,11],[24,4,8],[66,-87,9],[99,-55,6],[-80,88,8]]) {
          oval(x,y,r,r,'#eaf6ff87','#a69bc4',1.5);
        }
      }
      if(index===1||index===2) {
        const dots=[];
        for(let i=0;i<1400;i++){
          const x=rng()*252-126,y=rng()*252-126;
          const r=index===1?4+rng()*3:5+rng()*6;
          if(Math.hypot(x,y)>130-r)continue;
          if(index===1 && ((x+54)/44)**2+((y+8)/72)**2<1.04)continue;
          if(index===1 && ((x-56)/45)**2+((y-8)/73)**2<1.04)continue;
          if(dots.some(([a,b,s])=>Math.hypot(a-x,b-y)<(s+r)*.9))continue;
          dots.push([x,y,r]);
          if(index===1) granule(x,y,r,'#ffba72','#c93636');
          else granule(x,y,r,'#9b69cf','#231538');
        }
      }
      curve('M-122 -49 Q-78 -152 34 -128',null,'#ffffffaa',3.3);
    });
  }
  const teal='#64efe0', violet='#dec2ff', mint='#b5fca9';
  const loop=t=>t-Math.floor(t), wave=t=>Math.sin(t*tau);
  function bead(x,y,r,color=gold){granule(x,y,r,'#fffbea',color);oval(x,y,r,r,null,color,1)}
  function tracer(t,x,y,u,v,col=gold,n=4,r=5,bend=0){
    for(let i=0;i<n;i++){
      const a=loop(t+i/n);
      fade(Math.min(a,1-a)*10,()=>bead(mix(x,u,a),mix(y,v,a)+bend*Math.sin(a*Math.PI),r,col));
    }
  }
  function arrow(x,y,u,v,col=ice){
    line(x,y,u,v,col,2.4);
    local(u,v,Math.atan2(v-y,u-x),1,1,()=>curve('M-16 -7 L2 0 L-16 7 L-11 0Z',col));
  }
  function label(s,x,y,col=white,max=335,size=27){
    ctx.save();ctx.font='600 '+size+'px system-ui,sans-serif';
    const f=Math.min(size,size*max/ctx.measureText(s).width);
    word(s,x,y,col,f);ctx.restore();
  }
  function caption(left,right,summary){
    margins();
    label(left,194,36,ice,356,28);label(right,606,36,gold,356,28);
    line(400,23,400,49,'#98b2ca88',2);
    label(summary,400,401,white,744,28);
  }
  function antibody(x,y,a=0,k=1,c=gold){
    local(x,y,a,k,k,()=>{
      for(const [color,w] of [['#132138',10],[c,7],['#fff8db',1.8]]){
        curve('M-15 -17 L0 0 L15 -17 M0 0 V23',null,color,w);
      }
      for(const side of [-1,1])line(12*side,-4,22*side,-16,c,4);
    });
  }
  // Common pieces of the respiratory plates. Coordinates refer to an 800 × 440 field.
  const coral='#ff8d8a', blue='#86c6ff';
  function bloodCell(index,x,y,r,angle=0) {
    local(x,y,angle,r/136,r/136,()=>ctx.drawImage(leukocyte(index),-160,-160,320,320));
  }
  function clip(shape,draw) {
    ctx.save();
    ctx.clip(shape);
    draw();
    ctx.restore();
  }
  function pathOf(points) {
    const path=new Path2D();
    for(const [x,y] of points)path.lineTo(x,y);
    return path;
  }
  function ribbon(path,width,colors) {
    for(let i=0;i<colors.length;i++)paint(path,null,colors[i],width*(1-.28*i));
  }
  function topBottom(title,summary,color=ice) {
    margins();
    label(title,400,34,color,752,29);
    label(summary,400,405,white,754,27);
  }
  function panel(x,y,w,h,fill,border,r=14){
    const box=new Path2D();
    box.roundRect(x,y,w,h,r);
    paint(box,fill,border,1.8);
    return box;
  }
  function capillary(t,y,oxygenated,leak=false) {
    const blood=oxygenated ? '#bf4257':'#565599';
    const tube=panel(-45,y-30,890,60,linear(0,y-30,0,y+30,'#581f47',blood,'#491832'),rose,26);
    clip(tube,()=>{
      for(let i=0;i<14;i++){
        const s=loop(t+i/14);
        red(-30+860*s,y+7*wave(4*s),22,.26*wave(5*s),.62);
      }
    });
    for(const side of [-1,1]){
      for(let j=0;j<10;j++){
        const x=88*j+6;
        oval(x,y+side*30,leak?37:45,8,'#da8795','#ffc3bb',1.2);
        oval(x+10,y+side*30,10,5,'#824675');
        if(leak)tracer(t+j*.21,x+43,y+side*18,x+53,y+side*98,ice,3,4,0);
      }
    }
  }
  function sac(t,stage) {
    const fluid=[0,.39,.9][stage];
    const breath=wave(t)*(1-fluid);
    const border=new Path2D('M345 46 L345 80 C225 85 146 117 141 189 C134 251 207 280 304 283 Q398 291 496 283 C593 280 666 251 659 189 C654 117 575 85 455 80 L455 46');
    local(400,280,0,1+.03*breath,1+.032*breath,()=>{
      ctx.translate(-400,-280);
      paint(border,radial(337,156,312,'#284f68','#12354f','#07162d'));
      clip(border,()=>{
        if(fluid){
          const level=284-214*fluid;
          const pool=new Path2D();
          for(let x=112;x<=688;x+=4)pool.lineTo(x,level+6*wave(x/184+t)+2*wave(x/61-2*t));
          pool.lineTo(688,304);pool.lineTo(112,304);
          paint(pool,linear(0,level,0,290,'#ffd289','#dd814d','#8a4044'),'#fff1c1',3);
          clip(pool,()=>{
            const rng=random(532);
            for(let j=0;j<135;j++){
              const x=148+rng()*508,y=level+rng()*210;
              oval(x,y+3*wave(t+x),2+rng()*4,2,'#ffecb56e');
            }
            for(let i=0;i<(stage===2?11:4);i++){
              bloodCell(0,210+i%5*96+(i>4?33:0),247-59*Math.floor(i/5)+7*wave(t+i*.3),27,i+.2*wave(t));
            }
          });
        }
        if(stage!==2){
          for(let i=-1;i<=1;i++)tracer(t+.15*i,400+20*i,46,400+110*i,stage?180:265,ice,5,5);
        }
        if(stage===0){
          for(let x=240;x<=560;x+=80)tracer(t+x/280,x,208,x,279,teal,3,4);
        }
      });
      ribbon(border,16,['#743f65','#ef939b','#ffd2bd']);
      for(const side of [-1,1]) {
        for(let i=0;i<5;i++){
          const a=.1+i*.27;
          oval(400+side*256*Math.sin(a),190+94*Math.cos(a),13,5,'#985378','#ffc2c6',1,-side*a*.37);
        }
      }
    });
    capillary(t,328,stage===0);
    if(stage===0)for(let x=255;x<=545;x+=72)tracer(t+x/280,x,274,x,327,teal,2,4);
    topBottom(['Вентилируемая альвеола','Экссудация','Консолидация'][stage],
      ['Кислород переходит в кровь','Жидкость и нейтрофилы занимают просвет','Кровоток сохраняется, воздух почти не поступает'][stage]);
  }
  function vascularTree(t,stage){
    for(let i=0;i<2;i++){
      const x=213+i*374, closed=i===1&&stage>0;
      const r=94+(closed?0:6*wave(t));
      const entry=new Path2D('M'+x+' 61 V160');
      ribbon(entry,44,['#bd7086','#ffd1b6','#31536a']);
      oval(x,196,r,r*.86,closed?radial(x,172,111,'#ffda98','#cc744d','#803f49'):radial(x,166,110,'#4686a5','#17425d','#0c2036'),rose,6);
      if(closed){
        for(let j=0;j<6;j++)bloodCell(0,x+52*Math.cos(tau*j/6),194+36*Math.sin(tau*j/6)+4*wave(t+j),19,j);
      }else{
        tracer(t,x,54,x,194,ice,5,6);
        for(let k=-1;k<=1;k++)tracer(t+.21*k,x+45*k,206,x+59*k,287,teal,3,5);
      }
      const c=closed?'#888ede':'#ff8682';
      const arc=new Path2D();
      arc.ellipse(x,190,126,112,0,-.18,Math.PI+.18);
      ribbon(arc,27,['#bd819f','#50395d',c]);
      for(let j=0;j<11;j++){
        const a=Math.PI*(1-loop(t+j/11));
        red(x+126*Math.cos(a),190+112*Math.sin(a),11,a-Math.PI/2,.67);
      }
      const branch=new Path2D('M'+(x+124)+' 169 Q'+(x+177)+' 310 421 354');
      paint(branch,null,c,10);
      for(let j=0;j<6;j++){const u=loop(t+j/6);bead((1-u)**2*(x+124)+2*(1-u)*u*(x+177)+u*u*421,(1-u)**2*169+2*(1-u)*u*310+u*u*354,5,c)}
      label(closed?'Шунт':'Газообмен',x,32,closed?gold:ice);
    }
    oval(421,354,19,13,stage?'#cc88ae':coral,white,2);
    label(stage?'Смешение потоков снижает оксигенацию':'Оба участка получают воздух и кровь',400,407,white,748);
  }
  function airway(x,y,r,opening,t,mucus=0,scar=0) {
    local(x,y,0,r/150,r/150,()=>{
      const wall=texture('bronchialWall',320,320,()=>{
        ctx.translate(160,160);
        oval(0,0,149,149,radial(0,0,149,'#682740','#d78188','#863754','#ffbdab'),'#f6ae9c',2);
        const rng=random(922);
        for(let i=0;i<66;i++){
          const a=tau*i/66;
          local(134*Math.cos(a),134*Math.sin(a),a,1,1,()=>{
            oval(0,0,12,6,linear(-12,0,12,0,'#92335e','#e5767b','#f2a28f'),'#8e3f63',1);
            oval(rng()*6-3,0,5,2.4,'#673960');
          });
        }
        for(let j=0;j<21;j++){
          const a=j*tau/21;
          local(113*Math.cos(a),113*Math.sin(a),a,1,1,()=>{
            oval(0,0,9,16,'#ae4a61','#ed988b',1.6,.38);
            oval(0,0,3,9,'#71395b',null,1,.38);
          });
        }
      });
      ctx.drawImage(wall,-160,-160,320,320);
      const inner=opening*(1+.035*wave(t));
      const border=new Path2D();
      const p=a=>inner*(1+.095*Math.cos(9*a)+.035*Math.cos(5*a));
      for(let i=0;i<180;i++){
        const a=tau*i/180;
        border.lineTo(Math.cos(a)*p(a),Math.sin(a)*p(a));
      }
      border.closePath();
      oval(0,0,106,106,radial(-35,-44,170,'#ffaf97','#c25867','#79375d'));
      if(scar)oval(0,0,99,99,null,'#e5c4db',scar);
      paint(border,radial(-23,-24,inner+26,'#204c66','#0c2037','#07152a'),'#ffcfb6',8);
      for(let i=0;i<46;i++){
        const a=i/46*tau,d=p(a)+5;
        local(d*Math.cos(a),d*Math.sin(a),a,1,1,()=>{
          oval(0,0,7,3.8,'#f6baa6','#c57b86',.8);
          oval(2,0,2.5,1.6,'#834367');
          line(-7,0,-10,1+wave(t+i/11),ice,.9);
        });
      }
      clip(border,()=>{
        for(let j=0;j<18;j++){
          const a=tau*j/18,s=loop(t+j*.39);
          const d=inner*(.13+.5*s);
          fade(4*s*(1-s),()=>oval(d*Math.cos(a),d*Math.sin(a),1+3*s,1+3*s,ice));
        }
        if(mucus){
          for(let j=0;j<7;j++){
            const a=j*.34+.47;
            const size=mucus*(.7+.23*Math.cos(j*2.7));
            granule(inner*.89*Math.cos(a),inner*.89*Math.sin(a),size,'#ffe792','#b47337');
          }
        }
      });
    });
  }
  function acinus(x,y,r,t,emphysema){
    local(x,y,0,r/150,r/150,()=>{
      const lobes=new Path2D();
      for(let j=0;j<10;j++){
        const a=tau*j/10;
        lobes.moveTo(98*Math.cos(a)+51,98*Math.sin(a));
        lobes.arc(98*Math.cos(a),98*Math.sin(a),51,0,tau);
      }
      lobes.moveTo(111,0);lobes.arc(0,0,111,0,tau);
      paint(lobes,radial(-22,-29,150,'#305d76','#17334f','#9e5e75'));
      const boundary=new Path2D();
      for(let i=0;i<320;i++){
        const a=tau*i/320,delta=(i%32-16)*tau/320;
        const d=98*Math.cos(delta)+Math.sqrt(51**2-(98*Math.sin(delta))**2);
        boundary.lineTo(d*Math.cos(a),d*Math.sin(a));
      }
      boundary.closePath();
      ribbon(boundary,9,['#af4c66','#fa9b96','#ffd6bc']);
      for(let j=0;j<10;j++){
        const a=tau*j/10;
        local(0,0,a,1,1,()=>{
          const end=emphysema?(j%3===0?90:111):47+6*wave(t+j/3);
          const path=new Path2D('M134 0 Q98 12 '+end+' 0');
          ribbon(path,8,['#974164','#eca29f','#ffcdc4']);
          red(126,0,6,.35);
          if(!emphysema)red(83,5,7,-.28);
        });
      }
      for(let j=0;j<27;j++){
        const a=j*tau/27;
        const d=(emphysema?103:60)*(.35+.5*loop(t+j/12));
        oval(d*Math.cos(a),d*Math.sin(a),3,3,ice);
      }
    });
  }
  function destruction(t,p){
    const scale=1+.04*wave(t);
    acinus(205,218,141*scale,t,false);
    acinus(595,218,152*(1+.016*wave(t)),t,true);
    caption('Сохранные перегородки','Эмфизема',p?'Меньше капилляров и опоры для бронхиол':'Соседние воздушные пространства сливаются');
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      const x=p?595:205;
      const d=p?100:80;
      arrow(x+Math.cos(a)*165,218+Math.sin(a)*165,x+Math.cos(a)*d,218+Math.sin(a)*d,gold);
    }
  }
  function airwayPair(t,p,mode) {
    const states={
      asthma:[[87,51,0],[87,39,14],[87,23,24]],
      treatment:[[39,67,9],[39,79,4]],
      attack:[[52,34,11],[52,14,18]],
      adrenaline:[[38,38,12],[38,70,6]]
    };
    const [left,right,plug]=states[mode][p];
    airway(204,217,142,left,t,mode==='asthma'?0:10);
    airway(596,217,142,right,t,plug);
    const words={
      asthma:['Свободный просвет',['Спазм','Отёк стенки','Слизистая пробка'][p],['Сокращение мышц сужает бронх','Слизистая выпячивается в просвет','Секрет дополнительно затрудняет выдох'][p]],
      treatment:['До лечения',p?'Два механизма':'Бронходилатация',p?'Расслабление мышц через две мишени':'Снижается сопротивление выдоху'],
      attack:['Есть поток',p?'Критическое сужение':'Турбулентный поток',p?'При малом потоке свист может исчезнуть':'Свист возникает при движении воздуха'],
      adrenaline:['Бронхоспазм',p?'После эпинефрина':'До введения',p?'Стимуляция β₂-рецепторов расслабляет мышцу':'Сужение бронхов увеличивает сопротивление']
    };
    caption(...words[mode]);
    if(mode==='attack'){
      const length=p?5:34;
      for(let i=0;i<3;i++){
        const x=386+i*13;
        const h=length*(1+.45*wave(t*6+i*.13));
        line(x,218-h,x,218+h,ice,5);
      }
    }
  }


  // Frontal lung projection and a magnified field, with fixed right/left orientation.
  function lungProjection(t,p) {
    const focus=[[144,265],[153,131],[299,273],[159,253]][p];
    const lungs=[
      new Path2D('M190 93 C166 44 117 77 91 133 Q64 190 58 287 Q50 348 71 341 C123 314 183 341 202 287 C224 225 211 137 190 93Z'),
      new Path2D('M259 89 C287 43 329 89 347 134 Q369 202 380 295 Q391 362 364 341 C326 318 278 341 259 310 Q295 285 264 244 C240 222 224 155 259 89Z')
    ];
    const chest=texture('chest',414,385,()=>{
      const body=new Path2D('M37 338 C34 200 3 109 88 71 L170 45 L271 45 L357 77 Q413 101 401 224 L401 340 Q327 379 210 360 Q80 379 37 338Z');
      paint(body,linear(32,64,395,324,'#8095ba42','#4c638660','#a4b8cc42'),'#a3c7e38a',2);
      for(let j=0;j<12;j++)panel(202,48+25*j,35,22,'#acbfda33','#e6f0fc44',5);
      lungs.forEach((side,i)=>{
        paint(side,linear(0,83,0,350,'#346278','#173045','#09182e'),'#9fc6da',2);
        clip(side,()=>{
          const rng=random(12+i);
          for(let j=0;j<1900;j++)oval(50+rng()*340,59+rng()*302,1.3,1.3,'#b3def733');
          function branch(x,y,angle,length,level){
            const u=x+Math.cos(angle)*length,v=y+Math.sin(angle)*length;
            line(x,y,u,v,'#a5cbda85',.75+level*.77);
            if(level>0)for(const d of [-1,1])branch(u,v,angle+d*(.22+rng()*.49),length*.72,level-1);
          }
          for(let j=0;j<8;j++)branch(i?249:191,192,(i?0:Math.PI)+(j-3.5)*.417,37+rng()*23,4);
        });
      });
      for(let i=0;i<8;i++){
        const y=95+28*i;
        for(const sign of [-1,1]) {
          local(219,y,0,sign,1,()=>curve('M21 0 Q98 -34 163 19 Q189 55 42 79',null,'#b9d8e52b',7));
        }
      }
      const airwayPath=new Path2D('M222 51 V156 L164 213 M222 156 L294 202');
      ribbon(airwayPath,19,['#8ca9bd','#c7def2','#143447']);
      for(let j=0;j<8;j++)line(213,64+j*11,231,64+j*11,'#e6f3ff77',2);
      curve('M218 231 Q205 204 239 200 Q291 203 308 282 Q269 319 207 299Z',linear(210,205,273,300,'#92596e','#652c4a99'),'#d7adbaaa',1.5);
    });
    ctx.drawImage(chest,0,0,414,385);
    const [x,y]=focus;
    clip(lungs[p===2?1:0],()=>{
      if(p===2) {
        const wedge=new Path2D('M286 219 L384 272 L339 344 L282 318Z');
        paint(wedge,linear(280,224,360,337,'#f3aa9390','#ed706d'),'#ffd8bd',2);
      }else{
        const rng=random(34);
        const cx=x;if(p===3)ctx.globalAlpha=.59+.4*wave(t);
        for(let i=0;i<130;i++){
          const a=tau*rng(),d=Math.sqrt(rng());
          const xx=cx+Math.cos(a)*d*58,yy=y+Math.sin(a)*d*42;
          oval(xx,yy,7+rng()*16,7+rng()*10,p===3?'#ffcd965c':'#d5e5ee55');
        }
        if(p===1)oval(146,127,23,20,'#14283d','#e3edf6',5);
      }
    });
    if(p===3)clip(lungs[1],()=>{
          const rng=random(81);ctx.globalAlpha=.45-.4*wave(t);
          for(let j=0;j<90;j++){const a=tau*rng(),d=Math.sqrt(rng());oval(301+42*d*Math.cos(a),149+33*d*Math.sin(a),15,14,'#ffcd965c')}
        });
        const rim=p===2?coral:gold;
    oval(x,y,65,57,null,rim,2.2);
    line(x+60,y-23,470,140,rim,1.5);
    line(x+60,y+23,470,289,rim,1.5);
    const scope=new Path2D();
    scope.arc(600,214,148,0,tau);
    paint(scope,radial(572,182,156,'#4e354c','#211e37'),rim,4);
    clip(scope,()=>{
      if(p===2){
        const lumen=new Path2D('M433 178 Q602 153 772 217 L766 299 Q591 236 429 266Z');
        paint(lumen,linear(0,165,0,259,'#af405c','#58243e','#d06674'),rose,6);
        for(let j=0;j<5;j++)red(439+loop(t+j/5)*103,212+16*wave(j/5+t),16,.22);
        const rng=random(135);
        for(let j=0;j<110;j++){
          const u=555+rng()*76,v=181+rng()*72;
          oval(u,v,10,9,j%2?'#9c263f':'#6d2640','#e9576a88',1);
        }
        for(let i=0;i<10;i++)line(549+i*7,179,560+i*8,250,'#ffd7a55c',1.5);
        label('Эмбол',595,126,gold);
        arrow(595,141,593,179,gold);
      }else if(p===1){
        const rng=random(217);
        for(let j=0;j<90;j++){
          const a=j*tau/90,d=83+rng()*66;
          bloodCell(3,600+d*Math.cos(a),222+d*Math.sin(a),11+rng()*9,a);
        }
        for(let j=0;j<16;j++){
          const a=j*tau/16;
          oval(600+94*Math.cos(a),216+93*Math.sin(a),24,32,'#d58b7e','#ffd5af',2,a);
          oval(600+94*Math.cos(a),216+93*Math.sin(a),8,15,'#803e66',null,1,a);
        }
        oval(600,216,78,78,radial(554,177,142,'#fff0c2','#c78e57'));
        scatter(19,240,600,216,73,['#8d503d50','#fffde086'],3);
        oval(600,216,78+4*wave(t),78+4*wave(t),null,gold,2);label('Казеоз',600,216,'#462236',145,25);
      }else{
        const rng=random(309);
        for(let j=0;j<9;j++){
          const a=tau*j/9;
          oval(600+126*Math.cos(a),218+126*Math.sin(a),46,49,'#b67979','#efa29d',4);
        }
        for(let j=0;j<7;j++){
          const a=tau*j/7;
          bloodCell(p===3?1:0,600+88*Math.cos(a),213+84*Math.sin(a)+5*wave(t+j/7),35+rng()*4,a);
        }
        bloodCell(p===3?1:0,603,216,50,.18*wave(t));
      }
    });
    caption(['Консолидация','Верхняя доля','У плевры','Летучая тень'][p],
      ['Нейтрофилы','Гранулёма','Закупорка артерии','Эозинофилы'][p],
      ['Пневмония · экссудат в альвеолах','Туберкулёз · возможна полость распада','Инфаркт лёгкого · нарушение кровоснабжения','Синдром Лёффлера · тени могут менять положение'][p]);
  }

  function lobules(t,p){
    const centers=[];
    const rng=random(171);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)centers.push([102+i*144,134+j*166+(i%2)*83]);
    centers.push([246,51]);
    const area=panel(22,67,446,298,'#162b40','#92cbd5',18);
    clip(area,()=>{
      for(const [x,y] of centers){
        const corners=Array.from({length:6},(_,i)=>[x+96*Math.cos(i*tau/6),y+96*Math.sin(i*tau/6)]);
        const limits=pathOf(corners);
        limits.closePath();
        paint(limits,radial(x,y,95,'#244963','#162a42'),'#89afbc',2.4);
        for(let i=0;i<12;i++){
          const a=tau*i/12;
          const u=x+Math.cos(a)*61,v=y+Math.sin(a)*61;
          oval(u,v,16,19,null,'#7ebcd72e',1.5,a);
          line(x,y,u,v,'#7ca4bc55',1.4);
        }
        oval(x,y,13,13,'#0e1e30','#ade7ef',4);
        oval(x+23,y+5,7,8,'#b34f6a',rose,1.4);
        const dots=[];
        if(p===0)for(let i=0;i<13;i++)dots.push([x+rng()*164-82,y+rng()*149-74]);
        if(p===1)for(let i=0;i<9;i++){
          const a=i*tau/9,d=16+rng()*18;
          dots.push([x+Math.cos(a)*d,y+Math.sin(a)*d]);
        }
        if(p===2){
          for(let i=0;i<3;i++)for(let n=0;n<4;n++){
            const a=corners[i],b=corners[i+1];
            dots.push([mix(a[0],b[0],n/4),mix(a[1],b[1],n/4)]);
          }
          dots.push([x+13,y-12],[x+19,y-5],[x-11,y+10]);
        }
        for(const [u,v] of dots)bead(u,v,5+.75*wave(t+v/80),gold);
      }
      if(p===2)for(let x=30;x<459;x+=18)bead(x,75+wave(t+x/75),5,gold);
    });
    line(32,67,457,67,ice,5);
    for(const [i,name] of ['Очаг','Бронхиола','Артериола','Перегородка'].entries()){
      const y=124+i*60;
      if(i===0)bead(515,y,8,gold);
      if(i===1)oval(515,y,12,12,'#102137',ice,4);
      if(i===2)oval(515,y,9,9,'#b34f6a',rose,2);
      if(i===3)line(504,y,526,y,'#89afbc',4);
      word(name,543,y,white,24,'left');
    }
    topBottom(['Случайное распределение','Центрилобулярные очаги','Перилимфатические очаги'][p],
      ['Узлы рассеяны по всей дольке','Скопления в центре, вдали от плевры','Узлы вдоль перегородок, сосудов и плевры'][p]);
  }


  function axes(xTitle,yTitle,xTicks,yTicks) {
    const x0=98, x1=749, y0=341, y1=74;
    const px=x=>mix(x0,x1,x),py=y=>mix(y0,y1,y);
    for(const [x,title] of xTicks) {
      line(px(x),y1,px(x),y0,'#9ccbd431',1.5);
      label(title,px(x),363,white,135,22);
    }
    for(const [y,title] of yTicks) {
      line(x0,py(y),x1,py(y),'#9ccbd431',1.5);
      if(title)word(title,83,py(y),white,22,'right');
    }
    arrow(x0,y0,x1+17,y0);
    arrow(x0,y0,x0,y1-10);
    label(yTitle,400,32,ice,740,27);
    label(xTitle,415,409,white,723,24);
    return {px,py};
  }
  function traceChart(coords,fn,time,color,highlight=true){
    const {px,py}=coords;
    function trace(limit,opacity,width){
      const samples=[];
      for(let j=0;j<=200;j++){
        const fraction=limit*j/200;
        samples.push([px(fraction),py(fn(fraction))]);
      }
      fade(opacity,()=>paint(pathOf(samples),null,color,width));
    }
    trace(1,highlight? 0.53:.64,highlight?4:3);
    if(highlight){
      trace(time,1,5);
      bead(px(time),py(fn(time)),8,color);
    }
  }
  function hyperinflation(t,p) {
    const coords=axes('Последовательные дыхательные циклы','Объём лёгких · условная шкала',
      [[.16,'Покой'],[.7,'Нагрузка']],[[.25,''],[.5,''],[.75,'']]);
    const {px,py}=coords;
    const floor=s=>.2+(p? 0.36*ease(s,.33,.79):0);
    const volume=s=>floor(s)+(.22+.12*ease(s,.32,.54))*(1-Math.cos(tau*(3*s+Math.max(0,s-.33)*6)))/2;
    line(px(0),py(.96),px(1),py(.96),rose,2.6);
    label('Общая ёмкость',225,py(.875),rose,230,21);
    paint(pathOf(Array.from({length:101},(_,i)=>[px(i/100),py(floor(i/100))])),null,gold,2.5);
    traceChart(coords,volume,t,ice);
    const x=px(.995);
    arrow(x,py(.96),x,py(floor(.94)),gold);
    arrow(x,py(floor(.94)),x,py(.96),gold);
  }
  function spirometry(t,p){
    if(p===2) {
      const axesFlow=axes('Выдохнутый объём, литры','Поток на выдохе, литры в секунду',
        [[0,'0'],[.25,'1'],[.5,'2'],[.75,'3'],[1,'4']],[[.2,'2'],[.4,'4'],[.6,'6'],[.8,'8'],[1,'10']]);
      const flow=(x,low)=>x<.12?(low? 0.52:.9)*Math.sin(Math.PI*x/.24):
        (low? 0.52:.9)*Math.pow((1-x)/.88,low?2.45:1.04);
      traceChart(axesFlow,x=>flow(x,false),t,ice,false);
      traceChart(axesFlow,x=>flow(x,true),t,gold);
      label('Вогнутая ветвь',557,153,gold,267,25);
      arrow(557,175,441,298,gold);
      return;
    }
    const grid=axes('Время от начала выдоха, секунды','Выдохнутый объём, литры',
      Array.from({length:7},(_,i)=>[i/6,String(i)]),[[0,'0'],[.25,'1'],[.5,'2'],[.75,'3'],[1,'4']]);
    const values=[.82,.55];
    for(const j of [0,1]){
      const f=x=>1-Math.pow(1-values[j],6*x);
      traceChart(grid,f,t,j?gold:ice,j===p);
    }
    const x=grid.px(1/6),y=grid.py(values[p]);
    line(x,grid.py(0),x,grid.py(1),white,2);
    bead(x,y,8,white);
    panel(360,197,362,105,'#0c1a31ec','#568292');
    label('За первую секунду',541,227,white,340,23);
    label(p?'2,20 из 4 л · 55%':'3,28 из 4 л · 82%',541,268,p?gold:ice,328,30);
  }
  function peakFlow(t,p){
    const grid=axes('Дни наблюдения · два измерения в день','Пиковая скорость выдоха, литры в минуту',
      [1,3,5,7,9,11,14].map(day=>[(day-1)/13,String(day)]),
      [300,350,400,450,500].map(v=>[(v-300)/200,String(v)]));
    const morning=[405,410,402,407,414,400,409,406,410,403,407,415,411,408];
    const evening=morning.map((value,i)=>value+(p?65+Math.round(22*wave(i/4)):11+Math.round(5*wave(i/4))));
    for(const [i,values] of [morning,evening].entries()){
      const color=i?gold:ice;
      const coords=values.map((v,j)=>[grid.px(j/13),grid.py((v-300)/200)]);
      paint(pathOf(coords),null,color,3);
      for(const [x,y] of coords)bead(x,y,5,color);
    }
    const j=Math.min(13,Math.floor(t*14));
    const a=morning[j],b=evening[j],x=grid.px(j/13);
    line(x,grid.py((a-300)/200),x,grid.py((b-300)/200),white,4);
    const rate=(200*(b-a)/(a+b)).toFixed(1).replace('.',',');
    label('День '+(j+1)+' · размах '+rate+'%',408,281,white,550,26);
  }
  function allergicCurve(t,p) {
    const grid=axes('Время после контакта с аллергеном, часы','Форсированный выдох за первую секунду · объём',
      [0,1,2,4,6,8,10,12].map(h=>[h/12,String(h)]),[[.25,''],[.5,''],[.75,'']]);
    const fn=x=>{
      const h=x*12;
      return .85-.48*(h/.45)*Math.exp(1-h/.45)-(p? 0.38*ease(h,3,6.6)*(1-ease(h,7,12)):0);
    };
    traceChart(grid,fn,t,gold);
    label('Ранняя фаза',259,276,ice,206,23);
    arrow(208,254,131,grid.py(.37)+9,ice);
    if(p){
      label('Поздняя фаза',561,268,rose,245,23);
      arrow(547,247,488,grid.py(.47)+10,rose);
    }
  }
  function perfusion(t,p) {
    const amount=[1,.44,.88,.88][p];
    const width=p===0?94:60;
    const left=panel(44,118,184,184,'#14223a','#598694',25);
    clip(left,()=>{
      const y=298-166*(p===0? 0.85:p===1? 0.3:.8);
      ctx.fillStyle=linear(0,y,0,300,'#ca6382','#652e56');
      ctx.fillRect(44,y,184,210);
      for(let i=0;i<(p===1?3:9);i++)red(79+(i%3)*55+5*wave(t+i),274-Math.floor(i/3)*36*amount,16,i*.68);
    });
    ribbon(new Path2D('M226 210 H329'),39,['#d88497','#653854','#88425e']);
    if(p===3) {
      for(let i=0;i<13;i++)granule(269+11*wave(i*.42),210+15*wave(i*.53),8,'#ffb79b','#992945');
    }else tracer(t,220,210,327,210,rose,4,5);
    const beat=1-(p===2? 0.025:.113)*Math.max(0,wave(t*3));
    local(406,214,0,beat,beat,()=>{
      const heart=new Path2D('M0 95 C-23 74 -119 4 -92 -59 Q-53 -116 0 -60 Q55 -116 93 -58 Q119 0 0 95Z');
      paint(heart,radial(-28,-26,145,'#faa394','#bd425c','#572946'),rose,3);
      curve('M-65 -43 Q-38 -79 -15 -45 V36 Q-78 -17 -65 -43Z','#614b79',blue,3);
      curve('M9 -44 Q43 -77 61 -47 Q78 -11 9 53Z','#78223f','#ffb9bc',4);
    });
    const h=p===0?width:width*.62;
    panel(504,210-h/2,261,h,'#73354f','#f69899',h/2);
    for(let i=0;i<(p===0?6:3);i++)red(527+loop((p===0?t:t*t*(3-2*t))+i/(p===0?6:3))*210,210+5*wave(t+i/4),14,.31);
    if(p===0)for(let i=0;i<6;i++)tracer(t+i/6,542+37*i,219,542+37*i,318,ice,3,5);
    const tags=['Сосудистый тонус','Объём крови','Насосная функция','Препятствие'];
    const targets=[[650,152],[140,154],[402,119],[269,178]];
    const [x,y]=targets[p];
    arrow(x,76,x,y,gold);
    label(tags[p],400,32,gold,730,29);
    for(const [x,name] of [[135,'Наполнение'],[405,'Сердце'],[637,'Сосуды']])label(name,x,350,white,209,24);
    label(['Расширение сосудов и утечка плазмы','Снижен венозный возврат','Ослаблено сокращение миокарда','Затруднён кровоток'][p],400,404,ice,745);
  }


  function mast(x,y,r,t) {
    local(x,y,0,r/100,r/100,()=>{
      const rng=random(273);
      const membrane=outline(98,3,111);
      paint(membrane,radial(-35,-40,164,'#d7e1fb','#a28ec1','#614a83'),violet,4);
      oval(-23,18,42,37,radial(-34,4,54,'#9871ac','#38274d'),'#deb4e0',3,-.6);
      for(let j=0;j<210;j++){
        const a=tau*rng(),d=89*Math.sqrt(rng()),u=Math.cos(a)*d,v=Math.sin(a)*d;
        if(Math.hypot(u+23,v-18)>39)granule(u,v+1.6*wave(t+j*.643),3+rng()*5,'#ffb1e6','#542d70');
      }
    });
  }
  function allergy(t,p) {
    mast(224,237,109,t);
    for(let i=0;i<11;i++){
      const a=i*tau/11;
      local(224,237,a,1,1,()=>{
        bead(110,0,6,teal);
        antibody(126,0,Math.PI/2,.74,gold);
      });
    }
    const a= -Math.PI/11;
    local(224,237,a,1,1,()=>{
      const dx=p===0?102*(1-ease(t,0,.52)):0;
      line(150+dx,-28,150+dx,28,rose,13);
      for(let i=-1;i<=1;i++)granule(150+dx,i*26,13,'#ffe0ce','#d05c66');
    });
    if(p){
      for(let i=0;i<44;i++){
        const s=loop(t+i*.618),u=312+284*s,v=252+(51*Math.sin(i*3.1)+25*wave(i*.27))*(.36+s);
        fade(1-ease(s,.78,1),()=>bead(u,v,4+i%4,i%2?violet:rose));
      }
    }
    if(p===2)bloodCell(1,673-72*t,231,74,.12*wave(t));
    if(p===0){label('Аллерген',624,114,rose,247);arrow(532,132,493-102*ease(t,0,.52),177,rose);
      label('Антитело',602,300,gold);arrow(503,296,358,308,gold)}
    else label(p===1?'Медиаторы':'Эозинофил',625,107,p===1?violet:gold,260);
    topBottom(['Сенсибилизированная тучная клетка','Активация тучной клетки','Клетки поздней фазы'][p],
      ['Аллерген связывает соседние антитела','Выход содержимого гранул','Эозинофилы поддерживают воспаление'][p]);
  }
  function epithelium(t){
    for(let i=0;i<14;i++){
      const x=58*i+16,broken=i===3||i===4;
      const y=broken?119:85;
      panel(x-28,y,56,158-y,linear(x-28,0,x+28,0,'#683e5e','#d28899','#7d516f'),'#ffc8b6',13);
      oval(x+3,140,11,15,'#654875','#e7b5ca',1);
      if(!broken)for(let k=-22;k<=22;k+=6){
        const d=9*wave(2*t+i*.1+k*.004);
        curve('M'+(x+k)+' 86 q'+d+' -8 '+(d+7)+' -22',null,'#f8caba',2);
      }
    }
    line(0,163,800,163,rose,4);
  }
  function innate(t,p) {
    epithelium(t);
    for(let i=0;i<7;i++)tracer(t+i/7,206,142,344,270,teal,1,6,(i-3)*10);
    bloodCell(3,396,270,61,.05*wave(t));
    if(p){
      for(let i=0;i<4;i++)tracer(t+i/4,454,268,603,268,gold,2,6,(i-2)*19);
      bloodCell(1,676-16*t,270,65,.1*wave(t));
    }
    label('Алармины',123,238,teal,192,25);
    arrow(170,255,255,212,teal);
    label('Лимфоидная клетка',376,358,white,300,22);
    if(p){label('Эозинофил',660,358,white,215,22);label('Интерлейкин-5',545,199,gold,223,22)}
    topBottom('Повреждение эпителия бронха',p?'Эозинофильное воспаление без аллергена':'Эпителий активирует врождённую защиту');
  }
  function targets(t,p) {
    const colors=[gold,rose,blue,teal];
    const c=colors[p];
    if(!p)mast(628,225,101,t);
    if(p===1)bloodCell(1,626,220,103,.13*wave(t));
    if(p>1)bloodCell(3,626,220,102,-.14*wave(t));
    for(let i=-2;i<=2;i++){
      local(628,221,i*.37,1,1,()=>{
        curve('M-100 0 H-120 L-133 -10 M-120 0 L-133 10',null,c,6);
      });
    }
    for(let i=0;i<3;i++){
      const y=119+i*88,x=125+220*ease(t,0,.6);
      if(!p)antibody(x,y,Math.PI/2,1.05,gold);
      else {
        for(let j=0;j<4;j++)granule(x+9*wave(j/4),y+9*wave(j/4+.25),11,white,c);
      }
      const drug=p===2?489:385;
      antibody(drug,y+42*(1-ease(t,0,.58)),-Math.PI/2,1.12,violet);
      if(t>.6)fade(ease(t,.6,.77),()=>line(p===2?436:429,y-23,p===2?436:429,y+23,coral,6));
    }
    label(p===2?'Блокада рецептора':'Связывание мишени',216,359,violet,423,25);
    label(['Тучная клетка','Эозинофил','Клетка-мишень','Клетка-мишень'][p],626,355,white,285,23);
    topBottom(['Свободный иммуноглобулин E','Интерлейкин-5','Общий компонент рецепторов к интерлейкинам 4 и 13','Тимический стромальный лимфопоэтин'][p],
      ['Омализумаб','Меполизумаб','Дупилумаб','Тезепелумаб'][p],c);
  }
  function spacer(t,p){
    const shift=p===1?10*ease(t,0,.18):0;
    panel(77,81+shift,82,140,linear(78,0,161,0,'#637889','#f0f4fc','#93aab6'),'#fafbff',15);
    panel(71,95+shift,94,15,'#cfdeef',white,6);
    curve('M52 138 H180 V208 H244 V291 H92 Q52 291 52 251Z',linear(48,0,230,0,'#254a71','#619bd4','#173661'),blue,3);
    panel(83,159,67,86,'#0c294d','#5f95bb',10);
    curve('M116 164 V249 H231',null,'#82a2b3',19);
    curve('M116 164 V249 H231',null,'#10273c',8);
    const chamber=new Path2D('M226 196 Q258 141 306 141 H566 Q615 141 660 209 H746 V283 H660 Q619 339 566 339 H306 Q251 339 226 292Z');
    paint(chamber,linear(0,140,0,339,'#abfff383','#80cbe214','#63a6df2f','#9afff766'),ice,3);
    curve('M273 172 Q295 158 320 158 H566',null,'#ffffff95',6);
    for(const x of [234,629])panel(x,186,15,113,'#45998f',ice,6);
    for(const k of [-1,1])line(647,246+k*38,p===2?679:648,246+k*(p===2?14:1),gold,6);
    const rng=random(316);
    if(p)for(let j=0;j<160;j++){
      const n=rng(),dir=rng()-.5;
      const x=p===1?236+353*ease(t,0,.83)*n:242+352*n+524*t;
      const y=246+dir*148*ease(x,226,513)*(1-ease(x,577,694));
      if(x<775)bead(x,y,1.6+rng()*2.2,j%2?white:ice);
    }
    if(p===1)arrow(201,66,201,133,gold);
    if(p===2)arrow(670,186,762,186,gold);
    label('Камера спейсера',437,101,ice,347,25);
    label('Клапан',674,122,gold,172,23);
    arrow(671,140,646,184,gold);
    topBottom(['Сборка','Одна активация','Медленный вдох'][p],['Плотно соединить ингалятор со спейсером','Одна доза поступает в камеру','Аэрозоль проходит через клапан'][p]);
  }
  function rescue(t,p) {
    const h=p?39:73;
    const tube=panel(29,220-h,340,h*2,linear(0,220-h,0,220+h,'#642645','#bf4d69','#531932'),rose,24);
    clip(tube,()=>{
      for(let i=0;i<9;i++){
        const s=loop(t+i/9);
        red(27+s*351,220+.69*h*wave(i*.66+t),18,.35*wave(i*.3));
      }
    });
    for(const k of [-1,1])for(let i=0;i<6;i++){
      const x=60+i*55;
      oval(x,220+k*h,p?28:23,9,'#db9098','#ffcbcd',2);
      oval(x,220+k*h,8,5,'#753962');
      if(!p&&i<5)tracer(t+i/5,x+27,220+k*(h-15),x+27,220+k*149,ice,3,4);
    }
    if(p)for(const k of [-1,1])for(let j=0;j<3;j++)arrow(96+j*99,220+k*116,96+j*99,220+k*60,gold);
    airway(597,219,140,p?76:31,t,p?6:11);
    caption(p?'Сужение сосудов':'Утечка плазмы',p?'Расширение бронха':'Бронхоспазм',p?'Эпинефрин действует сразу на несколько мишеней':'Давление падает, бронхи сужаются');
  }
  const drawings={sac,vascularTree,lungProjection,lobules,destruction,hyperinflation,spirometry,peakFlow,allergicCurve,perfusion,allergy,innate,targets,spacer,rescue};
  for(const name of ['asthma','treatment','attack'])drawings[name]=(t,p)=>airwayPair(t,p,name);

  function support(t,p){
    const high=s=>ease(s,.09,.16)*(1-ease(s,.45,.5));
    const s=p? 0.48+.52*t:.09+.39*t;
    const breath=p?Math.pow(1-t,2):Math.sin(t*Math.PI/2);
    const x=55+375*s;
    panel(24,70,437,295,'#08183388','#6796aa',17);
    for(const y of [145,278])line(55,y,435,y,'#b3cde450',2);
    arrow(55,326,445,326,white);
    arrow(55,326,55,106,white);
    label('Давление в маске',246,95,ice,384,24);
    const pts=Array.from({length:101},(_,i)=>[55+375*i/100,278-high(i/100)*133]);
    paint(pathOf(pts),null,ice,5);
    line(x,125,x,326,gold,2);bead(x,278-high(s)*133,8,gold);
    label('Время',390,345,white,107,19);
    label('Поддержка',338,205,gold,155,22);
    arrow(182,214,182,154,gold);arrow(182,214,182,271,gold);
    const r=93+breath*33;
    ribbon(new Path2D('M632 56 V209'),48,['#b86b81','#ffaba2','#284d6b']);
    oval(632,239,r,r*.91,radial(620,179,161,'#528da4','#1a394f','#101d32'),rose,7);
    if(p)tracer(t,632,237,632,61,gold,6,6);
    else tracer(t,632,62,632,230,ice,6,6);
    for(let i=0;i<34;i++){
      const a=i/34*tau,d=r*(.45+.32*wave(t*.5+i*.38));
      bead(632+d*Math.cos(a),239+d*.9*Math.sin(a),3,i%4?ice:gold);
    }
    topBottom(p?'Выдох · нижний уровень давления':'Вдох · верхний уровень давления',p?'Давление снижается, воздух выходит из альвеолы':'Помощь на вдохе разгружает дыхательные мышцы');
  }
  function aspirin(t,p){
    panel(42,72,393,294,'#172a4144','#547489',19);
    label('Арахидоновая кислота',240,105,white,345,24);
    for(const side of [-1,1]){
      const x=238+side*96,c=side<0?teal:gold;
      const n=side<0?(p?1:6):(p?10:4);
      arrow(238+side*16,126,x,176,c);
      const enzyme=side<0?'Циклооксигеназа-1':'5-липоксигеназа';
      label(enzyme,x,199,c,176,19);
      if(side===-1&&p)line(112,164,170,164,coral,6);
      tracer(t,x,220,x,304,c,n,6);
      label(side<0?'Простагландин E₂':'Лейкотриены',x,331,c,174,21);
    }
    airway(621,221,137,p?34:78,t,p?11:3);
    arrow(438,241,476,241,gold);
    topBottom(p?'После приёма аспирина':'До приёма аспирина',p?'Ослабление защиты и избыток лейкотриенов':'Два пути обмена арахидоновой кислоты');
  }
  Object.assign(drawings,{support,aspirin});

  function mount(deck, scene, [draw, duration, keyframes]) {
    const plot=scene.querySelector('.rx-diagram');
    let nearby=false;
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d',{alpha:false});
    if(!context)return;
    const controls=document.createElement('div');
    controls.className='atlas-controls';
    controls.innerHTML='<button type="button" class="atlas-rewind" aria-label="В начало фазы">В начало</button>'+
      '<input type="range" min="0" max="1000" value="0" aria-label="Положение в выбранной фазе">'+
      '<button class="atlas-speed" type="button" aria-label="Замедлить вдвое">1×</button>';
    const track=controls.querySelector('input');
    const speed=controls.querySelector('.atlas-speed');
    const play=deck.querySelector('.rx-play');
    let index=Number(scene.dataset.phase||0), time=keyframes[index], rate=1;
    let last=0,frameId=0;
    function render() {
      if(!nearby || scene.hidden || deck.classList.contains("original"))return;
      ctx=context;
      ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      ctx.lineCap=ctx.lineJoin='round';
      context.save();
      draw(time,index);
      context.restore();
      track.value=Math.round(time*1000);
      const value=Math.round(time*100)+' %';
      if(track.getAttribute('aria-valuetext')!==value)track.setAttribute('aria-valuetext',value);
    }
    function tick(now) {
      if(last) time=(time+Math.min(100,now-last)*rate/(1000*duration))%1;
      last=now;
      render();
      frameId=requestAnimationFrame(tick);
    }
    function sync() {
      const next=Number(scene.dataset.phase||0);
      if(next!==index) {
        index=next;
        time=deck.dataset.playing==='true' ? 0 : keyframes[index];
        render();
      }
      if(nearby && !scene.hidden && deck.dataset.playing==='true' && !deck.classList.contains('original')) {
        if(!frameId)frameId=requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        frameId=0;
        last=0;
      }
    }
    function resize() {
      if(!nearby || scene.hidden || deck.classList.contains("original"))return;
      const w=Math.min(2000,Math.round(Math.max(canvas.clientWidth,plot.clientWidth)*Math.max(1.6,devicePixelRatio)));
      if(w>0 && w!==canvas.width) {
        canvas.width=w;
        canvas.height=Math.round(w*H/W);
      }
      render();
    }
    track.addEventListener('input',()=>{
      if(deck.dataset.playing==='true')play.click();
      time=Number(track.value)/1000;
      render();
    });
    speed.addEventListener('click',()=>{
      rate=rate===1 ? .5 : 1;
      speed.textContent=rate===1?'1×':'0,5×';
      speed.setAttribute('aria-label',rate===1?'Замедлить вдвое':'Вернуть обычную скорость');
    });
    controls.querySelector('.atlas-rewind').addEventListener('click',()=>{
      time=0;
      render();
    });
    canvas.className='atlas-canvas';
    canvas.setAttribute('aria-hidden','true');
    canvas.width=8;canvas.height=4;
    plot.append(canvas);
    plot.classList.add('atlas-ready');
    plot.after(controls);
    new ResizeObserver(resize).observe(plot);
    const observer=new MutationObserver(sync);
    observer.observe(deck,{attributes:true,attributeFilter:['data-playing','class']});
    observer.observe(scene,{attributes:true,attributeFilter:['data-phase','hidden']});

    const visibility=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      nearby=entry.isIntersecting;
      if(nearby)resize();
      else if(canvas.width>8){canvas.width=8;canvas.height=4}
      sync();
    },{rootMargin:'380px'});
    visibility.observe(scene);
    sync();
  }

  for(const scene of document.querySelectorAll('.hm-scene')) {
    const deck=scene.closest('.hematology-deck'), id=scene.dataset.plate;
    const duration={peakFlow:14,hyperinflation:10,allergicCurve:10,spirometry:7,spacer:4}[id]||6;
    mount(deck,scene,[(time,p)=>{field();drawings[id](time,p)},duration,Array(scene.querySelectorAll('.hm-stage').length).fill(.52)]);
  }
})();

(() => {
  function choosePhase() {
    const id=location.hash.slice(1);
    const deck=document.getElementById(id);
    if(!deck?.classList.contains('hematology-deck'))return;
    const phase=Number(new URLSearchParams(location.search).get('phase'));
    if(!Number.isInteger(phase)||phase<1)return;
    const button=deck.querySelectorAll('.hm-stage')[phase-1];
    if(button)button.click();
  }
  choosePhase();
  window.addEventListener('hashchange',choosePhase);
})();
