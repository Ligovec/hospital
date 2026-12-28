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
  function plasma(t,top,bottom,count=66,left=15,right=785) {
    const rng=random(12);
    for(let i=0;i<count;i++) {
      const x=mix(left,right,(rng()+t)%1), y=mix(top,bottom,rng())+Math.sin(t*tau+i)*2;
      const r=.7+rng()*1.5;
      line(x-3*r,y,x,y,'#b4edf340',r);
    }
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
  function smear(t,index) {
    field(7);
    const cells=[[85,116,43],[158,198,45],[55,265,50],[165,336,47],[655,124,41],[742,196,45],[623,276,50],[710,349,44]];
    cells.forEach(([x,y,r],i)=>fade(.56,()=>red(x,y,r,i*2,.89)));
    const scales=[1,1.02,1,.75,1.12], k=scales[index];
    const y=219;
    ctx.drawImage(leukocyte(index),400-160*k,y-160*k,320*k,320*k);
    const annotations=[
      [['Доли ядра',379,151],['Мелкие гранулы',339,295]],
      [['Две доли ядра',452,225],['Оранжевые гранулы',318,290]],
      [['Крупные гранулы',346,139],['Ядро под гранулами',420,256]],
      [['Крупное ядро',388,173],['Ободок цитоплазмы',466,286]],
      [['Почковидное ядро',315,167],['Вакуоли',430,223]]
    ][index];
    margins();
    annotations.forEach(([label,x,py],i)=>{
      const u=i?545:251,v=i?407:34;
      const pulse=(1+Math.cos(t*tau-i*Math.PI))*.5;
      const color=i?gold:ice;
      pointer(x,py,u,v,color);
      word(label,u,v,color,26);
      fade(.35+pulse*.65,()=>oval(x,py,12+8*pulse,12+8*pulse,null,color,2.4));
    });
  }

  function tissueCell(x,y,w,h,angle,seed) {
    local(x,y,angle,w/120,h/56,()=>{
      const contour='M-60 0 Q-54 -23 -14 -26 Q35 -30 60 0 Q52 25 14 26 Q-46 28 -60 0Z';
      curve(contour,linear(0,-29,0,29,'#aae8ed','#538ea7','#28556e','#4d8c99'),'#84ccd2',1.8);
      const rng=random(seed);
      for(let j=0;j<68;j++) {
        const a=tau*rng(),d=Math.sqrt(rng());
        oval(Math.cos(a)*49*d,Math.sin(a)*21*d,1.8,1,'#c0f6ea35');
      }
      nucleus(-3,0,24,12,.04,seed);
      curve('M-51 -6 Q-21 -31 36 -15',null,'#b3ffeb8c',1.2);
    });
  }
  function macrophage(t,reach) {
    const body=texture('macrophage',300,210,()=>{
      ctx.translate(150,106);
      const rng=random(33);
      const shape=new Path2D('M-80 -8 Q-107 -43 -74 -33 C-56 -32 -73 -81 -36 -67 Q-13 -52 -11 -82 Q-4 -99 16 -75 C40 -55 67 -91 70 -51 Q72 -32 92 -22 Q108 -10 78 7 C57 23 107 52 63 48 Q37 44 31 73 Q29 90 5 78 Q-27 56 -36 72 C-61 95 -50 39 -79 39 Q-99 39 -80 -8Z');
      local(0,0,0,1.39,.94,()=>{
        paint(shape,radial(-28,-20,125,'#d7c6ff','#a785d8','#6859a6','#392e6c'),'#c8adf7',2);
        scatter(13,520,0,0,74,['#4016753e','#fde4ff56'],1.5);
        for(let i=0;i<36;i++) {
          const a=rng()*tau,d=32+rng()*37;
          granule(d*Math.cos(a),d*Math.sin(a),rng()*5+2,'#ead2ff','#693188');
        }
      });
      nucleus(-24,4,50,37,-.37);
      nucleus(17,23,31,21,.25,18);
    });
    local(229,331-12*reach,Math.sin(t*tau)*.035,1,1,()=>{
      for(const side of [-1,1]) {
        const tip= -61-reach*74;
        const x=side*(54-30*reach)+38+35*reach;
        curve('M'+(side*96)+' -17 Q'+(side*106+23)+' '+(tip*.85)+' '+x+' '+tip+
          ' Q'+(x+side*35)+' '+(tip+45)+' 25 -15Z',linear(0,tip,0,-18,'#e2cbff','#9e83d1','#7965b1'));
      }
      ctx.drawImage(body,-150,-106,300,210);
    });
  }
  function filterWall() {
    const wall=texture('slit',W,H,()=>{
      const rng=random(74);
      for(const side of [-1,1]) {
        for(let i=0;i<20;i++) {
          const x=365+rng()*82;
          curve('M'+x+' '+(204+side*45)+' Q'+(x-66)+' '+(204+side*135)+' '+(x+17)+' '+(204+side*231),null,'#74dace35',2);
        }
        tissueCell(402,204+side*140,234,96,Math.PI/2,43);
        tissueCell(421,204+side*274,130,93,Math.PI/2,61);
      }
    });
    ctx.drawImage(wall,0,0,W,H);
  }
  // Draw a continuous biconcave disc through the slit, narrowing each slice locally.
  function deform(x,y,r,center,neck) {
    const img=redImage(false);
    const scale=img.width/240;
    const stretch=1+.64*Math.exp(-(((x-center)/108)**2));
    const width=2*r*stretch;
    const steps=Math.ceil(width*1.6);
    for(let i=0;i<steps;i++){
      const u=i/steps, px=x+width*(u-.5);
      const a=clamp((Math.abs(px-center)-neck)/72);
      const height=r*1.63*(.39+.61*a*a*(3-2*a));
      ctx.drawImage(img,scale*(20+u*200),20*scale,200*scale/steps,200*scale,px,y-height*.5,width/steps+.35,height);
    }
  }
  function spleen(t,sphere) {
    field(3);
    const tissue=texture('cords',W,H,()=>{
      const rng=random(34);
      for(let i=0;i<70;i++){
        const x=rng()*340;
        curve('M'+x+' 0 Q'+(x-280+rng()*460)+' 200 '+rng()*395+' 440',null,'#bd80b521',1+rng()*2);
      }
      ctx.fillStyle=linear(0,0,385,0,'#8533554d','#a12e4529','#14142c00');
      ctx.fillRect(0,0,385,H);
    });
    ctx.drawImage(tissue,0,0,W,H);
    plasma(t,185,224,29);
    for(let i=0;i<4;i++) {
      const x=562+i*61,y=57+((i*.27+t)%1)*321;
      fade(.52*Math.sin((y-57)/321*Math.PI),()=>red(x,y,36+i*2,-1+i*.7+t*.2,.56));
    }
    filterWall();
    const reach=sphere?ease(t,.41,.69)*(1-ease(t,.73,.96)):0;
    macrophage(t,reach);
    if(!sphere) {
      const x=92+605*ease(t,.02,.97);
      fade(1-ease(t,.88,1),()=>deform(x,204,53,402,23));
      fade(ease(t,.88,1),()=>red(92,204,53,0,.81));
    } else {
      const x=94+258*ease(t,.02,.39)-89*ease(t,.5,.75);
      const y=204+84*ease(t,.53,.78);
      const r=43-26*ease(t,.64,.82);
      fade(1-ease(t,.67,.81),()=>red(x,y,r,0,1,true));
      fade(ease(t,.79,1),()=>red(94,204,43,0,1,true));
    }
    margins();
    word('Селезёночный тяж',179,34,white,25);
    word('Венозный синус',615,34,ice,25);
    word('Щель',493,112,ice,23);
    pointer(409,196,493,112,ice);
    word('Макрофаг',173,407,'#dbbbff',25);
    pointer(193,357,173,407,'#dbbbff');
    word(sphere?'Задержка и захват':'Прохождение клетки',601,407,sphere?gold:rose,24);
  }

  function cellShape(t,retic) {
    field(1);
    if(!retic) {
      const vessel=texture('capillary',W,H,()=>{
        for(const side of [-1,1]) {
          const border=new Path2D();
          border.moveTo(0,220+side*200);
          for(let x=0;x<=W;x+=4) {
            const h=32+111*ease(Math.abs(x-400),28,263);
            border.lineTo(x,220+side*h);
          }
          border.lineTo(W,220+side*200);
          border.closePath();
          paint(border,'#377c8d40','#71cccda3',4);
          for(let i=0;i<9;i++){
            const x=28+93*i;
            const y=220+side*(56+111*ease(Math.abs(x-400),28,263));
            const angle=side*Math.sign(x-400)*.57*Math.sin(Math.PI*clamp((Math.abs(x-400)-28)/235));
            tissueCell(x,y,108,42,angle,i+22);
          }
        }
      });
      ctx.drawImage(vessel,0,0,W,H);
      plasma(t,198,242);
      const x=112+576*ease(t,.04,.94);
      fade(1-ease(t,.88,1),()=>deform(x,220,67,400,87));
      fade(ease(t,.88,1),()=>red(112,220,67,0,.81));
      margins();
      word('Сужение капилляра',400,35,ice,26);
      pointer(405,181,400,35,ice);
      word('Двояковогнутый диск',192,407,rose,23);
      word('Форма восстанавливается',604,407,white,23);
    } else {
      const u=ease(t,0,.81)*(1-ease(t,.88,1));
      const r=134-u*20;
      fade(.4,()=>{red(140,167,63,.4);red(656,291,63,-.44);});
      const offset=6*Math.sin(t*tau);
      red(400+offset,220,r,0,.97);
      const mesh=texture('retic',240,240,()=>{
        const rng=random(190);
        for(let i=0;i<27;i++) {
          let x=40+rng()*152,y=45+rng()*142;
          for(let j=0;j<6;j++){
            const a=x+rng()*28-14,b=y+rng()*28-14;
            if(Math.hypot(a-120,b-120)>102)continue;
            line(x,y,a,b,'#46236c',2.1);
            granule(x,y,3.8,'#c1a8ff','#482665');
            x=a;y=b;
          }
        }
      });
      fade(1-u,()=>ctx.drawImage(mesh,280+offset,100,240,240));
      margins();
      word('Ретикулоцит',400,36,rose,26);
      word('Остатки рибонуклеиновой кислоты исчезают',400,404,white,23);
    }
  }

  function platelet(x,y,r,angle,active) {
    const dot=texture(active?'activated':'platelet',110,110,()=>{
      ctx.translate(55,55);
      if(active) {
        for(let i=0;i<9;i++) {
          local(0,0,i*tau/9,1,1,()=>{
            const tip=-40-9*Math.cos(i*1.7);
            curve('M-16 -23 Q0 -27 4 '+tip+' Q4 -31 13 -23Z','#baa9f3','#b7a2eb',1.6);
          });
        }
      }
      paint(outline(30,active?6:1,12),radial(-9,-12,49,'#fff2ff','#ccafff','#8063bf','#493579'),'#ecd4ff',1.6);
      scatter(349,42,0,0,22,['#51316f99','#753778bf','#fff2ff95'],2.8);
    });
    local(x,y,angle,r/30,active?r/30:r/43,()=>ctx.drawImage(dot,-55,-55,110,110));
  }
  function vessels(gap=false,bleed=false) {
    const image=texture('vessel'+gap+bleed,W,H,()=>{
      const rng=random(163);
      for(const side of [-1,1]) {
        const y=208+side*114;
        if(!gap||side===-1) line(0,y+side*16,W,y+side*16,'#55bcca66',9);
        for(let i=0;i<=7;i++) {
          if(gap && side>0 && (i===3||i===4))continue;
          tissueCell(i*106+30,y,129,45,.04*Math.sin(i),i+47);
        }
        for(let i=0;i<75;i++){
          const x=rng()*W;
          curve('M'+x+' '+(y+side*23)+' q22 '+side*12+' 49 '+side*8,null,'#8bc5c251',1.4);
        }
      }
      if(gap && !bleed) {
        for(let i=0;i<9;i++) {
          const y=330+rng()*23;
          curve('M251 '+y+' C328 '+(y-33)+' 415 '+(y+19)+' 545 '+(y-7),null,i%2?'#b87837':'#ffce71',3);
        }
      }
    });
    ctx.drawImage(image,0,0,W,H);
  }
  function mesh(x,y,rx,ry,progress,seed=12) {
    const rng=random(seed);
    local(x,y,0,1,1,()=>{
      const points=[];
      for(let i=0;i<24;i++){
        const a=rng()*tau,d=Math.sqrt(rng());
        points.push([rx*Math.cos(a)*d,ry*Math.sin(a)*d]);
      }
      for(let i=0;i<points.length;i++){
        const [u,v]=points[i];
        for(let j=0;j<2;j++){
          const [a,b]=points[Math.floor(rng()*points.length)];
          const f=ease(progress,i/56,.45+i/46);
          if(f<=0)continue;
          const dx=mix(u,a,f),dy=mix(v,b,f);
          const fiber=new Path2D();
          fiber.moveTo(u,v);
          const cx=(u+dx)*.5+(dy-v)*.085;
          const cy=(v+dy)*.5+(u-dx)*.085;
          fiber.quadraticCurveTo(cx,cy,dx,dy);
          paint(fiber,null,'#a9622677',3);
          paint(fiber,null,j===1?'#fff5b4db':'#ffca65ca',1.65);
        }
      }
    });
  }
  function plug(t,phase) {
    field(4);
    plasma(t,127,275);
    for(let i=0;i<5;i++){
      const u=(i/5+t)%1;
      fade(.88*Math.min(1,12*u,12-12*u),()=>red(58+684*u,161+15*Math.sin(i*4+u*5),33,.26*Math.cos(i+u*4),.62));
    }
    vessels(true);
    const build=ease(t,.04,.76)*(1-ease(t,.9,1));
    if(phase===0) {
      for(let i=0;i<3;i++) {
        const u=(t+i/3)%1;
        fade(Math.sin(Math.PI*u),()=>platelet(40+710*u,234+12*Math.sin(i+u*6),19,u*4,false));
      }
    }
    if(phase>=1) {
      const bind=phase===1?build:1;
      for(let i=0;i<4;i++){
        const x=334+i*34;
        const y=327-33*bind;
        curve('M'+x+' 334 Q'+(x-26)+' '+(y-10)+' 392 '+y,null,'#7bf4ff',3.5);
        oval(x,334,4,4,ice);
      }
      const x=mix(170,392,bind),y=mix(219,274,bind);
      platelet(x,y,29,-.45*(1-bind),phase>1);
      if(phase===1) {
        for(let i=0;i<3;i++)oval(x-12+12*i,y+19,4,5,'#8bfcff');
      }
    }
    if(phase>=2) {
      const positions=[[317,282],[466,280],[357,225],[431,225],[394,185]];
      for(let i=0;i<positions.length;i++) {
        const [x,y]=positions[i];
        const f=phase===3?1:ease(build,.06+i*.095,.49+i*.122);
        const a=i%2?705:75;
        const px=mix(a,x,f),py=mix(247-i*10,y,f);
        if(phase===2 && f<.01) continue;
        if(f>.72) {
          const [u,v]=i<2?[392,274]:positions[i-2];
          const x1=mix(u,px,.27), y1=mix(v,py,.27);
          const x2=mix(u,px,.73), y2=mix(v,py,.73);
          line(x1,y1,x2,y2,'#64f8b5',6);
          line(x1,y1,x2,y2,'#e4ffb9',1.6);
        }
        fade(f*3,()=>platelet(px,py,27,i*1.6+f,f>.65));
      }
      if(phase===2) {
        for(let i=0;i<18;i++) {
          const u=(i/18+t*2)%1;
          fade(Math.sin(Math.PI*u),()=>oval(392+182*u*Math.cos(i*4),260-70*u*Math.abs(Math.sin(i*4)),3.6,3.6,'#ffe7a7'));
        }
      }
    }
    if(phase===3) mesh(399,252,159,92,.29+.71*build);
    margins();
    word(['Дефект эндотелия','Прикрепление тромбоцита','Связи между тромбоцитами','Укрепление пробки'][phase],400,36,white,27);
    const bottom=['Обнажённый коллаген','Фактор Виллебранда','Фибриноген','Сеть фибрина'][phase];
    const color=[gold,ice,'#8afcca',gold][phase];
    word(bottom,400,404,color,25);
    pointer([400,365,431,420][phase],[334,313,277,302][phase],400,404,color);
  }

  function stages(t,phase) {
    field(3);
    const leaking=phase===2;
    const recovery=phase===3;
    const u=ease(t,.06,.82)*(1-ease(t,.91,1));
    const density=[.36+.56*u,1,1,1-u][phase];
    vessels(leaking,leaking);
    plasma(t,135,279,phase===2?18:48);
    const speed=[1,.72,.44,.94][phase];
    for(let i=0;i<8;i++) {
      const x=(t+i/8)%1;
      const travel=x+(.016+.16*(1-speed))*Math.sin(tau*x);
      const pos=61+travel*670;
      const y=208+(i%2===0?1:-1)*(33-24*density*Math.exp(-(((pos-400)/146)**2)))
        +density*16*Math.sin((400-pos)/72);
      const r=25+i%3*2;
      fade(Math.min(1,11*x,11-11*x),()=>red(pos,y+7*Math.sin(x*5+i),r,.21*Math.cos(x*7+i),.64));
    }
    for(let i=0;i<(phase===0?8:phase===1?4:phase===2?1:6);i++){
      const a=(t+i*.18)%1;
      fade(Math.sin(a*Math.PI),()=>platelet(40+710*a,182+38*Math.sin(i+tau*a),12,a*3,false));
    }
    for(const [x,y,side] of [[302,118,1],[513,298,-1]]) {
      fade(Math.min(1,density*2),()=>{
        for(let i=0;i<8;i++){
          const a=i*1.35;
          platelet(x+71*Math.cos(a)*density,y+side*(12+54*Math.abs(Math.sin(a)))*density,17,a,true);
        }
        mesh(x,y+side*32,110,64,density,x);
      });
    }
    if(leaking) {
      for(let i=0;i<4;i++) {
        const f=(t+i/4)%1;
        fade(Math.sin(f*Math.PI),()=>red(348+36*Math.sin(5*i+f),257+123*f,24,1.3*f,.72));
      }
    }
    margins();
    word(['Отложение фибрина','Расход тромбоцитов и факторов','Микротромбы и кровотечение','При устранении причины'][phase],400,36,white,26);
    word(['Кровоток ещё сохранён','Кровоток замедляется','Кровь выходит через дефект стенки','Возможное восстановление кровотока'][phase],400,404,leaking?rose:ice,24);
  }

  function tubule() {
    const image=texture('tubule',W,H,()=>{
      const rng=random(12);
      for(const sign of [-1,1]) {
        const y=sign===1?292:144;
        for(let i=-1;i<12;i++){
          const x=i*74+22;
          local(x,y,0,1,sign,()=>{
            const cell='M-37 4 Q-14 -7 1 1 T36 3 L38 82 Q8 94 -38 84Z';
            curve(cell,linear(0,-3,0,89,'#a8e8ed','#548eb0','#366385','#263352'),'#7ab7c8',1.8);
            for(let j=0;j<90;j++){
              const px=rng()*60-30,py=rng()*64+12;
              oval(px,py,rng()*2,rng()*2,'#b4d2ec40');
            }
            nucleus(-2+rng()*10,48,20,19,.17,34+i);
            for(let j=0;j<7;j++){
              const x=-29+9*j;
              line(x,69,x,83,'#78bac378',1.7);
            }
          });
        }
        line(0,y+sign*90,W,y+sign*90,'#70adb6',3);
      }
    });
    ctx.drawImage(image,0,0,W,H);
  }
  function protein(x,y,angle) {
    local(x,y,angle,1,1,()=>{
      line(-5,0,5,0,'#ffb44a',5);
      oval(-7,0,7,5,linear(-9,-5,-9,6,'#fff2bd','#f39f32','#ae501e'),'#ffe2a6',1);
      oval(7,0,7,5,linear(-9,-5,-9,6,'#fff2bd','#f39f32','#ae501e'),'#ffe2a6',1);
    });
  }
  function myeloma(t,phase) {
    field(6);
    tubule();
    const growth=phase ? .38+.62*ease(t,.04,.79)*(1-ease(t,.91,1)) : 0;
    const start=560-(110+170*growth)/2;
    plasma(t,162,271,53,20,phase?start:780);
    const rng=random(412);
    for(let i=0;i<27;i++){
      const p=(t+rng())%1;
      const distance=phase ? (1-(1-p)**1.55)*(start-41) : p*740;
      fade(Math.min(1,11*p,11-11*p),()=>protein(30+distance,163+103*rng()+Math.sin(p*tau)*6,8*p+i));
    }
    // Wavy blue strands represent tubular uromodulin, orange pairs are light chains.
    for(let i=0;i<5;i++){
      const x=phase?491+i*15:310+i*79;
      const y=174+i*20;
      const path=new Path2D();
      for(let j=0;j<=110;j+=2){
        path.lineTo(x+j,y+Math.sin(j*.13+i+tau*t)*9);
      }
      paint(path,null,'#75eaf3',3.4);
    }
    if(phase) {
      const cast=texture('cast',316,166,()=>{
        const rng=random(45);
        const shape=new Path2D('M8 88 Q10 15 38 14 Q141 5 272 12 Q306 17 308 87 Q305 147 278 151 Q140 161 32 150 Q5 143 8 88Z');
        paint(shape,linear(0,9,0,159,'#fff4cd','#e5ad6a','#b56c4e','#81506b'),'#fdde9c',2);
        ctx.save();ctx.clip(shape);
        for(let i=0;i<44;i++) {
          const x=rng()*305,y=rng()*158;
          curve('M'+x+' '+y+' q18 -21 38 0 t38 0 t38 0',null,'#9bfbffaf',3);
        }
        for(let i=0;i<72;i++) protein(rng()*314,rng()*166,rng()*tau);
        for(let i=0;i<670;i++) oval(rng()*316,rng()*166,1.4,1.4,'#ffe9b657');
        ctx.restore();
      });
      const w=110+170*growth,h=80+84*growth;
      ctx.drawImage(cast,560-w/2,219-h/2,w,h);
    }
    margins();
    word(phase?'Цилиндр перекрывает просвет':'Просвет дистального канальца',400,33,white,26);
    if(phase) pointer(560,163,490,33,gold);
    word('Свободные лёгкие цепи',204,404,gold,23);
    word('Уромодулин',616,404,ice,23);
    protein(206,364,.14);
    curve('M576 364 q10 -13 20 0 t20 0 t20 0 t20 0',null,ice,4);
  }

  const plates = {
    'cell-shape': [cellShape, 6, [.46,.14]],
    'white-cells': [smear, 5, [0,0,0,0,0]],
    'platelet-plug': [plug, 6, [.35,.71,.83,.82]],
    'spherocyte': [spleen, 6, [.52,.42]],
    'myeloma-cast': [myeloma, 7, [.42,.8]],
    'dic-stages': [stages, 7, [.66,.45,.54,.79]]
  };
  function mount(deck, [draw, duration, keyframes]) {
    const plot=deck.querySelector('.rx-diagram');
    const scene=deck.querySelector('.hm-scene');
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
    let index=Number(scene.dataset.phase), time=keyframes[index], rate=1;
    let last=0,frameId=0;
    function render() {
      ctx=context;
      ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      ctx.lineCap=ctx.lineJoin='round';
      draw(time,index);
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
      const next=Number(scene.dataset.phase);
      if(next!==index) {
        index=next;
        time=deck.dataset.playing==='true' ? 0 : keyframes[index];
        render();
      }
      if(deck.dataset.playing==='true' && !deck.classList.contains('original')) {
        if(!frameId)frameId=requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        frameId=0;
        last=0;
      }
    }
    function resize() {
      const w=Math.min(2400,Math.round(Math.max(canvas.clientWidth,plot.clientWidth)*Math.max(1.6,devicePixelRatio)));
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
    resize();
    plot.append(canvas);
    plot.classList.add('atlas-ready');
    plot.after(controls);
    new ResizeObserver(resize).observe(plot);
    const observer=new MutationObserver(sync);
    observer.observe(deck,{attributes:true,attributeFilter:['data-playing','class']});
    observer.observe(scene,{attributes:true,attributeFilter:['data-phase']});
    sync();
  }
  for(const [key,plate] of Object.entries(plates)){
    const deck=document.getElementById('hm-'+key);
    if(deck && deck.hasAttribute('data-enhanced'))mount(deck,plate);
  }
})();
