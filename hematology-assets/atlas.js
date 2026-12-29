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

  // Shared microscope optics. Only the current plate uses an animation clock.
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
  function cell(type,x,y,r,angle=0){
    if(typeof type==='number'){
      local(x,y,angle,r/136,r/136,()=>ctx.drawImage(leukocyte(type),-160,-160,320,320));return;
    }
    if(type==='red'||type==='sphere')return red(x,y,r,angle,type==='red'?.82:1,type==='sphere');
    if(type==='platelet')return platelet(x,y,r,angle,false);
    const spr=texture('type:'+type,264,264,()=>{
      ctx.translate(132,132);
      const fat=type==='fat', ret=type==='ret', eryth=type==='ery', blast=type==='blast';
      const colors=fat?['#fffae4','#fad78e','#af7544']:ret||eryth?['#fff2e5','#fc949f','#a84a76']:blast?['#fff8ff','#d0b1fd','#705fa6']:['#e1fffa','#7ed7de','#376d97'];
      paint(outline(100,type==='mac'?18:3,11),radial(-35,-42,158,...colors),'#d0edff',2);
      scatter(17,330,0,0,94,['#fceaff44','#4b387529'],2.5);
      if(fat)nucleus(70,40,9,23,.5);
      else if(ret){
        for(let i=0;i<6;i++)local(0,0,i*1.04,1,1,()=>curve('M-24 13 Q-48 38 -18 50 T21 46 L5 31',null,'#64477a',4));
      }else if(type==='mega'){
        for(let i=0;i<6;i++)nucleus(36*Math.cos(i),34*Math.sin(i),33,27,i,4+i);
        scatter(13,130,0,0,92,['#a465b477','#ffffff5e'],4);
      }else if(type==='mac'){
        nucleus(-28,-11,47,37,-.75);nucleus(-40,23,31,34);
        for(let i=0;i<15;i++)granule(56*Math.cos(i*2),69*Math.sin(i*2),5+i%6,'#cbfff8','#478999');
      }else if(type==='plasma'){
        nucleus(-40,8,47,48);oval(23,0,21,32,'#d7fafd99');
        for(let i=0;i<6;i++)curve('M18 '+(-84+i*5)+' Q'+(146-i*10)+' -3 25 '+(83-i*5),null,'#31598dba',3);
      }else{
        const radius=eryth?40:blast?81:69;
        nucleus(-4,-2,radius,radius*.98,.2);
        if(blast||type==='stem')for(let j of [-1,1])granule(j*30,j*18,11,'#edd3ff','#9566cf');
        if(type==='promo')scatter(85,170,0,0,94,['#702064','#93377b'],5);
      }
      curve('M-80 -43 Q-42 -114 40 -85',null,'#ffffffaa',3);
    });
    local(x,y,angle,r/100,r/100,()=>ctx.drawImage(spr,-132,-132,264,264));
  }
  function antibody(x,y,a=0,k=1,c=gold){
    local(x,y,a,k,k,()=>{
      for(const [color,w] of [['#132138',10],[c,7],['#fff8db',1.8]]){
        curve('M-15 -17 L0 0 L15 -17 M0 0 V23',null,color,w);
      }
      for(const side of [-1,1])line(12*side,-4,22*side,-16,c,4);
    });
  }
  function coat(t,x,y,r,n,col=gold){
    for(let i=0;i<n;i++){
      const a=tau*i/n,d=r+18+14*(1-ease(t,0,.4))*(i%2);
      antibody(x+d*Math.cos(a),y+d*Math.sin(a),a-Math.PI/2,.83,col);
    }
  }
  function burst(t,x,y,r,col=rose){
    const rng=random(129);
    for(let i=0;i<36;i++){
      const a=rng()*tau,d=r*(.4+rng()*.56)*t;
      fade(1-ease(t,.78,1),()=>bead(x+Math.cos(a)*d,y+Math.sin(a)*d,2+rng()*5,col));
    }
  }
  function flowing(t,n=9,speed=1,kind='red',lo=135,hi=285,start=35,end=765){
    const rng=random(723);
    for(let i=0;i<n;i++){
      const a=loop(i/n+speed*t),y=mix(lo,hi,(i%3+.28+rng()*.4)/3);
      fade(Math.min(a,1-a)*14,()=>cell(kind,mix(start,end,a),y+5*wave(a),kind==='platelet'?11:21+rng()*5,.55*wave(a+i*.11)));
    }
  }
  function vessel(t,n=7,gap=false){vessels(gap,gap);plasma(t,120,294);flowing(t,n)}
  function conduit(d,t,w=48){
    for(const [c,k] of [['#70c6cb',1],['#265973',.91],['#17324a',.67]])curve(d,null,c,w*k);
    ctx.save();ctx.setLineDash([6,24]);ctx.lineDashOffset=-t*180;curve(d,null,'#ff8387',w*.27);ctx.restore();
  }
  function organ(type,x,y,r){
    const paths={
      kidney:'M38 -89 C-38 -134 -95 -38 -81 33 C-68 108 22 119 48 73 C68 33 11 43 23 0 C36 -39 92 -44 38 -89Z',
      spleen:'M-64 -70 C-15 -113 83 -98 83 -36 C83 16 24 12 13 61 C-1 116 -75 94 -83 33 Q-99 -23 -64 -70Z',
      liver:'M-104 33 Q-109 -65 -12 -68 L106 -53 Q86 18 2 28 Q-28 37 -78 68 Q-104 76 -104 33Z',
      stomach:'M-50 -98 L-14 -98 Q-15 -41 10 -53 C99 -99 117 45 30 63 C-29 77 -46 30 -70 79 L-105 70 Q-92 22 -41 27 C10 35 -47 -3 -50 -98Z',
      node:'M-84 -12 C-62 -105 93 -111 91 -8 C89 39 39 17 14 55 C-16 102 -100 74 -84 -12Z',
      bone:'M-72 -55 C-115 -60 -105 -98 -80 -99 C-55 -119 -28 -85 -38 -63 Q-32 -4 28 57 C66 40 95 78 71 94 C61 116 21 117 10 82 Q-32 31 -72 -55Z'
    };
    const blue=type==='node',bone=type==='bone';
    local(x,y,0,r/100,r/100,()=>{
      const p=new Path2D(paths[type]);
      paint(p,radial(-52,-54,173,...(blue?['#9bf6e2','#3b989e','#164453']:bone?['#fff8da','#e1b987','#814f40']:['#ffbeb4','#bd4d65','#5d1f4a'])),blue?ice:bone?gold:rose,3);
      ctx.save();ctx.clip(p);
      scatter(56,460,0,0,112,['#fff4d625','#41194044'],2);
      if(bone)curve('M-68 -72 Q-45 0 42 79',null,'#b64450',20);
      else if(type==='stomach')for(let j=0;j<5;j++)curve('M'+(15+j*11)+' -32 Q'+(62+j*8)+' 16 -9 '+(24+j*6),null,'#8e365d',4);
      else if(blue)for(let j=0;j<10;j++)oval(63*Math.cos(j*.63),51*Math.sin(j*.63)-6,14,13,'#13386766','#89e4d9',2);
      else for(let j=0;j<9;j++){
        const a=j*.69;curve('M15 7 Q-14 -3 '+(72*Math.cos(a))+' '+(77*Math.sin(a)),null,'#ffd9bc75',2);
      }
      ctx.restore();
    });
  }
  function marrowBed(t,x,mode,r=122){
    const fat=mode==='empty',rng=random(70);
    oval(x,213,r,r,radial(x,203,r,'#754560','#592d4c','#2d263c'),'#ce8981',5);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      cell('fat',x+Math.cos(a)*r*.69,213+Math.sin(a)*r*.69,r*(fat?.29:.16),a);
    }
    if(fat)cell('fat',x+4,209,r*.34);
    for(let i=0;i<(fat?5:mode==='sparse'?9:30);i++){
      const a=i*2.4,d=r*.78*Math.sqrt((i+.3)/(fat?5:mode==='sparse'?9:30));
      let type=mode==='blasts'?'blast':mode==='mega'?'ery':mode==='cll'?3:mode==='poly'?['red','ery','red',0,'platelet'][i%5]:['ery',0,'stem','red','platelet'][i%5];
      cell(type,x+d*Math.cos(a)+2*wave(t+i*.12),213+d*Math.sin(a),r*(mode==='mega'?.22:fat?.11:.14+rng()*.04),a);
    }
  }
  function pile(t,x,k,n=8,r=35){
    for(let i=n-1;i>=0;i--){
      const a=i*2.4,d=Math.sqrt(i)*r*1.13;
      cell(Array.isArray(k)?k[i%k.length]:k,x+d*Math.cos(a)+3*wave(t+i*.18),218+d*Math.sin(a),r,i);
    }
  }
  function tube(x,t,levels,clot=0){
    local(x,210,0,1,1,()=>{
      curve('M-63 -117 V78 A63 52 0 0 0 63 78 V-117Z','#9ad9ef20','#c9edff',3);
      ctx.save();ctx.clip(new Path2D('M-54 -74 V77 A54 44 0 0 0 54 77 V-74 Z'));
      ctx.fillStyle=linear(-55,0,55,0,'#935428','#ffdf89','#cf8643');ctx.fillRect(-60,-74,120,210);
      ctx.fillStyle=linear(-53,0,53,0,'#781b42','#ea5562','#841537');ctx.fillRect(-60,levels,120,210);
      if(levels>-74)line(-56,levels,56,levels,'#fff3d4',6);
      if(levels===-74)for(let i=0;i<18;i++)red(-36+i%3*36,-58+Math.floor(i/3)*31+4*wave(t+i*.12),14,i);
      if(clot)mesh(0,22,82,123,clot);
      ctx.restore();
      oval(0,-117,64,10,'#b0e1ff44','#bfedff',3);line(-44,-95,-44,74,'#ffffff66',6);
    });
  }
  function mapFlow(t,a,b,c,stop=-1){
    const p=[138,400,662];
    for(let i=0;i<2;i++){
      const x=p[i]+88,u=p[i+1]-88;
      arrow(x,213,u,213,stop===i?rose:teal);
      if(stop===i)line(u-7,185,u-7,241,rose,6);
      tracer(t,x,213,u-10,213,stop===i?rose:gold,3,5);
    }
    [a,b,c].forEach(([k,name],i)=>{
      const x=p[i];
      if(k in {kidney:1,liver:1,stomach:1,node:1,spleen:1,bone:1})organ(k,x,210,70);
      else if(k==='marrow')marrowBed(t,x,'normal',76);
      else if(k==='net')mesh(x,208,88,87,.66+.26*wave(t));
      else if(k==='dna')helix(t,x,210,false);
      else if(k[0]===':')molecule(x,210,k.slice(1),i===stop?rose:teal,54,t);
      else cell(k,x,210+4*wave(t+i*.3),64);
      label(name,x,332,white,245,24);
    });
  }
  function molecule(x,y,name,c,r,t){
    for(let j=0;j<6;j++){
      const a=j*tau/6+.08*wave(t);
      granule(x+.72*r*Math.cos(a),y+.69*r*Math.sin(a),r*.42,c,'#274263');
    }
    oval(x,y,r*.92,r*.92,radial(x-r*.35,y-r*.5,r*1.5,'#405579','#101e3b'),c,2);
    label(name,x,y,c,r*1.78,27);
  }
  function helix(t,x,y,block){
    for(let i=-6;i<=6;i++){
      const j=i*11,u=wave(t+i/12)*32;
      line(x+j,y-u,x+j,y+u,block&&Math.abs(i)===3?rose:'#9cc9df',block&&Math.abs(i)===3?10:4);
      bead(x+j,y-u,6,teal);bead(x+j,y+u,6,gold);
    }
  }
  const newPlates={};
  function plate(id,titles,draw){
    newPlates[id]=[(t,p)=>{
      field(41);
      draw(t,p);
      caption(...titles[p].split('|'));
    },5.5,titles.map(()=>.62)];
  }
  function pathPlate(id,frames){
    plate(id,frames.map(f=>f[0]),(t,p)=>mapFlow(t,...frames[p].slice(1)));
  }

  plate('blood-components',['Цельная кровь|Перемешанные клетки|Эритроциты, лейкоциты и тромбоциты в плазме','Разделение по плотности|Слои в пробирке|Лейкоциты и тромбоциты образуют тонкий слой'],(t,p)=>{
    if(!p){vessel(t,11);cell(0,395+55*wave(t),219,60);flowing(t,8,1,'platelet')}
    else {tube(229,t,28);for(const [y,s,c] of [[169,'Плазма',gold],[238,'Светлый слой',ice],[289,'Эритроциты',rose]]){
      line(284,y,411,y,c,2);bead(295+100*loop(t),y,5,c);label(s,560,y,c,285);
    }}
  });
  function megakaryocyte(t,release){
    for(let i=0;i<5;i++)tissueCell(447,93+i*65,81,39,1.58,i);
    plasma(t,85,337,29,483,775);
    cell('mega',212,215,119,.04*wave(t));
    for(let i=0;i<3;i++){
      const y=159+i*55,tip=(release?528:392)+13*wave(t+i*.28);
      const d='M295 '+y+' Q385 '+(y+i*19-17)+' '+tip+' '+(y+6*wave(t));
      curve(d,null,'#6555ab',16);curve(d,null,'#c7bbea',9);
      platelet(tip,y+6*wave(t),15,i,false);
    }
    if(release)flowing(t,10,1,'platelet',114,312,553,775);
    else tracer(t,70,95,146,153,gold,4,8);
  }
  plate('platelet-production',['Мегакариоцит|Синусоид|Выросты цитоплазмы вытягиваются к сосуду','Отростки клетки|Тромбоциты|Фрагменты цитоплазмы отделяются в кровоток'],(t,p)=>megakaryocyte(t,p));
  plate('fetal-sites',['Желточный мешок|Ранний зародыш|Первые клетки крови образуют кровяные островки','Заселение печени|Печень плода|Здесь расширяется популяция предшественников','Печень плода|Костный мозг|Участки кроветворения меняются постепенно'],(t,p)=>{
    if(p===0){
      oval(197,218,122,116,radial(172,175,155,'#d7a665','#875038','#58394c'),gold,4);
      for(let j=0;j<20;j++)cell('ery',197+87*Math.cos(j*.314),218+83*Math.sin(j*.314),12+2*wave(t+j/20));
      curve('M545 109 C433 197 484 356 618 312 Q560 283 589 211 C673 194 654 70 545 109Z',linear(485,135,617,326,'#ffb098','#b14a6e'),'#ffdfae',3);
      curve('M546 147 C493 202 526 278 546 282',null,ice,9);tracer(t,520,184,539,269,rose,4,7,-14);label('Область аорты',602,353,ice,344,23);
    }else{
      if(p===1)pile(t,182,'stem',7,32);else organ('liver',183,208,120);
      if(p===1)organ('liver',607,214,124);else marrowBed(t,610,'normal');
      arrow(316,211,466,211);tracer(t,319,211,465,211,teal,4,9,-30);
    }
  });
  plate('adult-marrow',['Позвоночник и рёбра|Тазовые кости|Красный мозг сохраняется в плоских костях и позвонках','Проксимальный отдел|Диафиз|В диафизе у взрослого преобладает жировая ткань'],(t,p)=>{
    if(!p){
      for(let i=0;i<10;i++){
        const y=94+24*i;
        oval(190,y,29,12,'#e1ba95',gold,2);oval(190,y,17,7,'#c34256');
        if(i<8)for(const d of [-1,1])local(190,y,0,d,1,()=>{curve('M21 0 Q133 -32 123 7 Q114 35 45 43',null,'#f2cd9e',10);curve('M21 0 Q133 -32 123 7 Q114 35 45 43',null,'#ba5557',4)});
      }
      for(const d of [-1,1])local(585,194,0,d,1,()=>{
        curve('M0 39 C48 31 16 -89 126 -89 Q184 -54 115 10 Q79 35 98 82 Q48 166 4 111 L0 82 Q54 120 62 70 Q37 42 0 64Z','#c55a68','#eec39b',12);
        scatter(51,120,88,-35,41,['#ffbd95aa','#91374daa'],2);tracer(t,84,-34,71,22,rose);
      });
    }else{
      curve('M257 152 Q465 177 675 161 Q738 219 675 272 Q426 238 257 271 C115 398 42 247 80 202 C41 104 193 48 257 152Z','#deaf83','#ffe7ca',7);
      curve('M224 176 L662 187 L662 239 L224 244Z','#a26a43');for(let i=0;i<16;i++)cell('fat',293+(i%8)*51,192+43*(i%2),21);
      marrowBed(t,173,'normal',88);
    }
  });
  for(const key of ['hero','marrow-niche'])plate(key,['Костный мозг|Сосудистая стенка|Предшественники созревают в окружении стромы','Эритроидный островок|Синусоид|Молодые безъядерные клетки выходят в кровь'],(t,p)=>{
    for(let j=0;j<4;j++)tissueCell(424,93+j*76+(j>=2?28:0),82,41,1.56,14+j);
    cell('mac',190,212,69);for(let i=0;i<9;i++)cell(i%3?'ery':'stem',190+101*Math.cos(i*tau/9),212+100*Math.sin(i*tau/9),28+3*wave(t+i/9));
    if(p){cell('ret',319+385*t,220,25,0);flowing(t,5,1,'red',109,322,478,763)}
    else {tracer(t,240,187,309,134,teal);cell('ery',343,209,29);cell('ret',355,281,24);plasma(t,113,308,34,467,759)}
  });
  plate('lymphoid-organs',['Костный мозг|Тимус|Созревание B- и T-лимфоцитов','Лимфатический узел|Селезёнка|Антигены поступают с лимфой или кровью'],(t,p)=>{
    if(p){organ('node',196,208,122);organ('spleen',599,211,117);tracer(t,42,156,147,198,teal,5,7);flowing(t,4,1,'red',135,294,635,759)}
    else {marrowBed(t,196,'normal',110);for(let j of [-1,1]){oval(596+j*44,208,56,110,radial(590+j*42,190,113,'#f2c5bd','#a6537e'),rose,2,j*.17);for(let i=0;i<7;i++)cell(3,595+j*(42+i%2*18),125+i*26,13,i)}}
    for(let i=0;i<2;i++){let x=200+i*400;cell(3,x+12*wave(t),274,40);label(p?['Лимфа','Кровь'][i]:['B-клетки','T-клетки'][i],x,346,ice)}
  });
  plate('lineage-map',['Стволовая клетка|Две основные ветви|Самообновление сохраняет пул стволовых клеток','Миелоидная ветвь|Разные потомки|Эритроциты, гранулоциты, моноциты и тромбоциты','Лимфоидная ветвь|Лимфоциты|B-клетки, T-клетки и естественные киллеры'],(t,p)=>{
    cell('stem',123,219,65);arrow(202,219,316,219);tracer(t,209,219,303,219);
    cell(p===2?3:'stem',387,219,55);const types=[['ery',3],['red',0,4,'platelet'],[3,3,3]][p];
    types.forEach((type,i)=>{
      const y=217+(i-(types.length-1)/2)*(p===1?73:110);
      arrow(453,218,580,y);tracer(t,453,218,580,y,teal,3,5);cell(type,625,y,32);
      label([['Миелоидная','Лимфоидная'],['Эритроцит','Нейтрофил','Моноцит','Тромбоцит'],['B','T','Киллер']][p][i],723,y,white,120,22);
    });
  });
  plate('erythroid-stages',['Эритробласт|Созревание|Клетка накапливает гемоглобин, хроматин уплотняется','Вытеснение ядра|Ретикулоцит|Ядро с ободком цитоплазмы отделяется','Ретикулоцит|Эритроцит|Остатки клеточных структур постепенно исчезают'],(t,p)=>{
    if(p===0){cell('stem',178,210,113);cell('ery',615,210,89);helix(t,397,210,false)}
    if(p===1){
      const a=ease(t,0,.98);
      cell("ret",298+100*a,217,110,.12*wave(t));
      oval(277-112*a,216,49,47,'#eb899b');nucleus(277-112*a,216,39,39);
      cell('mac',78,216,50);cell('ret',647,216,73);arrow(522,216,555,216);
    }
    if(p===2){cell('ret',185,218,100,.1*wave(t));arrow(327,218,469,218);tracer(t,340,218,462,218);red(607,218,94,.14*wave(t))}
  });
  for(const key of ['epo-loop','erythrocytosis'])plate(key,key==='epo-loop'?['Гипоксия|Эритропоэтин|Почка усиливает секрецию эритропоэтина','Почка|Костный мозг|Сигнал поддерживает эритроидных предшественников','Доставка кислорода ↑|Эритропоэтин ↓|Восстановление оксигенации ослабляет стимул']:['Автономный клон|Эритропоэтин ↓|Клон продолжает расти при слабом стимуле','Гипоксия|Эритропоэтин ↑|Костный мозг отвечает на внешний сигнал'],(t,p)=>{
    const primary=key==='erythrocytosis'&&!p, low=primary||p===2;
    organ('kidney',152,216,119);marrowBed(t,622,primary?'poly':'normal',106);
    arrow(248,176,488,176);tracer(t,247,176,490,176,gold,low?1:7,8,-14);label('Эритропоэтин',370,121,gold,231,24);
    flowing(t,low?7:2,-1,'red',244,309,244,506);
    if(primary)label('Клон',614,345,rose);
  });
  plate('tube-tests',['Тканевой фактор|Фактор VII','Контактный активатор|Факторы XII, XI, IX, VIII','Добавленный тромбин|Фибриноген → фибрин'].map(x=>x+'|Регистрируют время до образования сгустка'),(t,p)=>{
    tube(562,t,125,ease(t,.35,.85));molecule(219,192,['ТФ','Контакт','IIa'][p],teal,65,t);tracer(t,302,194,541,109,gold,4,7,-53);
    oval(675,234,52,52,'#17213b',ice,3);line(675,234,675+37*Math.sin(t*tau),234-37*Math.cos(t*tau),gold,5);
    label(['Тканевой фактор','Активация контактом','Тромбин'][p],220,304,ice);
  });
  pathPlate('local-brakes',[
    ['Связывание Xa|Блок комплекса|Ингибитор ограничивает запуск свёртывания',[':Xa','Фактор Xa'],[':TFPI','Ингибитор'],[':VIIa','Тканевой фактор + VIIa'],1],
    ['Антитромбин|Связанный фермент|Антитромбин нейтрализует тромбин и Xa',[':IIa','Тромбин'],[':АТ','Антитромбин'],[':IIa','Нет активности'],1],
    ['Протеин C|Протеин S|Инактивация кофакторов Va и VIIIa',[':IIa','Тромбин на стенке'],[':C + S','Активный C и S'],[':Va','Расщепление Va'],1]
  ]);
  plate('clot-removal',['Сшитый фибрин|Устойчивый сгусток|Сеть удерживает клетки в зоне повреждения','Плазминоген|Плазмин|На фибрине образуется активный фермент','Распад волокон|Фрагменты фибрина|Среди продуктов распада появляются D-димеры'],(t,p)=>{
    vessel(t,3);const a=p===2?ease(t,.1,.9):0;
    fade(1-a*.92,()=>mesh(378,218,242,127,1));
    for(let i=0;i<7;i++)platelet(206+51*i,200+40*Math.sin(i),14,i,true);
    if(p)for(let i=0;i<7;i++)bead(178+i*55,212+54*wave(t+i*.1),11,teal);
    if(p===2)for(let i=0;i<7;i++)local(390+t*295,140+i*24,i+t*4,1,1,()=>{line(-9,0,9,0,gold,6);bead(-10,0,6);bead(10,0,6)});
  });
  for(const id of ['hemophilia','emicizumab','cell-coagulation'])plate(id,{
    'cell-coagulation':['Инициация|Первые порции тромбина|Тканевой фактор и VIIa запускают активацию X','Амплификация|Активация тромбоцитов|Тромбин активирует тромбоциты и кофакторы','Распространение|Фибрин|Комплексы на мембране усиливают образование тромбина'],
    hemophilia:['Комплекс IXa и VIIIa|Активация X|Образуется достаточно тромбина и фибрина','Недостаточность теназы|Мало тромбина|Сгусток хуже укрепляется фибрином'],
    emicizumab:['Фактор VIIIa|Сближение IXa и X|Кофактор усиливает активацию фактора X','Эмицизумаб|Связывание IXa и X|Два разных участка антитела связывают два фактора']
  }[id],(t,p)=>{
    const init=id==='cell-coagulation'&&!p,weak=id==='hemophilia'&&p,ab=id==='emicizumab'&&p;
    const amp=id==='cell-coagulation'&&p===1;
    for(let i=0;i<32;i++){
      const x=52+i*14,y=292+9*Math.cos(i*.21);
      line(x,y,x+2,y+26,'#7fa4d1',6);bead(x,y,6,teal);bead(x+1,y+26,6,violet);
    }
    label(init?'Клетка с тканевым фактором':'Поверхность тромбоцита',272,349,ice,445,23);
    molecule(158,225,init?'VIIa':amp?'IIa':'IXa',teal,44,t);
    molecule(385,221,amp?'V':'X',gold,41,t);
    if(ab)antibody(271,151,Math.PI,3.8,rose);
    else fade(weak?.18:1,()=>molecule(270,212,init?'ТФ':amp?'VIII':'VIIIa',violet,51,t));
    if(weak)line(233,175,302,250,rose,7);
    arrow(449,212,555,212);tracer(t,451,212,558,212,gold,weak?1:5);
    if(amp)platelet(650,213,78,t*.65,true);
    else if(id==='hemophilia'||(id==='cell-coagulation'&&p===2)){mesh(656,219,127,140,(weak?.19:.85)+.13*wave(t));platelet(650,210,21,t,true)}
    else molecule(656,210,'Xa',teal,61,t);
  });

  plate('balance',['Потеря крови|Выход из сосуда|Теряются и плазма, и эритроциты','Мало предшественников|Мало новых клеток|Снижено образование эритроцитов','Разрушение клеток|Компенсация|Срок жизни эритроцита сокращён'],(t,p)=>{
    if(!p){
      vessel(t,6,true);for(let i=0;i<3;i++){let u=loop(t+i/3);fade(1-ease(u,.77,1),()=>red(384+43*i,216+166*u,24,u))}return;
    }
    marrowBed(t,175,p===1?'sparse':'normal');
    flowing(t,p===1?2:8,1,'red',120,297,330,681);
    if(p===2){cell('mac',699,210,69);burst(t,643,219,76)}
    else arrow(335,322,718,322,ice);
  });
  plate('bloodLoss',['До кровопотери|Сразу после потери','Исходная проба|После притока жидкости'].map((s,i)=>s+'|'+(i?'После разведения доля эритроцитов снижается':'В равных пробах доля клеток ещё сходна')),(t,p)=>{
    tube(162,t,19);tube(630,t,p?62:19);
    if(p){tracer(t,394,89,394,178,teal,4,8);label('Жидкость',394,226,ice,240)}
    else {red(398,153+130*t,32,t);tracer(t,367,110,367,320,rose,6,6);tracer(t,430,110,430,320,gold,5,7)}
    label('Равные объёмы проб',400,344,ice,415,22);
  });
  plate('indices',['Обычный размер|Микроциты|Уменьшенный диаметр и широкое просветление','Обычный размер|Макроовалоциты|Крупные овальные клетки в мазке'],(t,p)=>{
    for(let i=0;i<2;i++)for(let j=0;j<6;j++){
      const x=89+i*397+(j%3)*110,y=147+Math.floor(j/3)*130;
      red(x,y,i?(p?60:34):48,.6*wave(t+j/6),i&&p?.71:.95);
      if(i&&!p)oval(x,y,21,19,'#ffded3a6');
    }
    line(396,91,396,339,'#8dcad966',2);line(42,336,742,336,'#cbf0fc66',1);
  });
  plate('iron',['Истощённое депо|Мало железа в плазме|Потери превышают поступление','Ферропортин закрыт|Мало доступного железа|Гепсидин препятствует выходу железа из макрофага'],(t,p)=>{
    cell('mac',210,214,119);for(let i=0;i<(p?24:3);i++)bead(232+48*Math.cos(i*2.39)*Math.sqrt(i/24),222+73*Math.sin(i*2.39)*Math.sqrt(i/24),6,gold);
    for(let j of [-1,1])line(309,216+j*15,360,216+j*15,teal,13);
    if(p){molecule(377,213,'',rose,21,t);tracer(t,362,97,375,183,rose,3,7)}
    else tracer(t,362,217,538,217,gold,1,7);
    flowProtein(t,557,235);red(666,210,67,.16*wave(t));label('Макрофаг',215,359,ice,260,23);label('Эритроцит',654,335,rose);
  });
  function flowProtein(t,x,y){for(let j=0;j<3;j++)protein(x+12*wave(t+j/3),y-70+j*61,t+j)}
  function intestinal(t,step,b12){
    if(b12)organ('stomach',136,201,97);else for(let j=0;j<(step===1?2:5);j++)bead(100+27*j,204+10*wave(t+j/4),11,teal);
    for(let i=0;i<5;i++){
      const x=316+i*41,h=step===2?48:138+13*Math.cos(i);
      curve('M'+x+' 286 v-'+h+' q16 -42 32 0 V286Z',linear(x,120,x+28,230,'#f9b9a2','#9d526f'),'#ffcbba',2);
      nucleus(x+15,260,8,16);
      for(let j=0;j<6;j++)line(x+4+j*5,286-h-11,x+4+j*5,286-h-27,rose,2);
    }
    line(313,288,518,288,teal,8);cell('ery',672,213,74);
    const limited=step===1||step===2;
    tracer(t,172,111,404,103,gold,step===1?1:6,7,-11);
    if(!limited)tracer(t,405,105,407,281,gold,4,7);
    tracer(t,505,289,635,264,gold,limited?1:5,6);
    label(b12?'Желудок':'Пища',131,337,ice,213,24);label(b12?'Подвздошная кишка':'Тонкая кишка',404,337,white,261,23);label('Эритробласт',668,337,rose,230,24);
  }
  plate('b12Route',['Внутренний фактор|Всасывание B12|Рецепторы кишки захватывают комплекс','Атрофия слизистой|Дефицит фактора|Образуется мало комплексов с витамином','Поражение кишки|Захват нарушен|Внутренний фактор есть, но B12 усваивается хуже'],(t,p)=>intestinal(t,p,true));
  plate('folateLoss',['Мало фолатов в пище|Недостаток субстрата|Запасы постепенно истощаются','Поражение ворсинок|Мальабсорбция|Уменьшается всасывание фолатов','Высокая потребность|Ускоренный расход|Делящимся клеткам требуется больше фолатов'],(t,p)=>{
    intestinal(t,[1,2,0][p],false);
    if(p===2)for(let j of [-1,1])cell('ery',688,203+j*86,25);
  });
  plate('b12-path',['Кобаламин|Всасывание|Внутренний фактор обеспечивает захват витамина','Фолатный цикл|Деление нарушено|Дефицит тимидилата замедляет удвоение ДНК','Костный мозг|Периферическая кровь|Предшественники гибнут, выход ретикулоцитов мал'],(t,p)=>{
    if(!p)intestinal(t,0,true);
    if(p===1)mapFlow(t,[':B12','Дефицит'],['dna','Синтез ДНК ↓'],['ery','Мегалобласт'],0);
    if(p===2){marrowBed(t,185,'mega');burst(t,258,210,120);pile(t,590,'red',4,50)}
  });
  plate('megaloblast',['Удвоение ДНК|Деление|Созревание ядра и цитоплазмы согласовано','Синтез ДНК замедлен|Мегалобласт|Ядро отстаёт в созревании от цитоплазмы','Гибель в костном мозге|Мало ретикулоцитов|Эритропоэз становится неэффективным'],(t,p)=>{
    cell('ery',168,213,91);helix(t,379,214,p>0);
    if(!p)for(let j of [-1,1])cell('ery',618,213+j*(44+29*ease(t,.1,.84)),57);
    else {fade(p===2?1-ease(t,.25,.72):1,()=>{cell('ery',613,214,124);nucleus(613,215,73,71)});if(p===2)burst(t,610,213,142)}
  });
  plate('b12Nerve',['Кобаламин|Миелиновая оболочка|По миелинизированному волокну проходит импульс','Дефицит B12|Повреждение миелина|Нарушение проводимости может проявляться парестезиями'],(t,p)=>{
    line(64,213,737,213,'#d58c59',33);
    for(let i=0;i<7;i++){
      const x=102+98*i;
      if(p&&(i===3||i===4)){for(let j=0;j<4;j++)oval(x+j*8,210+(j%2?54:-54)+j*6,17,9,'#94bfdd',ice,2,j);continue}
      for(let j=0;j<7;j++){
        oval(x-31+j*10,213,15,51+4*Math.sin(j/2),linear(0,160,0,265,'#fffada','#9fe8ea','#366e96','#193953'),ice,1.4);
      }
    }
    const x=61+(p?345:675)*t;oval(x,212,68,70,radial(x,212,67,'#fff785df','#ffef8200'));bead(x,212,9);
    label(p?'Участок демиелинизации':'Перехваты Ранвье',423,325,ice);
  });
  plate('macrocytosis',['Макроовалоциты|Ядро с 6 долями|Мегалобластное созревание','Зрелые эритроциты|Ретикулоциты|Молодые клетки увеличивают средний объём'],(t,p)=>{
    pile(t,187,'red',5,p?39:51);
    if(p)pile(t,594,'ret',5,46);
    else {oval(594,215,126,126,radial(553,158,174,'#effeff','#acbedd'),'#e8fbff',3);scatter(17,250,594,215,116,['#925d9c99'],2);
      for(let j=0;j<6;j++){const a=j*.97+.12*wave(t);nucleus(594+65*Math.cos(a),215+65*Math.sin(a),35,32,a)}}
  });
  pathPlate('cyanocobalamin',[
    ['Недостаток B12|Мегалобластоз|Дефицит кофермента задерживает деление',[':B12','Мало витамина'],['dna','Синтез ДНК ↓'],['ery','Созревание нарушено'],0],
    ['Замещение B12|Восстановление|Сначала усиливается выход ретикулоцитов',[':B12','Кобаламин'],['dna','Синтез ДНК'],['ret','Ретикулоцит']]
  ]);
  pathPlate('folicAcid',[
    ['Дефицит фолатов|Замещение|Восстанавливается синтез нуклеотидов',[':B9','Фолаты'],['dna','Синтез ДНК'],['ret','Созревание']],
    ['Фолаты восполнены|Дефицит B12 остаётся|Улучшение гемограммы не исключает поражения нервов',['ret','Ответ крови'],[':B12','Сохраняется дефицит'],[':↓','Миелин уязвим'],1]
  ]);
  function destruction(t,mode){
    const lysis=mode==='lyse',tag=mode==='marked',oxid=mode==='oxid';
    const a=lysis?ease(t,.18,.7):0;
    plasma(t,100,330);
    const x=355+30*wave(t);fade(1-a,()=>red(x,209,127,.05*wave(t),.95));
    if(lysis){burst(t,x,207,157);for(let j=0;j<5;j++)tracer(t,x+50,138+j*39,720,153+j*39,rose,4,6);flowProtein(t,667,215)}
    if(tag)coat(t,x,209,117,10);
    if(oxid)for(let j=0;j<8;j++)granule(x+93*Math.cos(j*.8),209+89*Math.sin(j*.8),13,violet,'#482756');
    if(mode==='pnh')for(let j=-2;j<3;j++){line(x+114,213+j*31,x+163,214+j*34,teal,6);bead(x+167,214+j*34,10,teal)}
    if(!lysis)tracer(t,736,200,x+177,213,oxid?rose:gold,5,9,-35);
  }
  function capture(t,k,mode){
    const a=ease(t,.07,.85),stop=(mode==='protected'||mode==='suppressed'),bite=mode==='bite';
    const x=188+(stop?83:bite?198:352)*a;
    const r=k==='platelet'?45:76;
    cell('mac',589,215,125,.09*wave(t));
    for(let j of [-1,1]){
      const e=(stop?455:437-66*a);
      curve('M531 '+(213+j*83)+' Q461 '+(212+j*137)+' '+e+' '+(213+j*(86-38*a)),null,'#76bfca',25);
    }
    fade(stop||bite?1:1-ease(t,.69,.97),()=>{
      if(bite)red(x,216,r-14*a,0,.98,a>.5);else cell(k,x,215,r);
      if(mode!=='bare')coat(t,x,215,r,6);
    });
    if(stop&&mode!=='suppressed')for(let i=-2;i<=2;i++)antibody(424,218+i*41,-Math.PI/2,.84,teal);
    if(bite)fade(a,()=>red(455+36*a,198,15,a,1,true));
  }
  function bile(t,over){
    red(109,186,55,.3);organ('liver',416,219,119);
    tracer(t,159,187,317,211,gold,over?9:3,7,-32);
    curve('M472 229 Q583 193 655 240',null,'#83ba75',14);
    oval(665,245,48,74,radial(644,221,94,'#d3df81','#426951'),mint,3,-.4);
    tracer(t,487,229,644,227,gold,over?7:2,6,-17);
    if(over)for(let i=0;i<7;i++)granule(645+15*(i%4),262+Math.floor(i/4)*24,13,'#c28733','#362130');
    label('Гем',109,304,rose);label('Печень',413,327,ice);label('Жёлчный пузырь',658,353,mint,251,22);
  }
  plate('outside',['Эритроцит|Макрофаг|Фагоцитоз вне сосудистого русла','Распад гема|Выведение с желчью|Печень связывает билирубин с глюкуроновой кислотой'],(t,p)=>p?bile(t,false):capture(t,'red','bare'));
  plate('bilirubin',['Обмен билирубина|Выведение|Пигмент поступает в желчь','Усиленный гемолиз|Пигментные камни|Длительная нагрузка повышает риск камнеобразования'],bile);
  for(const [id,titles,normal,damaged] of [
    ['inside',['Мембрана цела|Гемоглобин в клетке|Эритроцит сохраняет содержимое','Внутрисосудистый лизис|Гемоглобин в плазме|Свободный гемоглобин связывается с гаптоглобином'],'intact','lyse'],
    ['donath',['Охлаждение|Фиксация антитела|Двухфазное антитело связывается с клеткой','Согревание|Активация комплемента|Разрушение мембраны освобождает гемоглобин'],'marked','lyse'],
    ['pnh',['Защитные белки|CD55 и CD59|Регуляторы ограничивают повреждение комплементом','Защита утрачена|Комплемент|Мембрана становится уязвимой для лизиса'],'pnh','lyse'],
    ['g6pd',['Восстановленный глутатион|Защита клетки|Обезвреживание окислителей','Окислительный стресс|Тельца Гейнца|Повреждённый гемоглобин образует включения'],'intact','oxid']
  ])plate(id,titles,(t,p)=>destruction(t,p?damaged:normal));
  plate('warm',['Иммуноглобулин G|Мембрана эритроцита|Антитела метят клетку для удаления','Потеря мембраны|Макрофаг селезёнки|При уменьшении площади поверхности возникает сфероцит'],(t,p)=>p?capture(t,'red','bite'):destruction(t,'marked'));
  for(const id of ['cold','dat'])plate(id,id==='cold'?['Охлаждение|Агглютинация|Иммуноглобулин M соединяет соседние клетки','Согревание|Фрагменты комплемента|Антитело может отделиться, метки комплемента остаются']:['После отмывания|Антитела на мембране|Свободные антитела удалены из образца','Антиглобулиновый реагент|Агглютинация|Реагент связывает антитела соседних клеток'],(t,p)=>{
    const cold=id==='cold',join=cold?!p:p, a=join?ease(t,.05,.53):0;
    for(let j of [-1,1]){
      const x=400+j*(202-90*a+6*wave(t));red(x,214,85,.12*wave(t),.98);
      if(!cold)coat(t,x,214,82,8);
      if(cold&&p)for(let i=0;i<7;i++)bead(x+83*Math.cos(i*.9),214+83*Math.sin(i*.9),8,teal);
    }
    if(cold)fade(join?a:1-ease(t,.03,.7),()=>{for(let i=0;i<5;i++)local(400,214,i*tau/5,1,1,()=>antibody(0,-29,0,.93))});
    else if(p)fade(a,()=>antibody(400,215,0,1.14,teal));
  });
  for(const id of ['steroid','ivig'])plate(id,['Антитела на эритроците|Распознавание|Макрофаг связывает меченую клетку',id==='steroid'?'Глюкокортикостероид|Фагоцитоз ослабевает|После изменения экспрессии генов захват снижается':'Иммуноглобулин|Рецепторы макрофага|Один из механизмов уменьшения захвата клеток'],(t,p)=>{
    capture(t,'red',p?(id==='steroid'?'suppressed':'protected'):'tag');
    if(p&&id==='steroid'){tracer(t,738,98,574,206,mint,5,7);helix(t,575,210,false)}
  });
  function targetCell(t,p,k,tag){
    const x=325,y=217;
    cell(k,x,y,112,.04*wave(t));
    for(let i=0;i<8;i++){
      const a=i*tau/8,u=Math.cos(a),v=Math.sin(a);
      line(x+u*100,y+v*100,x+u*122,y+v*122,teal,8);bead(x+u*122,y+v*122,8,teal);
      if(p){const d=144+15*(1-ease(t,.04,.48));antibody(x+u*d,y+v*d,a-Math.PI/2,.97)}
    }
    line(457,218,588,160,ice,2);label(tag,655,147,teal,220);
    if(p)fade(ease(t,.33,.7),()=>cell('mac',673,258,73));
    else tracer(t,712,268,517,268,teal,4,7);
  }
  plate('rituximab',['B-лимфоцит|Антиген CD20|Мишень на поверхности клетки','Ритуксимаб|Иммунное удаление|Антитело связывает CD20 на B-клетках'],(t,p)=>targetCell(t,p,3,'CD20'));
  plate('bendamustine',['B-клеточный клон|Деление|Для деления клетки требуется удвоение ДНК','Бендамустин|Межцепочечные сшивки|Повреждение ДНК препятствует делению'],(t,p)=>{
    pile(t,187,3,6,46);local(580,214,0,2.1,2.1,()=>helix(t,0,0,p));if(p)tracer(t,575,86,578,184,rose,4,7);
  });
  for(const key of ['b19','crisis-difference'])plate(key,['Эритропоэз усилен|Ретикулоциты ↑|Костный мозг отвечает на укорочение жизни клеток','Парвовирус B19|Ретикулоциты ↓|Поражение предшественников временно снижает продукцию'],(t,p)=>{
    marrowBed(t,186,'normal',122);
    if(p){for(let i=0;i<8;i++)local(185+76*Math.cos(i*.8),215+76*Math.sin(i*.8),t*tau,1,1,()=>{paint(outline(14,3,1),rose,gold,2);line(-8,0,8,0,'#a23868',3)})}
    arrow(330,214,454,214);if(p)line(431,177,431,249,rose,8);
    flowing(t,p?1:7,1,'ret',106,308,470,764);
    flowing(t,3,-1,'sphere',291,349,472,754);
  });
  plate('transfusion',['Гемолиз|Потеря клеток|Кислородная ёмкость крови падает','Донорские эритроциты|Кровоток|Переливание восполняет часть эритроцитов'],(t,p)=>{
    vessel(t,p?8:3);
    if(!p)burst(t,459,218,110);
    else {conduit('M174 70 Q204 190 358 203',t,45);red(183+t*163,85+119*Math.sin(t*1.57),17,t)}
  });
  plate('exchange',['Плазма|Циркулирующие антитела|Клетки находятся во взвеси в плазме','Отделение плазмы|Возврат клеток|Часть антител удаляется вместе с плазмой'],(t,p)=>{
    flowing(t,7,1,'red',183,315);
    for(let i=0;i<7;i++)antibody(73+i*104,147+23*wave(t+i*.12)-(p?65*t:0),i+t,.8);
    if(p){line(66,184,730,184,teal,6);for(let i=0;i<20;i++)line(75+i*34,171,75+i*34,196,ice,2)}
  });
  plate('ema',['Контроль|Связанный краситель|Свечение мембраны в контрольном образце','Сфероцитоз|Снижение сигнала|Связывание красителя часто уменьшено'],(t,p)=>{
    red(223,214,110,0,.96,p);for(let i=0;i<(p?13:43);i++){
      const a=tau*i/(p?13:43);bead(223+111*Math.cos(a),214+107*Math.sin(a),5+2*wave(t+i*.04),mint);
    }
    line(431,310,734,310,ice,2);line(431,310,431,106,ice,2);
    for(let i=0;i<48;i++){let x=i*6;line(436+x,306,436+x,305-(155+5*wave(t))*Math.exp(-Math.pow((x-(p?88:194))/39,2)),mint,4)}
    label('Свечение →',586,343,ice,282,23);
  });
  plate('splenectomy',['Сфероциты|Селезёнка|Плохо деформируемые клетки задерживаются','После спленэктомии|Дольше в кровотоке|Сферическая форма клеток сохраняется'],(t,p)=>{
    if(!p){organ('spleen',587,214,133);flowing(t,6,1,'sphere',157,268,42,588)}
    else {vessels();flowing(t,11,1,'sphere')}
  });
  plate('microangiopathy',['Свободный просвет|Целые эритроциты|Клетки проходят через микрососуд','Фибрин в сосуде|Шистоциты|При прохождении через препятствие клетка фрагментируется'],(t,p)=>{
    vessel(t,p?0:8);if(p){mesh(396,211,91,130,1);flowing(t,4,1,'red',149,267,36,396);
      for(let i=0;i<7;i++){const u=loop(t+i/7);fade(Math.min(u,1-u)*7,()=>local(397+357*u,212+56*Math.sin(i*5),u*5,1,1,()=>curve('M-16 -21 Q-22 8 21 9 L-14 21 Q-4 0 -16 -21','#e84b5f',rose,2)))}
    }
  });

  for(const [id,titles,modes] of [
    ['marrow',['Костный мозг|Продукция сохранена|Разные ростки дают зрелые клетки','Жировая ткань|Панцитопения|При аплазии кроветворных клеток мало'],['normal','empty']],
    ['compareMarrow',['Мегалобластоз|Выход клеток мал|Много предшественников с нарушенным созреванием','Аплазия|Дефицит клеток|Преобладает жировая ткань'],['mega','empty']],
    ['acute',['Костный мозг|Разные ростки|Сохранено нормальное созревание','Преобладают бласты|Цитопении|Опухолевые клетки вытесняют нормальные ростки'],['normal','blasts']],
    ['pv-marrow',['Панмиелоз|Эритроцитоз|Увеличена продукция нескольких ростков','Гематокрит снижен|Меньше эритроцитов|После кровопускания клон сохраняется'],['poly','poly']],
    ['clone',['Дифференцировка|Разные потомки|Созревание обеспечивает разнообразие клеток','Рост клона|Похожие потомки|Опухолевый клон получает преимущество в росте'],['normal','clone']]
  ])plate(id,titles,(t,p)=>{
    const m=modes[p],low=['mega','empty','blasts'].includes(m);
    marrowBed(t,180,m==='clone'?'blasts':m);
    arrow(326,215,437,215);tracer(t,334,215,426,215,low?rose:gold,low?1:4);
    if(m==='poly'){flowing(t,p?6:15,1,'red',107,328,460,770);return}
    pile(t,600,m==='clone'?'blast':low?['red','platelet']:['red',0,'platelet',3],low?2:9,34);
    if(m==='blasts')cell('blast',690,172,46);
  });
  for(const id of ['aplasiaCauses','marrow-loss','atg'])plate(id,{
    aplasiaCauses:['T-лимфоцит|Утрата предшественников|Иммунная атака угнетает кроветворение','Внешнее воздействие|Повреждение клеток|Возможны токсический и лучевой механизмы'],
    'marrow-loss':['Иммунная атака|Стволовая клетка|Цитотоксический лимфоцит повреждает предшественник','Гипоплазия|Три цитопении|Снижается выход клеток всех трёх ростков'],
    atg:['Активный T-лимфоцит|Повреждение|Сигналы подавляют клетки-предшественники','Связывание антител|Защита кроветворения|Антитимоцитарный глобулин действует на T-клетки']
  }[id],(t,p)=>{
    if(p&&id==='marrow-loss'){marrowBed(t,200,'empty');flowing(t,2,1,'red',127,302,466,762);cell(0,572,299,32);platelet(657,130,16,t,false);return}
    const protectedCell=p&&id==='atg';
    if(p&&id==='aplasiaCauses'){molecule(190,205,'Токсин',rose,74,t);helix(t,404,217,true)}
    else {cell(3,194,204,92);if(protectedCell)coat(t,194,206,93,9);else tracer(t,306,213,538,213,rose,6,9,-30)}
    fade(protectedCell?1:1-.77*ease(t,.35,.88),()=>cell('stem',617,211,91));
    if(!protectedCell)burst(t,617,218,122);
  });
  pathPlate('cyclosporine',[
    ['Кальциневрин|Сигнал в ядро|Активируется транскрипция интерлейкина-2',[':Ca²⁺','Кальций'],[':NFAT','Фактор транскрипции'],['dna','Ядро T-клетки']],
    ['Циклоспорин|Блок кальциневрина|Синтез интерлейкина-2 снижается',[':ЦсА','Циклоспорин'],[':NFAT','Не активирован'],['dna','Ядро T-клетки'],1]
  ]);
  plate('eltrombopag',['Тромбопоэтин|Внешняя часть рецептора|Сигнал от рецептора передаётся в ядро','Элтромбопаг|Участок в мембране|Иная точка связывания с тем же рецептором'],(t,p)=>{
    for(let i=0;i<14;i++){const y=87+i*20;line(271,y,326,y,'#6598b5',12);bead(272,y,8,teal);bead(326,y,8,teal)}
    for(let j of [-1,1])curve('M175 '+(218+j*68)+' Q185 '+(218+j*25)+' 247 '+(218+j*23)+' H360 L407 '+(218+j*61),null,violet,17);
    if(p){bead(303,219,17,gold);tracer(t,157,219,289,219,gold,2,9)}
    else molecule(167,217,'ТПО',gold,49,t);
    nucleus(630,210,113,102);tracer(t,391,218,562,218,teal,6,8);helix(t,632,218,false);label('Ядро',626,350,ice);
  });
  plate('transplant',['Донорские клетки|Костный мозг|После инфузии клетки заселяют кроветворные ниши','Приживление|Восстановление ростков|Донорские предшественники образуют зрелые клетки'],(t,p)=>{
    if(!p){marrowBed(t,606,'empty');flowing(t,6,1,'stem',121,313,39,605)}
    else{marrowBed(t,180,'normal');flowing(t,7,1,'red',128,305,328,766);cell(0,590,160,52);flowing(t,4,1,'platelet',252,333,321,756)}
  });
  plate('acute-therapy',['Индукция|Снижение массы клона|Число бластов уменьшается','После ремиссии|Остаточная болезнь|Малый клон может сохраняться даже при ремиссии'],(t,p)=>{
    marrowBed(t,173,p?'normal':'blasts');
    for(let j=0;j<10;j++){
      const a=j*2.4,r=Math.sqrt(j)*34;
      fade(p?(j===0?1:0):1-ease(t,j*.045,.52+j*.045),()=>cell('blast',591+r*Math.cos(a),217+r*Math.sin(a),31));
    }
    if(p)for(let i=0;i<6;i++)cell(['red',0,'platelet'][i%3],595+99*Math.cos(i),217+99*Math.sin(i),29,i);
    tracer(t,308,216,482,216,violet,5,8);if(!p)burst(t,593,215,112,violet);
  });
  plate('atra',['Промиелоцит|Блок созревания|Слияние PML::RARA нарушает дифференцировку','Третиноин|Зрелый гранулоцит|Снимается блок созревания промиелоцитов'],(t,p)=>{
    cell('promo',185,211,107);arrow(321,209,480,209);tracer(t,324,209,465,209,p?teal:rose,4,8);
    if(!p)line(446,172,446,247,rose,8);
    if(p)molecule(388,119,'АТРА',gold,36,t);
    cell(p?0:'promo',621,213,106,.08*wave(t));
  });
  plate('cml-differential',['Воспаление|Нейтрофильный ответ|Зрелые нейтрофилы и сдвиг влево','Миелоидный клон|Разные стадии созревания|Базофилия усиливает подозрение на хронический миелолейкоз'],(t,p)=>{
    vessel(t,3);const types=p?['blast','promo',0,2,0]:[0,0,'promo',0,0];
    types.forEach((v,i)=>cell(v,103+i*148+14*wave(t),211+20*Math.sin(i),57,.18*wave(t+i*.2)));
  });
  plate('cml-kinase',['BCR::ABL1|Сигнал роста|Киназа активна без обычного внешнего стимула','Ингибитор|Сигнал ослабевает|Связывание препарата препятствует работе киназы'],(t,p)=>{
    molecule(206,225,'BCR::ABL1',teal,99,t);molecule(406,211,p?'Блок':'P',p?rose:gold,46,t);
    if(p)tracer(t,406,80,406,166,rose,4,7);
    else {tracer(t,302,214,348,214);tracer(t,458,214,542,214)}
    pile(t,636,'promo',p?2:7,39);
  });
  plate('cll-path',['Микроокружение|Накопление B-клеток|Рост клона поддерживают сигналы выживания','Киназа Брутона|Белок BCL-2|Мишени сигнального пути и защиты от апоптоза'],(t,p)=>{
    if(!p){organ('node',180,220,117);tracer(t,267,215,474,215,teal,8,7);pile(t,592,3,10,37)}
    else {for(let j of [0,1]){const x=206+j*388;cell(3,x,211,108);molecule(x,217,j?'BCL-2':'BTK',teal,45,t);tracer(t,x-154,161,x-40,208,rose,4,7);line(x-48,173,x-48,245,rose,7)}}
  });
  plate('cll-lysis',['Распад клеток|Выход содержимого|Высокая масса клона увеличивает метаболическую нагрузку','Калий и фосфат ↑|Нагрузка на почки|Растёт мочевая кислота, кальций может снижаться'],(t,p)=>{
    fade(1-ease(t,.17,.76),()=>pile(t,196,3,6,40));burst(t,198,215,148,violet);
    if(p)organ('kidney',650,218,115);
    for(let i=0;i<3;i++){const y=127+i*90;tracer(t,265,y,540,y,[gold,teal,violet][i],7,7);label(['Калий','Фосфат','Пурины'][i],p?399:639,y-27,white,196,23)}
  });
  plate('cll-diff',['Мало клеток клона|Нет поражения узлов|Оценивают число клональных B-клеток','Клетки крови|Поражённый узел|Для тканевой формы важна архитектура узла'],(t,p)=>{
    flowing(t,5,1,'red',130,284,39,413);cell(3,224+70*wave(t),218,43);organ('node',610,218,p?145:69);if(p)pile(t,607,3,11,26);
  });
  plate('myeloma-organ',['Плазматические клетки|Резорбция кости|Активация остеокластов усиливает разрушение кости','Лёгкие цепи|Почечный каналец|Цепи могут образовать внутриканальцевый цилиндр'],(t,p)=>{
    if(p){
      cell('plasma',142,207,96,.07*wave(t));organ('kidney',620,206,132);
      for(let j=0;j<14;j++){const u=loop(t+j/14);protein(236+315*u,215+46*Math.sin(u*5+j),u*6)}
      label('Секреция',144,342,ice,240,24);label('Фильтрация',619,349,gold,250,24);return
    }
    pile(t,165,'plasma',5,46);tracer(t,275,193,453,193,gold,5,7);
    curve('M413 259 Q490 219 537 251 Q594 325 665 235 L751 218 V336 H413Z',linear(0,225,0,335,'#ffe7bb','#a56850'),gold,4);
    for(let i=0;i<8;i++)oval(445+40*i,313,13,9,'#784345');
    oval(585,208,95,58,radial(552,175,140,'#ffc794','#b44c69'),rose,3);
    for(let i=0;i<4;i++)nucleus(530+i*35,197,17,21);tracer(t,578,248,606,280,gold);
  });
  plate('myeloma-therapy',['Аномальные белки|Блок протеасомы|Накопление белков усиливает клеточный стресс','Даратумумаб|Антиген CD38|Антитело связывается с плазматической клеткой'],(t,p)=>{
    if(p){targetCell(t,1,'plasma','CD38');return}
    cell('plasma',173,214,106);
    for(let i=0;i<13;i++)protein(324+((i*39+125*t)%161),167+45*Math.sin(i*3.1),i+t);
    for(let i=0;i<5;i++)oval(541+i*31,213,24,76,linear(0,127,0,291,'#a5e8ff','#684d92'),ice,3);
    line(509,136,509,292,rose,9);label('Протеасома',608,331,ice);
  });

  function skin(t,kind){
    const raised=kind==='raised',deep=kind==='deep';
    curve('M40 118 Q204 108 403 119 T760 118 V335 H40Z',linear(0,115,0,335,'#e1a58e','#ab676b','#673858'),'#ffd7bc',2);
    for(let i=0;i<17;i++)oval(60+i*42,310,21,24,'#df9f78','#ffe2a9',1.5);
    for(let i=0;i<12;i++){
      const x=75+i*58;
      curve('M'+x+' 225 q-17 -86 9 -78 q22 0 15 79',null,'#943355',8);
      red(x+2,199+29*wave(t+i/12),5,1.3);
    }
    conduit('M53 230 Q369 202 745 242',t,27);
    if(deep){
      oval(458,264,139+14*wave(t),54,radial(451,248,150,'#d34350','#5d1d42'),rose,2);
      for(let j=0;j<16;j++)red(361+13*j,265+25*Math.sin(j),11,j);
    }else for(let i of [1,3,4,8,10]){
      const x=78+58*i;
      if(raised){oval(x,123,36,29,'#c66777','#ffa69a',2);cell(0,x+18,158,18,.5)}
      for(let j=0;j<7;j++)red(x+12*Math.sin(j),127+9*Math.cos(j)+3*wave(t),raised?10:6,j);
    }
  }
  plate('bleeding',['Кожа|Петехии|Мелкие кровоизлияния при дефекте первичного гемостаза','Глубокие ткани|Гематома|Кровь накапливается в глубине тканей'],(t,p)=>skin(t,p?'deep':'flat'));
  plate('purpura-diff',['Мало тромбоцитов|Плоские петехии|Не хватает клеток для образования первичной пробки','Воспаление стенки|Пальпируемая пурпура|Воспалительный отёк приподнимает элементы сыпи'],(t,p)=>skin(t,p?'raised':'flat'));
  plate('iga-vascular',['Мелкие сосуды кожи|Воспалительная реакция|Эритроциты выходят в ткань','Клубочек|Иммунные отложения|При повреждении барьера в мочу попадают белок и клетки'],(t,p)=>{
    if(!p){skin(t,'raised');for(let i=0;i<5;i++)antibody(317+i*28,172,i,.66);return}
    oval(290,212,159,137,'#244761',ice,6);
    for(let i=0;i<5;i++)local(290,212,i*1.25,1,1,()=>{conduit('M0 0 C-140 -136 132 -127 0 0',t,23);bead(11,-23,10,gold)});
    tracer(t,420,223,686,256,gold,6,6,-36);red(452+227*t,198,21,t);
    label('Мочевое пространство',617,324,ice,313,22);
  });
  plate('itp-mechanism',['Меченый тромбоцит|Макрофаг|Ускорено удаление тромбоцитов','Мегакариоцит|Выход снижен|Иммунное повреждение мешает образованию тромбоцитов'],(t,p)=>{
    if(!p)capture(t,'platelet','tag');
    else{megakaryocyte(t,false);coat(t,212,215,119,8);platelet(612+t*87,217,14,t,false)}
  });
  plate('hht',['Артериола|Венула|Кровь проходит через капиллярную сеть','Артериовенозный шунт|Венозный отток|Часть крови минует капилляры'],(t,p)=>{
    for(let i=-2;i<=2;i++)conduit('M178 219 C284 '+(217+i*85)+' 486 '+(217+i*85)+' 622 219',t,17);
    if(p)conduit('M176 218 Q253 113 380 211 T631 215',t*2,64);
    conduit('M45 218 H190',t,79);conduit('M618 216 H754',t,84);
    if(p)red(202+394*t,218-53*wave(t),18,t);
  });
  plate('nodes',['Область оттока|Регионарный узел|Увеличены узлы одной области','Несмежные зоны|Системный процесс|Ищут причину генерализованной лимфаденопатии'],(t,p)=>{
    for(let j of [0,1]){
      const x=214+j*377;
      conduit('M'+(x-122)+' 331 q65 -122 122 -117 t122 -115',t,12);
      organ('node',x,213,!j||p?122:55);
      if(!j||p)pile(t,x,3,8,24);
      label(j?'Паховая область':'Шейная область',x,349,white,300,23);
    }
  });
  plate('spleen-route',['Венозный застой|Увеличенная селезёнка|Затруднён отток крови','Накопление клеток|Селезёнка|Инфильтрация и усиленная фильтрация различаются'],(t,p)=>{
    organ('spleen',560,209,148);if(!p){
      conduit('M557 223 C310 321 279 119 78 190',t,59);line(198,107,198,206,rose,9);for(let i=0;i<6;i++){const u=loop(t+i/6);red(548-u*306,226+31*Math.sin(u*4.8),15,u)}
    }else{cell('mac',541,208,74);pile(t,187,3,7,30);tracer(t,294,212,427,212,teal);cell('sphere',351+90*t,144,36)}
  });
  plate('dic-triggers',['Моноцит|Тканевой фактор|При сепсисе воспаление активирует свёртывание','Повреждение тканей|Контакт с кровью|Тканевой фактор становится доступен факторам плазмы','Промиелоцит|Фибринолиз|Свёртывание сочетается с усиленным распадом фибрина'],(t,p)=>{
    if(p===1){vessels(true,false);flowing(t,6);tracer(t,396,308,397,198,rose);molecule(398,163,'ТФ',gold,49,t);return}
    cell(p? 'promo':4,176,207,111);tracer(t,287,215,495,215,gold,6,8);
    if(p===2)mesh(629,216,123,131,1-t);
    else {molecule(378,146,'ТФ',gold,43,t);molecule(620,218,'VIIa',teal,66,t)}
  });
  plate('dic-mechanism',['Тканевой фактор|Тромбин|Каскад приводит к превращению фибриногена в фибрин','Снижение защиты|Избыток тромбина|Контроль свёртывания ослабевает','Распад подавлен|Распад усилен|Сепсис и выраженный гиперфибринолиз','Микротромбы|Кровоток замедлен|Фибрин и тромбоциты перекрывают просвет','Нарушение перфузии|Повреждение органов|Одновременно растёт риск кровотечения'],(t,p)=>{
    if(p<2)mapFlow(t,p?[':АТ ↓','Антитромбин']:[':ТФ','Тканевой фактор'],[':IIa','Тромбин'],['net','Фибрин'],p===1?0:-1);
    else if(p===2){mesh(198,212,158,144,1);mesh(608,212,158,144,1-.94*t);tracer(t,501,216,710,216,teal,6,7)}
    else {vessels(p===4,p===4);flowing(t,6,1,'red',144,271,47,359);for(const x of [387,619]){mesh(x,208,94,124,.95);for(let i=0;i<5;i++)platelet(x+30*Math.sin(i),149+i*27,12,t+i,true)}
      if(p===4)red(480,240+t*118,23,t);
    }
  });
  // Cytogenetic landmarks are schematic, not genomic distances.
  function chromosome(x,centromere,cut,t,c=teal,swap=null){
    const y=85+centromere*248;
    for(const dir of [-1,1]){
      const start=dir===-1?85:y+4,end=dir===-1?y-4:333;
      const arm=new Path2D();
      arm.roundRect(x-25,start,50,end-start,Math.min(18,(end-start)/2));
      paint(arm,linear(x-26,0,x+24,0,'#2d5477',c,'#40698c'),ice,2);
      ctx.save();ctx.clip(arm);
      if(swap){ctx.fillStyle=swap;ctx.fillRect(x-25,cut,50,335-cut)}
      for(let j=0;j<29;j++)if(j%3!==0)line(x-26,91+j*9,x+27,91+j*9,'#17243c77',j%4===0?8:4);
      ctx.restore();
    }
    label('p',x-51,104,white,36,21);label('q',x-51,304,white,36,21);
    line(x-27,cut,x+27,cut,gold,6);arrow(x+105+10*wave(t),cut,x+32,cut,gold);
  }
  for(const key of ['acute-leukemia-chromosomes','bcr-abl1-chromosomes','jak2-chromosome','hemophilia-x-chromosome']){
    const titles={
      'acute-leukemia-chromosomes':['PML · 15q24.1|RARA · 17q21.2|Обмен участками 15 и 17 → PML::RARA','RUNX1T1 · 8q21.3|RUNX1 · 21q22.12|Обмен участками 8 и 21 → RUNX1::RUNX1T1','MYH11 · 16p13.11|CBFB · 16q22.1|Инверсия участка хромосомы 16 → CBFB::MYH11'],
      'bcr-abl1-chromosomes':['ABL1 · 9q34.12|BCR · 22q11.23|Точки разрыва на длинных плечах','Производная 9|Производная 22|Филадельфийская хромосома несёт BCR::ABL1'],
      'jak2-chromosome':['Хромосома 9|Короткое плечо|JAK2 находится в полосе 9p24.1','Транскрипт JAK2|Экзон 14|Здесь расположена замена c.1849G>T','Кодирующая цепь|Положение 617|Валин замещается фенилаланином','Транскрипт JAK2|Экзон 12|Другие активирующие варианты JAK2'],
      'hemophilia-x-chromosome':['X-хромосома|F8 · Xq28|Гемофилия A связана с дефицитом фактора VIII','X-хромосома|F9 · Xq27.1|Гемофилия B связана с дефицитом фактора IX']
    }[key];
    plate(key,titles,(t,p)=>{
      if(key.startsWith('jak')&&p){
        if(p===2){helix(t,186,202,false);label('G → T',185,307,gold);arrow(303,207,460,207);molecule(542,211,'Вал',teal,52,t);arrow(603,211,631,211);molecule(697,211,'Фен',gold,52,t);label('Валин',542,308,ice,112,23);label('Фенилаланин',700,308,gold,165,23)}
        else{
          line(66,219,733,219,teal,4);
          for(let j=0;j<5;j++){const hit=j===(p===1?3:1),x=136+j*132;
            ctx.fillStyle=hit?'#ab5837':'#24577b';ctx.fillRect(x-46,181,92,76);label(String(j+11),x,218,hit?gold:white);if(hit)arrow(x,96+9*wave(t),x,172,gold)}
          label('5′',63,188);label('3′',741,188);
        }return;
      }
      const inv=key.startsWith('acute')&&p===2,bcr=key.startsWith('bcr');
      if(inv){chromosome(382,.43,128,t);tracer(t,286,126,286,265,ice,4,6,-5);line(355,261,409,261,gold,6);arrow(486,261,415,261,gold);curve('M300 125 C170 131 170 260 296 263',null,ice,3);arrow(272,260,307,263);label('16p',541,127);label('16q',541,263);return}
      if(bcr){
        const arm=(x,y,h,c,cap=0)=>{
          const s=new Path2D();
          s.roundRect(x-25,y,50,h,cap<0?[14,14,0,0]:cap>0?[0,0,12,12]:Math.min(h/2,16));
          paint(s,linear(x-26,0,x+24,0,'#2d5477',c,'#40698c'),ice,2);
          ctx.save();ctx.clip(s);
          for(let j=6;j<h;j+=9)line(x-26,y+j,x+26,y+j,'#17243c77',j%3===0?5:3);
          ctx.restore();
        };
        arm(166,84,65,teal);arm(166,156,111,teal,-1);
        arm(607,84,17,violet);arm(607,108,32,violet,-1);
        const a=p?ease(t,.045,.58):0, b=Math.sin(Math.PI*a);
        arm(mix(166,607,a),mix(267,140,a)-68*b,19,teal,1);
        arm(mix(607,166,a),mix(140,267,a)+61*b,66,violet,1);
        for(const [x,y] of [[166,267],[607,140]]){
          line(x-26,y,x+26,y,gold,5);
          arrow(x+91+12*wave(t),y,x+32,y,gold);
        }
        label('№ 9',166,357,white,120,23);label('№ 22',607,233,white,120,23);
        if(p)fade(ease(t,.4,.59),()=>{
           label('BCR::ABL1',410,118,gold,188,28);
           arrow(424,140,572,140,gold);
           label('Укороченная',609,297,ice,231,25);label('хромосома 22',609,329,ice,242,25);
        });
        else{label('ABL1',324,267,ice,125,24);label('BCR',489,140,gold,123,24)}
        return;
      }
      if(key.startsWith('acute')){
        const pair=bcr?[9,22]:p?[8,21]:[15,17];
        [164,572].forEach((x,j)=>{chromosome(x,j?(pair[1]===17?.32:.18):(pair[0]===15?.19:.36),bcr?[298,167][j]:p?[217,285][j]:[259,208][j],t,j?violet:teal,bcr&&p?(j?teal:violet):null);label('№ '+pair[j],x,357,white,146,23)});
        if(!bcr||p){
          const a=ease(t,.08,.84), l=bcr?298:p?217:259, r=bcr?167:p?285:208;
          const tail=(x,y,c,h)=>{
            ctx.save();ctx.translate(x,y);
            ctx.fillStyle=c;ctx.fillRect(-13,0,26,h);
            for(let i=5;i<h;i+=9)line(-12,i,12,i,'#223b62aa',3);
            ctx.restore();
          };
          fade(.9,()=>{
            tail(mix(238,500,a),mix(l,r,a)-80*Math.sin(a*Math.PI),teal,Math.min(49,333-l));
            tail(mix(500,238,a),mix(r,l,a)+21*Math.sin(a*Math.PI),violet,Math.min(43,333-r));
          });
          if(bcr&&p)label('BCR::ABL1',422,116,gold,191,25);
        }
      }else{
        const jak=key.startsWith('jak');
        chromosome(215,.38,jak?106:p?293:317,t);
        helix(t,565,209,false);label(jak?'JAK2 · 9p24.1':p?'F9 · Xq27.1':'F8 · Xq28',565,299,gold);
      }
    });
  }


  const plates = {
    ...newPlates,
    'cell-shape': [cellShape, 6, [.46,.14]],
    'white-cells': [smear, 5, [0,0,0,0,0]],
    'platelet-plug': [plug, 6, [.35,.71,.83,.82]],
    'spherocyte': [spleen, 6, [.52,.42]],
    'myeloma-cast': [myeloma, 7, [.42,.8]],
    'dic-stages': [stages, 7, [.66,.45,.54,.79]]
  };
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
  for(const deck of document.querySelectorAll('.hematology-deck[data-enhanced]')){
    const scenes=[...deck.querySelectorAll('.hm-scene')];
    for(const scene of scenes){
      const key=scene.id ? scene.id.slice(9) : deck.id.slice(3);
      if(plates[key])mount(deck,scene,plates[key]);
    }
    const compare=document.createElement('button');
    compare.type='button';compare.className='view-mode';compare.textContent='Схема';
    compare.setAttribute('aria-label','Переключить между рисунком и исходной схемой');
    compare.setAttribute('aria-pressed','false');
    compare.addEventListener('click',()=>{
      const active=deck.classList.toggle('original');
      compare.setAttribute('aria-pressed',String(active));compare.textContent=active?'Рисунок':'Схема';
    });
    deck.querySelector('.rx-mechanism-actions').prepend(compare);
  }
  function showLinkedScene(){
    const el=document.getElementById(location.hash.slice(1));
    if(!el?.matches('.hm-scene'))return;
    const deck=el.closest('.hematology-deck');
    const idx=[...deck.querySelectorAll('.hm-scene')].indexOf(el);
    if(el.hidden)deck.querySelectorAll('.hm-tab')[idx]?.click();
    requestAnimationFrame(()=>deck.scrollIntoView({block:'start',behavior:'instant'}));
  }
  addEventListener('hashchange',showLinkedScene);
  addEventListener('load',showLinkedScene,{once:true});
  showLinkedScene();
})();
