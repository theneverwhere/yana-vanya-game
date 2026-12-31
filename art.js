// Original pixel-art drawing system. All geometry is snapped to the pixel grid.
const W=640,H=360,GROUND=272,WORLD=860;
let ctx;
const PALETTES={
 bus:['#27344c','#52647b','#8e8293','#323d52','#57596e'],
 chat:['#29283d','#414060','#62516c','#211d34','#443648'],
 canal:['#14192f','#42384e','#97717a','#283143','#47404b'],
 clockhouse:['#372e46','#8e6c76','#d7a28a','#655762','#393a4c'],
 bar:['#1b102d','#3e1a47','#9a4059','#24152f','#512b43'],
 squash:['#495a64','#8e9c9b','#d1be9f','#4f6667','#6b8480'],
 arcade:['#221b39','#3e2b58','#775477','#261f38','#49334e'],
 museum:['#584761','#b5a08b','#e1c5a7','#61566b','#937d72'],
 room:['#664859','#b97966','#e2aa82','#664c49','#8c6351'],
 football:['#202a42','#4b6270','#a49c78','#264d4c','#38694f'],
 quiz:['#493543','#897569','#d1a98c','#493e46','#6d5655'],
 rats:['#1c2234','#39404e','#586274','#2e3845','#3f4654'],
 kitchen:['#3d4656','#7e8590','#c9cbd0','#596270','#7c8791'],
 climb:['#364457','#767d92','#aeadb6','#424b67','#616a80'],
 games:['#4e455b','#988477','#e3bd94','#564854','#836a60'],
 hall:['#39445d','#7c8a95','#c1b4a1','#4d5366','#8c8692'],
 conspiracy:['#2b2741','#61546b','#b38c78','#423341','#68515a'],
 movie:['#221d36','#4d3c62','#a57581','#37293d','#564053'],
 palace:['#182039','#3d456b','#716a89','#2c394d','#4b465e'],
 photo:['#4e4364','#9c7894','#e0ae95','#4d535f','#787077'],
 theatre:['#341e39','#7d3548','#b55b5d','#40263d','#6a3748'],
 morning:['#b2766a','#de9b7a','#f7d0a0','#9f7965','#c59673'],
 rink:['#182c48','#405e7f','#91b0c6','#436a87','#7796b0'],
 finale:['#151932','#333c63','#776e95','#354760','#526276']
};
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill()}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);ctx.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);ctx.stroke()}
function rect(x,y,w,h,c,b='#211a2c',bw=2){r(x,y,w,h,b);r(x+bw,y+bw,w-bw*2,h-bw*2,c)}
function txt(s,x,y,size=9,c='#f7d7a8',align='left'){ctx.font='bold '+size+'px monospace';ctx.textAlign=align;ctx.fillStyle='#171624';ctx.fillText(s,x+1,y+1);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function pick(n){let z=Math.sin(n*127.1+43.7)*43758.5453;return z-Math.floor(z)}
function glow(x,y,rad,c){const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)}
function banded(y1,y2,c1,c2){let a=[1,3,5].map(i=>parseInt(c1.slice(i,i+2),16)),b=[1,3,5].map(i=>parseInt(c2.slice(i,i+2),16));for(let y=y1;y<y2;y+=3){let t=(y-y1)/(y2-y1);r(0,y,WORLD+W,3,'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join(''))}}
function shade(x,y,w,h){ctx.globalAlpha=.18;r(x,y,w,h,'#211a32');ctx.globalAlpha=1}
function star(x,y,c='#fce6bb'){r(x,y,1,3,c);r(x-1,y+1,3,1,c)}
function windowGrid(x,y,w,h,seed=1,lit=true){r(x-2,y-2,w+4,h+4,'#1e1a30');r(x,y,w,h,lit?'#e7ac66':'#42566c');r(x+1,y+1,w-2,2,lit?'#f8d89f':'#698598');r(x+Math.floor(w/2),y,1,h,'#5a4350');r(x,y+Math.floor(h/2),w,1,'#5a4350');r(x-2,y+h+1,w+4,2,'#806b70')}
function lamp(x,y,lit=true){r(x-2,y-73,4,73,'#202333');r(x-8,y-2,16,3,'#151c29');r(x-5,y-77,10,3,'#141b2c');r(x-4,y-87,8,10,lit?'#f4c880':'#45516a');poly([[x-8,y-87],[x,y-94],[x+8,y-87]],'#25273d');if(lit){glow(x,y-83,56,'#f8c57336');r(x-1,y-85,2,6,'#ffedb1')}}
function farBuildings(camera,night=true,palace=false){ctx.save();ctx.translate(-Math.round(camera*.28),0);
 for(let i=-1;i<18;i++){let x=i*65,y=109+Math.floor(pick(i+44)*52);r(x+7,y-15,49,131,night?'#33384e':'#8e7884');r(x+3,y-17,58,3,night?'#434359':'#9f8791');if(i%3===0)r(x+24,y-29,12,13,night?'#363a50':'#7f7482')}
 for(let i=-1;i<17;i++){let x=i*65,y=116+Math.floor(pick(i+4)*49),w=62;let wall=night?['#454357','#4a4356','#4c4b60','#383e53'][((i%4)+4)%4]:['#a18a8f','#a49091','#93818e','#ad9394'][((i%4)+4)%4];r(x,y,w,125,wall);r(x+1,y,w-3,3,night?'#7f7385':'#c3a8a1');if(i%3===0){r(x-3,y-6,w+6,7,'#34364a');r(x+23,y-18,18,13,'#34364a');r(x+28,y-22,4,5,'#928996')}else{poly([[x-4,y],[x+14,y-10],[x+48,y-10],[x+65,y]],night?'#2b3045':'#776878');r(x+10,y-8,43,1,'#aaa1ab55')}
 for(let j=0;j<3;j++){let yy=y+8+j*19;r(x+1,yy+15,w-2,2,night?'#635c70':'#bd9e97');for(let c=0;c<4;c++){let xx=x+7+c*13,lit=pick(i*45+c*9+j)>.49;windowGrid(xx,yy,7,11,i,lit);r(xx-1,yy-3,9,1,'#a3989e80');if(lit){r(xx+2,yy+2,2,7,'#efce92');r(xx-2,yy+12,11,1,'#bb88687a')}}}
 r(x+2,y+4,2,110,'#ada0a133');r(x+w-3,y+4,2,111,'#201d323b');for(let j=0;j<17;j++)r(x+4+pick(j+i*20)*53,y+6+pick(j+49)*100,2,1,'#d5c6bb19')
 }ctx.restore()}
function brick(x,y,w,h,c1,c2){r(x,y,w,h,c1);ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();for(let j=0;j<h;j+=10){for(let i=-21;i<w;i+=21){let xx=x+i+(j%20?8:0),yy=y+j,n=pick(xx*3+yy);r(xx+1,yy+1,19,8,n>.66?'#f3caa512':n<.23?'#100c1e22':'#b68d8b09');r(xx+2,yy+1,17,1,'#f7d0b022');r(xx+1,yy+8,19,1,'#211a2c36');r(xx,yy,1,10,c2);if(n>.38)r(xx+2+Math.floor(n*8),yy+3,3,1,'#f6d1bb18')}r(x,y+j,w,1,c2)}ctx.restore()}
function outside(zone,camera,t){const p=PALETTES[zone];banded(0,242,p[0],p[2]);for(let i=0;i<76;i++){let x=(pick(i+30)*760-camera*.1+760)%760,y=pick(i+110)*108;if(zone==='photo')continue;if(i%6===0)star(x,y,'#e9dbcb');else r(x,y,1,1,'#b8b4d2')}
 if(zone!=='photo'){r(505-camera*.07,39,25,24,'#f0d5ad');r(501-camera*.07,45,32,11,'#f0d5ad');r(507-camera*.07,36,19,29,'#f0d5ad');r(519-camera*.07,37,16,20,p[0]);glow(517-camera*.07,50,60,'#f5d5ae16')}
 for(let i=0;i<5;i++){let x=(pick(i+328)*900-camera*.09+900)%900,y=57+pick(i+101)*48;for(let k=0;k<5;k++)r(x+k*11,y+Math.floor(Math.sin(k)*4),24,2+(k%2),'#b7a6c50d')}farBuildings(camera,zone!=='photo');
 if(zone==='canal'||zone==='finale'||zone==='palace'||zone==='photo'){r(0,203,W,38,'#26394e');for(let i=0;i<90;i++){let x=(pick(i+71)*780-camera*.36+800)%780,y=204+pick(i+2)*36;let w=3+pick(i+5)*22;r(x,y,w,1,i%7===0?'#c69877':'#516780')} }
}
function pavement(zone){let p=PALETTES[zone];r(0,247,WORLD,113,p[3]);r(0,247,WORLD,3,p[4]);r(0,250,WORLD,2,'#a49394');for(let y=258;y<360;y+=16){r(0,y,WORLD,1,p[4]);for(let x=-16;x<WORLD;x+=32)r(x+(y%32?16:0),y,1,15,p[4])}
 for(let i=0;i<290;i++){let x=Math.floor(pick(i+870)*WORLD),y=255+Math.floor(pick(i+90)*105);r(x,y,i%4?2:4,1,i%4?'#ffffff0d':'#12112225')}
}
function rail(){for(let x=0;x<WORLD;x+=26){r(x,216,3,34,'#25273e');r(x+1,221,1,26,'#a0938b');poly([[x+1,212],[x+4,217],[x-2,217]],'#d8b587')}r(0,221,WORLD,3,'#242b41');r(0,220,WORLD,1,'#9b8d88');r(0,243,WORLD,3,'#273047')}
function snow(t,camera,amount=75){for(let i=0;i<amount;i++){let x=(pick(i+4)*900+t*(5+pick(i+8)*7)-camera*.13)%900,y=(pick(i+62)*380+t*(6+pick(i+22)*15))%380;r(x,y,i%6===0?2:1,i%6===0?2:1,i%6===0?'#fff0de':'#c5dce88f')}}
function inside(zone){const p=PALETTES[zone];banded(0,228,p[0],p[2]);r(0,0,WORLD,29,p[0]);r(0,28,WORLD,5,'#211c325a');r(0,229,WORLD,4,p[0]);r(0,233,WORLD,7,p[4]);r(0,240,WORLD,120,p[3]);for(let y=248;y<360;y+=13){r(0,y,WORLD,1,p[4]);for(let x=0;x<WORLD;x+=72)r(x+(y%26?36:0),y,1,12,p[4])}for(let i=0;i<260;i++){let xx=pick(i+39)*WORLD,yy=245+pick(i+601)*115;r(xx,yy,3+i%6,1,i%4?'#f4dbc21b':'#1715262c')}for(let i=0;i<340;i++){let xx=pick(i+12)*WORLD,yy=38+pick(i+30)*185;r(xx,yy,i%6===0?4:2,1,i%3?'#f7d9ba0d':'#2e25330c')}r(0,34,WORLD,2,'#e3bc9b42');r(0,37,WORLD,1,'#351f2c3b');r(0,223,WORLD,2,'#f2c1a337')}
function columns(x,y,h=195,c='#e4c8a8'){r(x-4,y,22,6,'#ad8982');r(x,y+6,14,h-12,c);r(x+2,y+7,2,h-14,'#ffdfb6');r(x+10,y+7,2,h-14,'#a28685');r(x-4,y+h-6,22,6,'#b79c93')}
function door(x,y,w=54,h=117){rect(x,y,w,h,'#544657','#2c273d',3);r(x+5,y+5,w-10,h-10,'#695363');r(x+8,y+8,w-16,27,'#503f53');r(x+w-10,y+Math.floor(h*.53),4,3,'#e0b77b')}
function pendant(x,y=22){r(x,y,1,40,'#2d2639');r(x-14,y+39,28,15,'#dbba91');r(x-11,y+53,22,4,'#ffdfa8');glow(x,y+57,75,'#ffe1ab2b')}
function plant(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);r(-7,-13,14,13,'#664653');r(-8,-15,16,4,'#a87d66');r(-1,-40,2,25,'#557c57');for(let i=0;i<8;i++){let yy=-37+i*3,xx=(i%2===0?-1:1);r(xx<0?-11:0,yy,11,5,i%3?'#5b8f65':'#91b27a');r(xx<0?-9:2,yy,6,2,'#b2ca81')}ctx.restore()}
function shelf(x,y,w=56,h=115){rect(x,y,w,h,'#423744','#2a2636',3);for(let j=0;j<4;j++){let yy=y+5+j*27;r(x+3,yy+20,w-6,3,'#725868');for(let i=0;i<5;i++){let ww=5+Math.floor(pick(j*6+i)*4);r(x+6+i*9,yy+5+(i%2)*3,ww,15-(i%2)*3,['#967c76','#c2a17a','#526e63','#b5a394','#855968'][i])}}}
function painting(x,y,w,h,kind){rect(x,y,w,h,'#a98364','#77584c',3);r(x+4,y+4,w-8,h-8,'#d9b37d');r(x+7,y+7,w-14,h-14,kind===1?'#758e91':'#564d66');if(kind===1){poly([[x+7,y+h-7],[x+w*.45,y+h*.35],[x+w*.65,y+h*.65],[x+w-7,y+h*.32],[x+w-7,y+h-7]],'#445e6a');r(x+w-19,y+11,8,8,'#f6ce98')}else{r(x+w*.38,y+9,w*.24,h*.37,'#bf927c');poly([[x+w*.2,y+h-7],[x+w*.35,y+h*.5],[x+w*.7,y+h*.5],[x+w*.83,y+h-7]],'#a69a78')}r(x+w/2-6,y+h+4,12,3,'#d6c2a4')}
function table(x,y,w=120){r(x+8,y+5,7,34,'#4a3442');r(x+w-15,y+5,7,34,'#4a3442');r(x,y,w,8,'#916e55');r(x,y,w,3,'#c59b72');r(x,y+8,w,3,'#513940');for(let i=0;i<Math.floor(w/13);i++){let xx=x+5+i*13;r(xx,y+4,7,1,'#e1b98b70')}r(x+8,y+14,2,24,'#b18a6e55');r(x+w-15,y+14,2,24,'#b18a6e55')}
function chair(x,y){r(x,y-31,4,31,'#715561');r(x+4,y-30,18,15,'#936e64');r(x,y-10,24,5,'#aa8770');r(x+2,y-5,3,15,'#493746');r(x+20,y-5,3,15,'#493746')}
function cup(x,y){r(x,y,9,9,'#e0b38a');r(x+8,y+2,4,5,'#e0b38a');r(x+9,y+3,2,3,'#7e5555');r(x+1,y,7,2,'#fff1cb')}
function bottle(x,y,c='#9b9e53'){r(x+3,y,4,6,'#bdc28d');r(x+1,y+5,8,17,c);r(x+2,y+8,6,7,'#e9c797');r(x+3,y,4,2,'#f1dbad')}
function couch(x,y,w=120){r(x+4,y-21,w-8,28,'#51425f');r(x+9,y-18,w-18,18,'#725d77');r(x,y-9,9,29,'#45374f');r(x+w-9,y-9,9,29,'#45374f');r(x+9,y+3,w-18,15,'#927483');r(x+4,y+18,w-8,7,'#403348');r(x+9,y+25,5,5,'#261f31');r(x+w-14,y+25,5,5,'#261f31')}
function bed(x,y,w=160){r(x+4,y-45,w-8,52,'#54434b');r(x+8,y-42,w-16,44,'#d8c1a6');r(x+11,y-40,w-22,15,'#f5d9b3');r(x+17,y-38,49,12,'#ffe2c5');r(x+72,y-38,50,12,'#efcaa7');r(x+6,y-26,w-12,38,'#e5c7a8');r(x+45,y-26,35,38,'#81777c');for(let i=0;i<35;i+=3)r(x+45+i,y+8,1,7,'#b8a697');r(x+4,y+10,w-8,8,'#8a625a');r(x+8,y+18,4,14,'#44343f');r(x+w-12,y+18,4,14,'#44343f')}
function roomWindow(x,y,w=70,h=95,day=false){rect(x,y,w,h,day?'#e2ae91':'#283c57','#54444b',4);for(let i=0;i<12;i++)r(x+6+pick(i+72)*(w-12),y+8+pick(i+25)*(h-16),2,2,day?'#fae3b8':'#ccaf85');r(x+w/2-2,y,4,h,'#8c7372');r(x,y+h/2-2,w,4,'#8c7372');r(x-5,y+h,w+10,6,'#b29385');for(let j=0;j<14;j++){r(x-13+j,y-4,1,h+10,j%3?'#ab8d8d':'#796b78');r(x+w+j,y-4,1,h+10,j%3?'#ab8d8d':'#796b78')}}
function tv(x,y,w=70,h=44,screen='#171c33'){rect(x,y,w,h,screen,'#241f30',4);r(x+w/2-2,y+h,5,9,'#332839');r(x+w/2-12,y+h+8,25,3,'#3b2a35');r(x+w-6,y+h-3,2,1,'#b8e0a4')}
function bin(x,y){rect(x,y-38,38,38,'#52665c','#24383d',3);r(x-4,y-43,46,6,'#687b6c');r(x+6,y-35,2,31,'#758275');r(x+29,y-35,2,31,'#3d504d')}
function rat(x,y,t){let a=Math.floor(t*9)%2;ctx.save();ctx.translate(Math.round(x),Math.round(y+a));r(0,-5,13,6,'#6d6574');r(10,-7,5,6,'#8a7985');r(12,-8,2,3,'#d3a3a0');r(15,-4,1,2,'#f2a49d');r(4,1,3,2,'#4c4358');r(10,1,3,2,'#4c4358');r(-6,-2,6,1,'#c59697');r(-9,-4,3,1,'#c59697');ctx.restore()}
function fairy(x1,x2,y,t){line(x1,y,x2,y+6,'#4e3948');for(let x=x1;x<x2;x+=13){let sy=y+Math.round(Math.sin(x*.025)*3);r(x,sy,2,5,'#efc888');glow(x,sy+2,12,'#ffc87833')}}
function pixelHeart(x,y,s=1,c='#f3a2a0'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);r(-5,0,4,3,c);r(1,0,4,3,c);r(-6,2,12,4,c);r(-5,6,10,2,c);r(-3,8,6,2,c);r(-1,10,2,2,c);r(-4,2,2,2,'#ffe2c5');ctx.restore()}
function character(x,y,type='yana',face=1,walk=false,t=0,pose='normal',scale=1.7){
 const pal={yana:['#b75e40','#e08b53','#eac083','#536746','#73895b','#463d4b'],vanya:['#42313b','#735046','#a47a59','#536277','#7c8d9a','#34394f'],aivar:['#ad552f','#d37b41','#f5ad69','#414f68','#5c7793','#33384a'],keeper:['#42313b','#735046','#a47a59','#789e63','#b1c47b','#3d4550'],member:['#4d3540','#8b6759','#ac826b','#716455','#a89276','#42404a'],member2:['#593f3a','#9f795a','#bb9674','#566977','#88999c','#3b4152'],aunt:['#4b3441','#967365','#ba9981','#7f485e','#a76a75','#493343'],arthur:['#906a60','#b08a75','#e8ba92','#534559','#8e758a','#48384a']};
 const p=pal[type]||pal.vanya,skin='#efbd9d',dark='#302436',shadow='#bf8678';
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(face*scale,scale);
 // silhouette shadow lies on ground in world units
 r(-7,0,14,2,'#17152555');
 if(pose==='fallen'){ctx.translate(2,-1);ctx.rotate(-Math.PI/2);ctx.translate(-5,5)}
 let beat=walk?Math.floor(t*9)%4:0,back=[0,2,0,-2][beat],front=-back;
 let bob=walk?(beat%2):Math.floor(t*1.5)%2*.3;ctx.translate(0,-bob);
 // Shoes and legs: front and rear independent
 r(-6+back,-14,5,11,dark);r(-5+back,-13,3,9,p[5]);r(-7+back,-4,7,4,'#242637');r(-6+back,-3,5,1,'#697183');
 r(1+front,-14,5,11,dark);r(2+front,-13,3,9,p[5]);r(0+front,-4,7,4,'#242637');r(1+front,-3,5,1,'#697183');
 // shoulders and torso
 r(-7,-27,14,15,dark);r(-6,-26,12,14,p[3]);r(-4,-25,7,11,p[4]);r(3,-26,3,13,p[3]);r(-6,-15,12,2,'#332c3e');
 // arms
 r(-9,-25,3,11,p[3]);r(-9,-15,3,3,skin);r(6,-25,3,11,p[3]);r(6,-15,3,3,skin);
 if(type==='yana'){r(-5,-23,1,9,'#96a27b');r(-2,-24,1,8,'#66794d');r(1,-23,1,9,'#96a27b')}
 // neck, head hair silhouette
 r(-2,-30,5,5,shadow);r(-7,-41,14,13,dark);r(-6,-42,12,2,p[0]);r(-6,-41,12,12,p[0]);r(-4,-39,11,11,skin);r(6,-35,2,4,skin);r(-4,-29,9,2,shadow);
 if(type==='yana'){ // auburn bob, distinct blonde face-framing streaks
   r(-8,-40,4,16,p[0]);r(-7,-38,2,13,p[1]);r(-6,-42,10,3,p[1]);r(-5,-41,4,3,p[2]);r(0,-41,3,4,p[2]);r(3,-39,3,6,p[1]);r(-3,-39,2,11,p[2]);r(-5,-37,2,11,p[1]);r(-7,-28,3,4,p[0]);r(5,-31,2,4,p[1]);
 }else if(type==='aivar'){for(let i=0;i<7;i++){let xx=-7+i*2,yy=-42-Math.floor(pick(i+17)*3);r(xx,yy,4,5,p[0]);r(xx+1,yy,2,3,p[1]);r(xx+1,yy,1,1,p[2])}r(-7,-40,5,6,p[1]);r(-5,-39,2,5,p[2]);r(5,-41,3,6,p[0])}
 else if(type==='arthur'){r(-6,-40,12,3,skin);r(-7,-37,3,7,p[0])}
 else {r(-7,-42,13,4,p[0]);r(-5,-44,7,4,p[1]);r(-7,-43,3,7,p[1]);r(-3,-43,5,3,p[2]);r(0,-41,4,4,p[1]);r(-4,-39,3,4,p[0]);r(-7,-39,3,8,p[0]);r(5,-40,2,4,p[0])}
 // face facing mark
 r(0,-35,2,1,'#30293a');r(4,-35,1,1,'#30293a');r(2,-32,2,1,'#cb8b78');r(1,-30,3,1,'#9d5f64');r(5,-33,1,1,'#f9d2b0');
 if(type==='member'){r(-1,-36,7,1,'#291f31');r(-1,-35,1,3,'#291f31');r(5,-35,1,3,'#291f31');r(1,-33,4,1,'#291f31')}
 if(type==='keeper'){r(-9,-15,4,4,'#d7d8c3');r(6,-15,4,4,'#d7d8c3')}
 if(pose==='camera'){rect(7,-35,10,7,'#4c5463','#211c2c',1);r(15,-33,3,4,'#838797');r(9,-34,3,3,'#282f42')}
 if(pose==='skate'){r(-7+back,0,8,1,'#dbe2ee');r(front,0,8,1,'#dbe2ee')}
 ctx.restore();
}
function icon(name,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const o='#362c42',gold='#efc28c',cream='#fbe5bb',pink='#d98c91',green='#9eb989';switch(name){
case'heart':pixelHeart(0,-7,1.1);break;
case'bandage':rect(-8,-11,16,22,'#e6d7bd',o,2);r(-7,-14,14,5,'#8799ad');r(-5,-1,10,6,'#df958b');r(-1,-5,2,14,cream);r(-6,0,12,2,cream);break;
case'beer':for(let i of [-10,2]){rect(i,-8,9,17,gold,o,1);r(i+1,-9,7,4,cream);r(i+9,-5,3,7,cream);r(i+2,-4,2,11,'#d99254')}break;
case'ball':case'coin':r(-6,-8,12,16,gold);r(-8,-6,16,12,gold);r(-5,-5,10,10,name==='ball'?'#5c647b':'#bd794e');r(-2,-5,3,9,gold);break;
case'art':rect(-10,-9,20,18,gold,o);rect(-6,-5,12,10,'#78949a',o,1);poly([[-5,4],[0,-1],[5,4]],green);break;
case'gamepad':r(-12,-6,24,13,o);r(-10,-5,20,10,'#9e9eaf');r(-8,-2,7,2,'#444258');r(-5,-5,2,8,'#444258');r(4,-2,3,3,pink);r(8,-4,2,2,gold);break;
case'glove':r(-7,-4,15,13,cream);for(let i=-7;i<9;i+=4)r(i,-10,3,9,cream);r(-10,-1,5,5,cream);r(-5,7,10,3,pink);break;
case'card':case'ticket':rect(-11,-7,22,14,cream,o,1);r(-7,-3,14,2,pink);r(-7,2,9,1,'#8b7b7b');break;
case'rat':rat(-6,2,0);break;
case'dumpling':poly([[-12,2],[-9,-4],[-4,-8],[4,-8],[9,-4],[12,2],[8,7],[-8,7]],cream);for(let i=-8;i<9;i+=4)r(i,3,2,2,gold);break;
case'clip':rect(-7,-11,14,22,'#646b82',o,2);r(-3,-7,6,14,'#2e273b');r(4,-6,2,7,cream);break;
case'dice':rect(-9,-9,18,18,cream,o,1);for(let [a,b] of [[-5,-5],[4,-5],[-1,-1],[-5,4],[4,4]])r(a,b,2,2,'#675067');break;
case'phone':rect(-7,-12,14,24,'#8599b4',o,2);r(-4,-7,8,5,cream);r(-4,0,8,3,green);r(-1,8,2,1,cream);break;
case'chicken':r(-8,-3,15,11,cream);r(3,-9,7,10,cream);r(10,-4,3,2,gold);r(4,-11,4,3,pink);r(7,-6,1,1,o);r(-4,8,2,4,gold);r(3,8,2,4,gold);break;
case'fire':poly([[-10,8],[-9,-3],[-4,0],[0,-13],[3,-2],[8,-6],[10,8]],'#d9765e');poly([[-6,7],[-3,-1],[1,1],[3,-5],[6,8]],gold);r(-1,3,3,5,cream);break;
case'camera':rect(-12,-7,24,15,'#83869a',o,2);r(-8,-10,8,3,'#83869a');rect(-4,-5,10,10,'#4e6680',o,2);r(0,-2,2,3,'#c5d3d4');break;
case'tea':cup(-5,-4);r(-7,-8,2,3,cream);r(0,-11,2,4,cream);break;
case'skate':r(-9,-9,10,14,'#9a8eab');r(-8,0,16,7,'#9a8eab');r(-8,8,17,2,'#d2e1e6');r(-7,5,2,3,'#d2e1e6');r(5,5,2,3,'#d2e1e6');break;
default:pixelHeart(0,-6,1.1);
}ctx.restore()}
const OUT=new Set(['clockhouse','canal','football','rats','palace','photo','rink','finale','bus']);
// Art nouveau house with the iconic curved copper roof and paired narrow oval windows.
function clockHouse(x,y,w=177,h=244){ctx.save();ctx.translate(x,y);ctx.scale(w/264,h/244);
 // side elevation and warm light on the plaster
 poly([[0,87],[42,58],[256,74],[264,93],[264,244],[0,244]],'#725351');r(9,87,247,157,'#a77e66');r(13,91,242,153,'#bd967d');r(20,92,72,151,'#cd9978');r(100,91,150,153,'#aa8273');r(203,85,53,159,'#9a766b');poly([[0,96],[17,87],[17,244],[0,244]],'#725759');
 // Curving spire and oxidised copper mansard, split between reflected amber and shade.
 const roof=[[27,91],[27,71],[39,55],[65,42],[91,21],[111,5],[119,-2],[123,0],[124,17],[139,35],[164,52],[197,64],[216,73],[217,92]];
 poly(roof,'#50615a');ctx.save();ctx.beginPath();roof.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();poly([[3,95],[3,52],[117,-5],[127,3],[113,44],[105,91]],'#aa8057');
 for(let k=-6;k<18;k++){let end=28+k*11;line(121,2,121+(end-121)*.24,32,k%2?'#d2a16c':'#718278',1);line(121+(end-121)*.24,32,121+(end-121)*.75,61,k%2?'#b28d64':'#354b49',1);line(121+(end-121)*.75,61,end,94,k%2?'#c49566':'#384b48',1)}
 ctx.restore();r(26,89,193,5,'#4b3d42');r(27,89,192,2,'#d2aa77');for(let [xx,yy,lit] of [[78,46,true],[158,50,false]]){ctx.fillStyle='#333d45';ctx.beginPath();ctx.ellipse(xx,yy,7.4,10.5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=lit?'#e8c688':'#6f96a2';ctx.beginPath();ctx.ellipse(xx,yy,5,7.7,0,0,Math.PI*2);ctx.fill();r(xx-2,yy-5,2,7,lit?'#f8e3ab':'#a8c3c2')}
 for(let [xx,yy] of [[48,75],[117,75]]){poly([[xx-10,yy+10],[xx-10,yy],[xx-6,yy-8],[xx+2,yy-10],[xx+10,yy-2],[xx+10,yy+10]],'#483e4a');r(xx-6,yy,12,10,'#7a8790');r(xx-1,yy-5,2,15,'#473d43')}
 // Cornices, pilasters, arched street entrance, balconies.
 for(let yy of [98,129,165,201,237]){r(9,yy,247,4,'#8b645b');r(9,yy,247,1,'#edba8b')}
 for(let xx of [20,71,95,148,179,231]){r(xx,102,4,135,'#936c64');r(xx+1,104,2,130,'#e1b28f80')}
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){let xx=33+i*42,yy=106+j*35;windowGrid(xx,yy,16,23,i,pick(i*9+j)>.38);r(xx-3,yy-2,22,2,'#d3ac89');r(xx-3,yy+24,22,3,'#76575a');if(i===2&&j>0){r(xx-7,yy+22,31,4,'#3c3541');for(let k=0;k<7;k++)r(xx-6+k*5,yy+9,1,15,'#3e3642');r(xx-7,yy+9,30,2,'#51434a')}}
 rect(106,211,33,34,'#524653','#655052',2);r(110,213,25,32,'#403d46');r(121,217,2,4,'#d9b48c');ctx.restore()}
function cityFacade(x,y,w=160,h=135){brick(x,y,w,h,'#68627a','#403d54');r(x-4,y-4,w+8,6,'#97818a');r(x,y+h-7,w,7,'#3f3f55');for(let z=0;z<2;z++)for(let i=0;i<Math.floor(w/31);i++)windowGrid(x+9+i*31,y+13+z*34,15,22,i,pick(z*3+i)>.25);door(x+w/2-20,y+h-48,40,48)}
function arcade(x,y,c,t,n){rect(x,y-69,44,69,c,'#241c33',3);r(x+3,y-65,38,12,'#453658');txt(['PLAY','PIXEL','GAME','HIGH'][n%4],x+22,y-57,8,'#f5c58b','center');rect(x+7,y-48,30,23,'#334764','#17162c',3);for(let k=0;k<6;k++)r(x+10+((k*9+Math.floor(t*12))%22),y-43+k%3*5,3,3,k%2?'#f08c96':'#8fcda5');r(x+4,y-23,36,9,'#9c6881');r(x+12,y-26,3,7,'#edb36e');r(x+26,y-20,4,2,'#eab0b1');r(x+7,y-9,30,3,'#45233e');r(x+3,y-12,3,8,'#da8297')}
function palaceBuilding(){r(5,112,850,119,'#6b947e');r(4,106,852,8,'#c3bc9d');r(0,100,860,6,'#537a70');r(0,145,860,6,'#cfb593');r(0,185,860,5,'#c7bc9c');for(let i=0;i<25;i++){let x=10+i*35;windowGrid(x+8,118,15,23,i,true);windowGrid(x+8,155,15,23,i,i%3!==0);windowGrid(x+8,197,15,23,i,i%2===0);columns(x,112,72,'#c8c2a4')}r(0,227,860,7,'#88978a');for(let i=0;i<12;i++){let x=14+i*73;poly([[x-8,108],[x+8,96],[x+24,108]],'#d9c6a6')}}
function fir(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);r(-3,-12,6,13,'#65505c');for(let j=0;j<4;j++){let yy=-100+j*21,ww=13+j*8;poly([[0,yy],[ww,yy+30],[-ww,yy+30]],j%2?'#355f5c':'#497b6d');poly([[-ww,yy+28],[-ww+10,yy+19],[0,yy+25],[ww-8,yy+19],[ww,yy+30]],'#acc9c6');for(let k=0;k<3;k++){let px=(pick(j*9+k)-.5)*ww*1.6,py=yy+23+pick(k+12)*4;r(px,py,3,3,['#eebc85','#e8898b','#d6e4bc'][k]);glow(px,py,10,'#ffce8f30')}}star(0,-103,'#ffdb8c');ctx.restore()}
function fireworks(t){for(let j=0;j<5;j++){let ph=(t*.35+j*.28)%1,xx=100+j*124+Math.sin(j)*22,yy=45+pick(j+11)*65;if(ph<.18){r(xx,yy+80*(1-ph/.18),2,7,'#f5d58c');continue}let q=(ph-.18)/.82,R=8+q*61;ctx.globalAlpha=1-q;for(let k=0;k<32;k++){let a=k*Math.PI/16,rr=R*(.7+pick(j*40+k)*.4);r(xx+Math.cos(a)*rr,yy+Math.sin(a)*rr+q*q*23,k%4?2:3,2,['#ffd28c','#f29eb7','#b9dce4','#aacead','#f2ba8c'][j])}ctx.globalAlpha=1}}
function snowCleaner(t,camera){
 const loop=(t%3.25)/3.25,frames=spriteSpecial.snowCleaner;
 const fidx=loop<.25?0:loop<.48?1:loop<.75?2:3;
 const x=507+Math.round(Math.sin(t*.46)*13),y=277;
 // Low piles in front of the shovel and the cleared ice behind.
 for(let j=0;j<12;j++){let xx=x+22+j*4,hh=6+Math.round(pick(j+61)*5)-(fidx===2?4:0);r(xx,y-hh,5,hh,'#cee2e8');r(xx,y-hh,4,2,'#eff6f5')}
 if(frames&&frames[fidx]){
  const f=frames[fidx],k=88/frames[0].h,w=f.w*k,h=f.h*k,anchor=[.37,.32,.33,.31][fidx];
  r(x-14,y,29,2,'#53778c77');ctx.drawImage(f.img,f.x,f.y,f.w,f.h,Math.round(x-w*anchor),Math.round(y-h),Math.round(w),Math.round(h));
 }
 if(loop>=.48&&loop<.75){let p=(loop-.48)/.27;for(let j=0;j<17;j++){let xx=x+31+p*(23+pick(j+77)*27),yy=y-21-25*Math.sin(p*Math.PI)+pick(j+96)*13+p*15;r(xx,yy,j%3===0?3:2,2,'#edf6f6')}}
 // A repeating text bubble belongs to the snow cleaner, not the main dialogue.
 if(t%5.3<3.65){
  const bx=Math.max(camera+105,Math.min(camera+535,x+10)),by=127;
  r(bx-94+3,by+3,188,29,'#27334288');rect(bx-94,by,188,29,'#253749','#e2e9e3',1);
  poly([[bx-8,by+28],[bx+7,by+28],[x+4,by+42]],'#253749');
  txt('Опять снег выпал!',bx,by+19,14,'#fff8e8','center');
 }
}
function renderScene(scene,camera,t,player,dialogue,title=false){
 let zone=scene.zone,p=PALETTES[zone];ctx.imageSmoothingEnabled=false;
 if(OUT.has(zone))outside(zone,camera,t);else{ctx.save();ctx.translate(-Math.round(camera),0);inside(zone);ctx.restore()}
 ctx.save();ctx.translate(-Math.round(camera),0);
 if(OUT.has(zone)){pavement(zone);switch(zone){
 case'bus':cityFacade(10,72,240,174);cityFacade(600,88,255,159);lamp(270,245);r(278,111,4,130,'#394253');r(263,109,37,20,'#668d9c');txt('BUS',281,123,12,'#f7e5b8','center');drawBus(337+(scene.boardAt!=null?(t-scene.boardAt)*260:0),246,t);break;
 case'clockhouse':{r(0,0,WORLD,247,'#8b727520');cityFacade(2,123,178,125);cityFacade(555,93,305,156);clockHouse(376,7,179,241);for(let x of [182,687])lamp(x,252);line(0,53,WORLD,20,'#3d374e',1);line(0,68,WORLD,44,'#524557',1);r(0,247,WORLD,14,'#a28b82');r(0,261,WORLD,4,'#6a6267');r(0,272,WORLD,88,'#41414e');for(let i=0;i<13;i++){let x=i*72;r(x,321,36,3,'#b6a191');r(x,323,30,1,'#e4c4a1')}for(let i=0;i<130;i++)r(pick(i+3)*WORLD,265+pick(i+8)*95,5,1,'#ad9f9c24');for(let x=0;x<WORLD;x+=31)r(x,263,29,5,'#7c7175');clockhouseComedy(t,camera);break;}
 case'canal':{
  // Twilight granite quay, no disconnected stairways. Golden lights reflect on still water.
  r(0,185,WORLD,85,'#26334c');r(0,183,WORLD,3,'#987e7e');r(0,186,WORLD,2,'#5b5364');
  for(let j=0;j<15;j++){let xx=12+j*61+pick(j+199)*22;for(let k=0;k<13;k++){let yy=189+k*5+pick(j*11+k)*3;r(xx+Math.sin(t*1.3+k)*8-k*.7,yy,4+k*1.85,1,k%3?'#ce8d5d62':'#f7ca8a9b')}}for(let i=0;i<170;i++){let xx=(pick(i+81)*WORLD+Math.sin(t*.75+i)*8+WORLD)%WORLD,yy=190+pick(i+9)*68;let ww=3+pick(i+17)*28;r(xx,yy,ww,1,i%11===0?'#d6a88b9c':i%4===0?'#8aa5bc88':'#4b647d90')}
  // Uniform embankment and granite coping with a continuous iron parapet.
  r(0,247,WORLD,5,'#b5a39a');brick(0,252,WORLD,13,'#746974','#474353');r(0,265,WORLD,95,'#716772');for(let yy=272;yy<360;yy+=15)for(let xx=-32;xx<WORLD;xx+=64){let x=xx+(yy%30?32:0);r(x,yy,63,14,'#79707e');r(x+1,yy+1,61,1,'#a5999d');r(x+1,yy+12,61,2,'#534c61')}
  for(let xx=0;xx<WORLD;xx+=27){r(xx,225,3,24,'#252739');r(xx+1,226,1,20,'#b19b8a')}r(0,224,WORLD,3,'#29283c');r(0,245,WORLD,3,'#54434c');
  for(let x of [78,310,550,775]){lamp(x,259);glow(x,175,70,'#efb5733e')}r(288,252,167,6,'#b5aaa0');r(288,258,167,5,'#545061');bottle(376,240);bottle(390,240,'#a2a568');break;
 }
 case'football':r(0,199,WORLD,161,'#3e6954');for(let j=0;j<5;j++)r(j*172,199,85,161,'#46765c');r(0,244,WORLD,2,'#d2d6ad');r(0,326,WORLD,2,'#d3d7af');r(292,208,220,2,'#dce2be');r(292,208,2,120,'#dce2be');r(510,208,2,120,'#dce2be');for(let i=0;i<18;i++)line(0,202+i*4,WORLD,202+i*4,'#81938e24');r(319,151,143,5,'#dde4d0');r(319,151,5,93,'#e2e7d2');r(457,151,5,93,'#e2e7d2');for(let x=326;x<462;x+=9)r(x,156,1,87,'#d9e3ce73');for(let y=161;y<240;y+=8)r(324,y,134,1,'#d9e3ce73');r(365+Math.sin(t*2)*45,267,6,6,'#e5dfcb');r(367+Math.sin(t*2)*45,268,2,2,'#35384a');for(let x of [85,729]){r(x,54,4,147,'#303b4b');for(let j=0;j<3;j++)rect(x-15+j*11,58,11,8,'#f5e5b9','#525c6b',1);glow(x,62,70,'#e9efbd31')}drawSceneFootball(t);break;
 case'rats':cityFacade(30,82,260,166);cityFacade(305,94,235,153);cityFacade(555,79,300,168);for(let x of [303,347,394])bin(x,251);r(393,248,28,8,'#6b5a5f');for(let i=0;i<4;i++)rat(290+(Math.sin(t*1.1+i*2)*.5+.5)*200,267+i*7,t+i);if(scene.ratStartAt==null&&(player.x>=235||dialogue||title))scene.ratStartAt=t;let elapsed=scene.ratStartAt==null?-1:t-scene.ratStartAt;if(elapsed>=0&&elapsed<.86){let j=elapsed/.86;character(390+35*j,258-49*Math.sin(j*Math.PI),'streetMustacheJump',1,false,t,'normal',1.55)}else if(elapsed>=.86&&elapsed<4.9){let runner=425+(elapsed-.86)*190;character(runner,260-Math.abs(Math.sin(elapsed*16))*7,'streetMustacheRun',1,false,t,'normal',1.55);for(let i=0;i<16;i++){let xx=runner-37-i*13+Math.sin(elapsed*9+i)*9;if(xx>290)rat(xx,266+i%4*7,t+i*.37)}}lamp(155,246);lamp(709,246);break;
 case'palace':palaceBuilding();r(179,120,13,123,'#a3a19b');r(167,239,38,7,'#7d7e83');r(173,114,26,8,'#b4a7a2');r(183,94,6,20,'#827b85');for(let x of [80,720])lamp(x,247);character(439,272,'fireMan',-1,true,t,'normal',1.6);for(let j=0;j<3;j++){let a=t*2+j*2.09,x=439+Math.cos(a)*44,y=211+Math.sin(a)*26;icon('fire',x,y,.65);glow(x,y,24,'#ffae623e')}break;
 case'photo':rail();cityFacade(35,105,165,141);cityFacade(580,90,250,157);for(let x of [235,535])lamp(x,244);for(let i=0;i<2;i++){r(289+i*22,228,3,17,'#71576a');r(283+i*22,223,15,10,'#d8a88a')}break;
 case'rink':r(0,201,WORLD,159,'#83a8bf');r(0,201,WORLD,2,'#d0ddeb');for(let y=208;y<360;y+=13){r(0,y,WORLD,1,'#b5cddd');for(let x=4;x<WORLD;x+=95)r(x+pick(y+x)*30,y+3,28,1,'#d5e6ec88')}r(0,192,WORLD,5,'#c4d8da');r(0,212,WORLD,5,'#c4d8da');for(let x=0;x<WORLD;x+=33)r(x,193,3,24,'#5f7d92');for(let x of [75,296,570,788])lamp(x,210);fairy(0,850,163,t);for(let x of [28,760,330,600])fir(x,208,x===330?1.1:.7);for(let x=10;x<850;x+=20){r(x,211,8,2,'#edf5f5');glow(x+4,213,12,'#bde5f32a')}for(let j=0;j<18;j++){let xx=12+j*47;line(xx,276+j%4*14,xx+25,281+j%4*14,'#e3f0f28c');line(xx+15,281+j%4*14,xx+32,284+j%4*14,'#5d8da550')}for(let i=0;i<7;i++){let a=t*(.38+i*.05)+i*1.14,xx=430+Math.sin(a)*390,yy=235+i%3*12;character(xx,yy,'crowd'+(i+4),Math.cos(a)>0?1:-1,true,t+i,'skate',1.1+i%3*.10);r(xx-12,yy+3,24,1,'#e8f3f4a0')}snowCleaner(t,camera);break;
 case'finale':rail();for(let x of [90,320,690])lamp(x,246);for(let x of [32,230,590,820])fir(x,256,x===590?1.6:1);fairy(0,860,133,t);for(let i=0;i<25;i++){let xx=520+pick(i+98)*140,yy=250+pick(i+78)*52;r(xx,yy,2,2,'#ffd7a066')}fireworks(t);break;
 }}else{
 switch(zone){
 case'chat':{
  // Warm, readable side view. Floor and furniture all share the same world baseline.
  banded(32,229,'#5a4c60','#b18d84');r(0,29,WORLD,4,'#716072');r(0,228,WORLD,5,'#58465a');r(0,233,WORLD,7,'#a68474');
  r(0,240,WORLD,120,'#78655f');for(let y=246;y<360;y+=14){r(0,y,WORLD,1,'#543f48');for(let x=-30;x<WORLD;x+=64)r(x+(y%28?32:0),y,1,14,'#59474b')}
  // A window, curtains, a radiator and a potted plant.
  roomWindow(62,66,124,112,false);r(55,187,137,37,'#baa4a0');for(let i=0;i<15;i++){r(58+i*9,190,2,31,'#816f75');r(61+i*9,190,3,31,'#d6bcb0')}plant(159,177,.72);
  // Kitchen cabinets and cooker on the left.
  for(let x of [213,269,550,606,662,718]){rect(x,73,53,62,'#bfa79d','#6c5963',2);r(x+4,77,45,53,'#ccb7a7');r(x+36,117,9,3,'#7c6770');rect(x,186,53,45,'#bba99e','#68595f',2);r(x+4,190,45,35,'#cfb8a8');r(x+36,215,9,3,'#79646b')}
  r(208,169,586,10,'#74656c');r(208,169,586,3,'#c7b5a3');for(let i=0;i<92;i++){let x=212+pick(i+600)*581;r(x,170+i%5,2+i%3,1,i%2?'#d4c1ae':'#685b63')}
  for(let x=209;x<795;x+=18){rect(x,137,18,29,'#dbc8b8','#a69087',1);r(x+2,140,14,2,'#f2dac0');if(Math.floor(x/18)%5===0){r(x+7,147,4,4,'#a79392');r(x+8,148,2,2,'#e8c9b8')}}
  rect(213,179,103,51,'#7c7b83','#5b4d59',3);r(217,183,95,8,'#ada3a0');rect(221,198,86,24,'#4d4858','#6b6067',2);r(229,203,70,12,'#655e6b');for(let i=0;i<4;i++){r(222+i*23,185,4,3,'#443b49');r(223+i*23,174,15,3,'#423c45')}
  r(579,161,79,8,'#9da3a1');r(634,145,4,16,'#d9c6b5');r(625,145,13,3,'#d9c6b5');r(625,148,3,8,'#d9c6b5');
  door(775,91,65,147);pendant(352,18);plant(697,168,.65);cup(742,166);r(556,154,12,12,'#9d6f65');r(568,149,10,16,'#c6a181');
  // Dining nook in the foreground, with the chair left of the table.
  r(286,258,205,56,'#857473');r(293,265,191,43,'#ac9290');for(let y=270;y<305;y+=9)r(298,y,180,1,'#bca49b');
  chair(318,262);table(356,233,134);r(363,232,119,4,'#bd9476');cup(382,217);icon('phone',365,223,.72);
  // Chat stays inside the scene, without covering the actor.
  rect(396,51,194,111,'#28253a','#797384',3);txt('ЧАТ: ебаные умники',493,69,10,'#e5d1d9','center');
  r(406,80,160,25,'#504258');txt('Ваня: ребят...',415,95,9);r(430,111,144,24,'#49634d');txt('Яна: пантенол?',436,126,9);r(413,141,85,13,'#504258');txt('Вези',421,150,9);break;
 }
 case'bar':brick(0,48,WORLD,178,'#573048','#321c3b');for(let i=0;i<5;i++){let x=i*180+50;line(x,22,x+85+Math.sin(t+i)*27,225,['#e37f8b66','#a777d86b','#6c93d966'][i%3],23);r(x,22,18,9,'#15162b');glow(x+10,33,50,'#df7cb12c')}rect(310,55,190,57,'#4a213d','#7f3d61',3);txt('1703',405,91,26,'#f7a3a0','center');glow(405,85,100,'#e968a232');for(let x of [280,535]){r(x,36,26,199,'#241d2c');r(x+2,38,3,195,'#6c4555')}klimt(537,95,54,81);for(let x of [200,602]){r(x,208,42,27,'#271d32');r(x+3,212,36,20,'#5e354b')}fairy(15,840,40,t);table(31,234,149);for(let i=0;i<8;i++)bottle(45+i*16,211,['#638c76','#9e784d','#8d6a83'][i%3]);rect(651,159,106,75,'#39243d','#20172b',3);for(let x of [655,710]){rect(x,163,40,63,'#27213b','#4c344c',2);r(x+8,177,24,24,'#77607c');r(x+12,181,16,16,'#23203a')}for(let i=0;i<9;i++){let x=[82,145,214,617,684,770,556,251,825][i],y=249+i%3*12;character(x+Math.sin(t*1.15+i)*11,y,'crowd'+i,i%2?1:-1,true,t+i,i%3?'dance':'normal',1.12+i%3*.1)}for(let i=0;i<24;i++){let x=(i*37+t*18)%WORLD,y=251+pick(i+55)*75;r(x,y,4+i%2,2,['#e4a4ba55','#ab94dc66','#6db4db55'][i%3])}break;
 case'squash':r(116,43,613,190,'#bdc5bd');rect(130,49,585,177,'#d5d7c5','#93a4a2',2);r(133,88,579,3,'#b85f61');r(133,197,579,3,'#b45b60');r(133,220,579,4,'#b45b60');r(0,239,WORLD,2,'#e8d6c2');r(400,240,3,119,'#bd686c');r(110,307,630,2,'#bd686c');r(110,241,2,118,'#bd686c');r(738,241,2,118,'#bd686c');let bx=220+(Math.sin(t*2.5)*.5+.5)*342,by=180+Math.abs(Math.sin(t*4))*35;r(bx,by,5,5,'#3a394b');line(414,228,438,204,'#a66c6e',3);rect(431,194,15,17,'#ccd7ba','#93616e',2);for(let x of [50,795])pendant(x);break;
 case'arcade':for(let i=0;i<12;i++)arcade(20+i*71,224,['#8a568a','#635c91','#467d83','#a6666f'][i%4],t,i);fairy(14,840,88,t);rect(285,40,207,31,'#27203b','#ad6d98',2);txt('ИГРОВЫЕ АВТОМАТЫ',388,60,12,'#f3a6b4','center');for(let x of [210,493,704]){r(x,246,20,4,'#76576e');r(x+8,250,4,15,'#493b58')}break;
 case'museum':for(let i=0;i<8;i++){let x=10+i*110;columns(x,45,182,'#dfc3a1');painting(x+31,88,62,76,i%2)}r(0,213,WORLD,9,'#e1bba0');for(let x of [180,470,750]){r(x,239,80,6,'#6c4657');r(x+8,245,5,14,'#584151');r(x+67,245,5,14,'#584151')}for(let x=0;x<WORLD;x+=27){r(x,240,3,120,'#b3937c33')}mosaic(300,270,260,87);break;
 case'room':case'movie':case'morning':{
  let day=zone==='morning';roomWindow(495,46,94,122,day);r(495,179,93,35,'#d4bbab');for(let x=500;x<588;x+=7)r(x,182,2,29,'#ad948c');pendant(426,16);r(28,90,68,123,'#b8928f');rect(34,92,58,117,'#8b7b87','#ac8c7b',3);r(37,98,51,104,'#cf9c9252');fairy(25,105,83,t);r(8,126,105,4,'#655064');for(let j=0;j<7;j++){let x=9+j*13;poly([[x,130],[x+11,130],[x+14,144],[x+11,178],[x+2,178],[x-2,146]],['#a75e60','#a48a78','#6d4e59','#7d6a80'][j%4])}
 shelf(139,110,84,122);plant(190,112,1.1);plant(230,228,.8);painting(242,75,52,58,1);painting(663,70,53,69,0);painting(725,87,36,49,1);table(275,222,94);tv(279,169,75,43,zone==='movie'?'#344a61':'#20283c');if(zone==='movie'){poly([[283,208],[298,183],[315,208]],'#b0a683');r(321,183,6,21,'#ca937f');r(328,182,5,9,'#d8b1a1')}else if(zone==='room'){r(286,190,61,14,'#496e62');r(304,190,4,5,'#e8c895');r(330,193,4,5,'#d68e99')}
 bed(439,234,188);rug(280,270,320,73);table(666,228,153);rect(695,211,49,15,'#6f6475','#342e42',2);plant(795,227,.8);r(770,204,4,24,'#c09777');r(764,198,16,7,'#f9cc89');glow(772,205,47,day?'#ffeaac19':'#ffc5803a');
 if(zone==='movie'){couch(303,242,104);r(312,242,86,18,'#aa8790');for(let i=0;i<8;i++)r(316+i*10,243,2,17,'#c69a9a')}
 if(zone==='morning'){r(445,208,175,29,'#bd9d90');r(464,208,142,22,'#e4c6a7');cup(676,218);for(let i=0;i<3;i++)r(682+Math.sin(t+i)*3,210-i*4,2,3,'#f9e4c69c')}
 break;}
 case'quiz':case'conspiracy':case'games':{
  for(let x of [45,638])roomWindow(x,52,122,111);for(let x of [120,400,680])pendant(x);rect(287,57,228,94,zone==='conspiracy'?'#3c334a':'#425a56','#74665e',4);txt(zone==='games'?'НАСТОЛЬНЫЕ ИГРЫ':zone==='conspiracy'?'СОБРАНИЕ КОМАНДЫ':'ЧТО? ГДЕ? КОГДА?',401,110,13,'#f6d8ac','center');table(302,231,197);for(let j=0;j<5;j++){let x=318+j*36;r(x,225,17,5,'#e4c9a6');r(x+2,225,9,1,'#917d7b')}if(zone==='games'){for(let [x,y,w] of [[55,226,139],[585,219,151],[134,284,127],[603,284,137]]){for(let a=0;a<2;a++){chair(x-14+a*(w+7),y+28);character(x+14+a*(w-29),y+27,'crowd'+((Math.floor(x/47)+a*3)%11),a?-1:1,false,t+a,'sit',1.2)}table(x,y,w);for(let j=0;j<4;j++){r(x+13+j*(w-25)/4,y-5,10,5,['#d6a17a','#a9b991','#9eaac5'][j%3]);r(x+15+j*(w-25)/4,y-4,5,1,'#eee0bd')}}for(let j=0;j<6;j++){let x=320+j*28;r(x,220,8,8,['#d6a17a','#a9b991','#9eaac5'][j%3]);r(x+3,223,2,2,'#58475a')}}else{cup(420,221);cup(468,221)}
 chair(283,259);chair(505,259);for(let x of [40,715])shelf(x,103,63,133);break;}
 case'kitchen':for(let x=35;x<850;x+=64){rect(x,71,59,68,'#929ba7','#4b5563',2);r(x+5,76,49,51,'#b4b9c2');r(x+45,124,8,2,'#47505d');rect(x,187,59,44,'#929ba7','#4b5563',2);r(x+6,192,47,34,'#b2b9bf')}r(27,176,832,11,'#525963');for(let x=20;x<840;x+=15)r(x,143,14,30,'#d7d8db');rect(590,171,82,10,'#8b8d8c','#575666',2);r(626,159,3,12,'#aab0ad');r(626,159,12,3,'#aab0ad');r(636,159,3,6,'#aab0ad');table(306,235,189);r(332,226,115,9,'#e6cfb4');for(let i=0;i<5;i++)icon('cheese',341+i*21,225,.55);r(449,216,7,15,'#b19a90');r(444,216,17,4,'#c5a785');for(let i=0;i<18;i++)r(317+pick(i)*170,230+pick(i+22)*15,2,1,'#f7e4c9');break;
 case'climb':r(53,39,744,193,'#aaa59f');for(let j=0;j<5;j++){let x=54+j*148;poly([[x,39],[x+120,39],[x+150,229],[x+15,229]],['#888da2','#bda99b','#9aabb0','#a79cae','#c1a595'][j]);line(x+120,39,x+150,229,'#777889',2)}for(let i=0;i<100;i++){let x=65+pick(i+15)*715,y=47+pick(i+29)*176;let c=['#ab696c','#dfbb79','#669c87','#8387ae'][i%4];r(x,y,7,4,c);r(x+1,y-1,4,2,c);r(x+2,y+1,2,1,'#e5d3b878')}r(0,236,WORLD,32,'#687993');for(let x=0;x<WORLD;x+=70)r(x,237,1,30,'#8a9cb0');break;
 case'hall':for(let x of [50,260,545,735]){door(x,104,76,128);r(x+3,93,70,8,'#bac1b3');txt('АУД.',x+37,100,6,'#555267','center')}r(0,48,WORLD,5,'#a2a4a0');for(let x of [175,450,665]){r(x,150,58,80,'#9aa4a5');r(x+2,152,54,75,'#a6b2b1');r(x+5,168,18,4,'#656778')}for(let x of [125,425,725])pendant(x);break;
 case'theatre':r(0,35,WORLD,198,'#3c263d');r(160,55,540,177,'#70424e');r(174,70,512,153,'#2a2941');r(174,170,512,53,'#83615d');for(let x=160;x<700;x+=12){let h=23+Math.sin(x*.05)*8;r(x,47,11,h,'#994c60');r(x+6,47,4,h,'#75364d')}for(let x of [157,673]){r(x,55,27,167,'#a95060');for(let k=0;k<4;k++)r(x+k*7,55,3,166,'#6c344b')}character(380,212,'crowd5',1,false,t,'normal',1.2);r(160,224,540,10,'#bc9678');for(let x=5;x<850;x+=48){r(x,298,40,34,'#75384c');r(x+3,298,34,20,'#9e5263');r(x+2,330,36,9,'#4e2b41')}for(let x of [90,750])glow(x,110,65,'#fcbe7e26');break;
 }}
 // atmospheric warm motes
 for(let i=0;i<24;i++){let x=(pick(i+40)*WORLD+t*(1+i%3))%WORLD,y=50+(pick(i+777)*183+t*(i%2?.7:-.7)+240)%183;r(x,y,1,1,zone==='bar'?'#f7b4c16c':'#f7dfb44f')}
 // Scene-specific moving supporting cast and protagonist.
 const nx=zone==='palace'?539:zone==='morning'&&scene.stood?415:405;let npc=scene.npc;
 if(scene.kiss&&spriteIdle.couple){character(nx-16,GROUND,'couple',1,false,t,'normal',1.72)}else if(zone==='theatre'){for(let x=285;x<510;x+=50){chair(x,259);chair(x,223)}character(412,239,'theatreArthur',-1,false,t,'sit',1.45);character(475,239,'theatreAunt',-1,false,t,'sit',1.48);character(409,GROUND,'vanya',-1,false,t,'sit',1.7)}
 else if(npc==='none'){/* only Yana at home/on the bus */}
 else if(npc==='group'){if(zone==='games'){character(405,269,'vanya',-1,false,t,'sit',1.58);character(scene.runAway!=null?476+(t-scene.runAway)*170:476,268,'opponent',scene.runAway!=null?1:-1,scene.runAway!=null,t,scene.runAway!=null?'normal':'sit',1.55);character(530,264,'crowd6',-1,false,t,'sit',1.4);character(277,263,'crowd7',1,false,t,'sit',1.38);character(573,257,'crowd10',-1,false,t,'sit',1.35)}else if(zone==='conspiracy'){character(265,258,'teamAivar',1,false,t,'sit',1.52);character(329,255,'teamPony',1,false,t,'sit',1.62);character(425,260,'captain',-1,false,t,'sit',1.72);character(497,258,'teamGlasses',-1,false,t,'sit',1.56);character(560,260,'crowd7',-1,false,t,'sit',1.40)}else{character(293,254,'captain',1,false,t,'sit',1.55);character(453,254,'teamPony',-1,false,t,'sit',1.55);character(505,259,'teamAivar',-1,false,t,'sit',1.55);character(553,257,'crowd10',-1,false,t,'sit',1.45);character(404,269,'vanya',-1,false,t,'sit',1.6)}}
 else if(zone==='canal'&&dialogue){character(423,264,'vanya',-1,false,t,'sit',1.8)}
 else if(npc==='aivar'){character(nx+(dialogue?Math.sin(t*3)*8:0),GROUND,'aivar',-1,false,t,'normal',1.55);if(dialogue){r(nx+15,176,22,14,'#f4ddba');txt('...',nx+26,185,8,'#58465a','center')}}
 else if(npc==='sleep'){ctx.save();ctx.translate(466,215);ctx.rotate(Math.PI/2);character(0,0,'vanya',1,false,t,'normal',1.45);ctx.restore();txt('z z',555,172+Math.sin(t)*3,11,'#f7ddb5')}
 else if(npc==='climber'){if(scene.fall||dialogue&&Math.floor(t*1.2)%3===2)character(nx,GROUND,'vanya',1,false,t,'fallen',1.55);else character(nx,dialogue?220+Math.sin(t*2)*24:GROUND,'vanya',-1,true,t,'normal',1.55)}
 else if(npc==='skater'){let xx=nx+(dialogue?Math.sin(t*1.5)*17:0);character(xx,GROUND,'vanya',-1,true,t,dialogue&&Math.floor(t*1.6)%3===2?'fallen':'skate',1.65)}
 else if(npc==='photographer'){character(nx,GROUND,'vanya',-1,false,t,'camera',1.65);if(dialogue&&t%3.4<.18){r(0,0,WORLD,360,'#fff4dc75');star(nx-14,220,'#fff0b7');r(nx-27,216,26,8,'#fff8df')}}
 else character(scene.kiss?nx-6:nx,npc==='keeper'&&dialogue?GROUND-Math.abs(Math.sin(t*2.4))*25:GROUND,npc==='keeper'?'keeper':'vanya',-1,zone==='bar'||npc==='keeper',t,'normal',1.7);
 if(title){character(nx-34,GROUND,'yana',1,false,t,'normal',1.7);pixelHeart(nx-17,185+Math.sin(t*2)*4,1.1)}
 else{
  if(scene.boardAt==null&&!(scene.kiss&&spriteIdle.couple)){const seated=zone==='chat'&&scene.sitting;const theatreSeat=zone==='theatre'&&dialogue,canalSeat=zone==='canal'&&dialogue;character(seated?330:canalSeat?344:scene.kiss?nx-26:player.x,canalSeat?264:GROUND,'yana',player.face,player.moving,t,zone==='rink'?'skate':seated||theatreSeat||canalSeat?'sit':'normal',1.7)}
  if(dialogue&&['bar','canal','finale','movie','room'].includes(zone)){pixelHeart(scene.kiss?nx-16:(player.x+nx)/2,174+Math.sin(t*3)*4,scene.kiss?1.65:1.05,'#ed9c9d');if(scene.kiss)for(let j=0;j<5;j++)star(nx-18+Math.sin(t+j*1.2)*31,170+Math.cos(t+j*1.2)*19,'#f8d5a2')}
  if(!dialogue && !player.done&&!scene.cinematic){let px=nx-40;let yy=174+Math.sin(t*3)*4;glow(px,yy,25,'#ffdf9938');r(px-2,yy-5,4,5,'#f5d09b');r(px-6,yy,12,5,'#e9b771');r(px-3,yy+5,6,3,'#f0d5a1')}
  if(player.done&&!scene.cinematic){let xx=795,y=237;r(xx-9,y-18,18,17,'#24243aab');txt('▶',xx,y-6,15,'#f0c999','center')}
 }
 if(!title&&(zone==='games'||zone==='conspiracy'))drawTableBanter(scene,zone,camera,t);
 ctx.restore();
 if(['canal','rats','palace','rink','finale'].includes(zone))snow(t,camera,zone==='finale'?100:zone==='rink'?63:35);
 if(zone==='finale'&&scene.cinematic){let p=Math.min(1,Math.max(0,(t-scene.finaleAt)/3));for(let j=0;j<36;j++){let a=pick(j+73)*640,b=45+pick(j+99)*233;if(p>j/39){let br=.55+.35*Math.sin(t*1.5+j);ctx.save();ctx.globalAlpha=br*p;glow(a,b,15+j%7,'#faddaa66');star(a,b,['#ffe9ac','#ecd1ea','#b9e3da','#f6c6a2'][j%4]);ctx.restore()}}}
}
function drawPortrait(canvas,speaker){let save=ctx;ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;r(0,0,48,48,'#40334b');for(let i=0;i<18;i++)r(pick(i)*48,pick(i+44)*48,2,1,'#66516b');if(speaker==='Яна'||speaker.endsWith('· Яна'))character(24,75,'yana',1,false,0,'normal',1.4);else if(speaker==='Ваня'||speaker.endsWith('· Ваня'))character(24,75,'vanya',-1,false,0,'normal',1.4);else if(speaker==='Айвар')character(24,75,'aivar',1,false,0,'normal',1.4);else if(speaker==='Команда'||speaker==='Капитан'||speaker==='Соперник'||speaker==='Ведущий')character(24,75,'member',1,false,0,'normal',1.4);else if(speaker==='Тётя')character(24,75,'aunt',1,false,0,'normal',1.4);else icon(speaker==='Чат'?'phone':'heart',24,23,1.6);ctx=save}
function iconCanvas(name){let c=document.createElement('canvas');c.width=32;c.height=32;let save=ctx;ctx=c.getContext('2d');r(0,0,32,32,'#352b43');icon(name,16,16,1);ctx=save;return c}
// Полноразмерные, выразительные оригинальные спрайты, нарисованные по референсам.
function character(x,y,type='yana',face=1,walk=false,t=0,pose='normal',scale=1.7){
 const isY=type==='yana',isV=type==='vanya'||type==='keeper',isA=type==='aivar',isFire=type==='performer';
 const pal=isY?['#5b382e','#a64e31','#ce7947','#e5a963','#f2cb85','#304837','#536b47','#8b9d62','#33343e']:isV?['#2b2531','#4d332c','#75513c','#a67a51','#c29a6f','#9e393c','#d7bda0','#e3cdb1','#3c5d43']:isA?['#713a29','#ad512a','#ce7541','#ef9d59','#fcbd78','#354763','#577491','#7b96ac','#333b48']:type==='mustache'?['#392b2a','#4c3439','#6c4135','#ad7655','#dca777','#85383b','#bf5551','#e2816b','#353444']:['#312638','#553b42','#796058','#9b7b68','#b89577','#4e4c57','#777278','#a2948a','#3f4354'];
 if(isFire)pal.splice(5,4,'#9b6350','#c58e70','#e8b18a','#272933');
 const [outline,hair,hmid,hl,hl2,cloth,clothMid,clothHi,pants]=pal,skin='#ecc0a2',skinLight='#f8d6b6',skinDark='#bf8675',dark='#302738';
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(face*scale,scale);
 r(-11,0,22,2,'#13152466');
 if(pose==='fallen'){ctx.translate(0,-1);ctx.rotate(-Math.PI/2);ctx.translate(-6,7)}
 let a=walk?Math.sin(t*12):0,step=Math.round(a*3),bob=walk?Math.round(Math.abs(a)*2):0;
 if(pose==='sit'){step=1;bob=0;ctx.scale(1,.85)}
 ctx.translate(0,-bob);
 // trousers: shaded pockets, seams and soles
 for(let [ox,dx] of [[-7,step],[1,-step]]){let yy=-15;r(ox+dx,yy,7,12,dark);r(ox+dx+1,yy,5,10,pants);r(ox+dx+1,yy+1,2,8,isV?'#627c52':'#626174');r(ox+dx-1,-5,9,5,'#25232f');r(ox+dx,-4,7,2,'#565363');r(ox+dx-1,-1,9,1,'#9b948f')}
 // body and cuffs
 r(-10,-32,20,18,dark);r(-8,-32,16,3,cloth);r(-9,-29,18,13,clothMid);r(-8,-29,12,13,clothMid);r(-8,-28,3,11,clothHi);r(5,-28,3,11,cloth);r(-9,-16,18,3,cloth);r(-8,-15,16,1,clothHi);
 let arm=Math.round(a*2);
 r(-12,-30+arm,5,14,dark);r(-11,-29+arm,4,11,cloth);r(-10,-28+arm,2,8,clothHi);r(-11,-18+arm,4,3,skin);r(-10,-18+arm,2,2,skinLight);
 r(8,-30-arm,5,14,dark);r(9,-29-arm,3,11,cloth);r(9,-18-arm,4,3,skin);r(10,-18-arm,2,2,skinLight);
 // Yana's knitted olive sweater and Vanya's two-colour sweatshirt
 if(isY){for(let i=-5;i<6;i+=3){r(i,-27,1,9,'#a3ae7d');r(i+1,-25,1,7,'#3e543b')}r(-5,-31,10,2,'#a0ab78')}
 if(isV){r(-8,-29,16,4,'#bf5b50');r(-6,-25,12,9,'#dec4a5');r(-6,-23,11,1,'#26242c');r(-5,-21,3,1,'#26242c');r(0,-21,4,1,'#26242c');if(type==='keeper'){r(-12,-18+arm,5,4,'#f6deb4');r(8,-18-arm,5,4,'#f6deb4')}}
 // neck and face
 r(-3,-35,6,5,skinDark);r(-2,-35,4,4,skin);
 r(-10,-47,20,15,outline);r(-9,-49,17,3,hair);r(-8,-48,16,16,skin);r(-6,-46,13,12,skinLight);r(7,-42,3,5,skin);r(-7,-35,13,3,skinDark);r(-5,-34,10,2,skin);
 if(isY){ // copper bob and two pale face-framing sections
  r(-11,-47,5,19,outline);r(-10,-47,4,17,hair);r(-9,-46,2,15,hmid);r(-7,-49,14,4,hmid);r(-7,-50,11,2,hl);r(-6,-48,4,3,hl2);r(-5,-45,3,10,hl2);r(-6,-40,3,11,hl);r(-8,-33,3,7,hair);r(-9,-28,5,2,hmid);r(5,-48,4,4,hmid);r(7,-45,3,9,hl);r(8,-38,2,7,hair);r(7,-33,3,4,hmid);r(-10,-42,1,8,hl)
 }else if(isA){for(let i=0;i<8;i++){let xx=-10+i*2,yy=-50-Math.floor(pick(i+17)*4);r(xx,yy,5,6,hair);r(xx+1,yy,3,4,hmid);r(xx+1,yy,1,2,hl2)}r(-10,-45,5,9,hair);r(6,-45,3,7,hmid)}
 else if(type==='arthur'){r(-8,-49,17,5,skin);r(-9,-45,3,7,hair)}
 else {r(-10,-49,17,4,outline);r(-9,-50,7,3,hmid);r(-6,-52,7,4,hmid);r(-1,-50,8,4,hair);r(-5,-50,5,2,hl);r(-8,-47,7,4,hmid);r(-9,-46,5,7,hair);r(-6,-44,3,4,hmid);r(-9,-38,3,5,hair);r(4,-46,5,5,hair);r(6,-42,2,3,hmid);r(0,-48,4,2,hl)}
 // eyes, lashes, eyebrows, cheek, smile
 let blink=Math.floor(t*2.3)%12===11;
 r(-2,-43,4,1,hair);r(4,-43,3,1,hair);if(blink){r(-2,-40,4,1,outline);r(4,-40,3,1,outline)}else{r(-2,-41,4,2,'#fcdfc5');r(4,-41,3,2,'#fcdfc5');r(0,-41,2,2,isY?'#425446':'#3e4d66');r(5,-41,2,2,isY?'#425446':'#3e4d66');r(0,-41,1,1,'#eee9d1');r(5,-41,1,1,'#eee9d1');r(-2,-42,4,1,outline);r(4,-42,3,1,outline)}
 r(2,-39,2,1,skinDark);r(1,-37,4,1,isY?'#a05f65':'#9b605e');r(4,-36,2,1,skinDark);r(-3,-38,2,1,'#d39288');
 if(type==='mustache'){r(-1,-38,7,2,'#49313b');r(2,-36,2,1,skinDark)}
 if(type==='member'){r(-3,-42,11,1,dark);r(-3,-41,1,4,dark);r(7,-41,1,4,dark);r(-2,-38,9,1,dark);r(2,-41,1,3,dark)}
 if(type==='beard'){r(-5,-38,13,7,hair);r(-4,-36,10,4,hmid);r(1,-34,3,2,hl)}
 if(pose==='camera'){rect(8,-41,13,9,'#546173','#231f2b',1);r(17,-39,4,4,'#a0b1ba');r(11,-39,4,4,'#273646')}
 if(pose==='skate'){r(-9+step,0,10,1,'#e4eff5');r(-step,0,10,1,'#e4eff5')}
 ctx.restore();
}
function drawBus(x,y,t){r(x-16,y-80,187,65,'#364456');r(x-12,y-76,177,57,'#a9b68a');r(x-10,y-75,173,5,'#d2d8ae');r(x-10,y-22,173,6,'#537c70');for(let i=0;i<5;i++){rect(x+i*31,y-67,27,32,'#41647d','#344355',2);r(x+3+i*31,y-64,5,20,'#7792a1');r(x+6+i*31,y-53,16,10,'#b5baac55')}rect(x+140,y-67,23,44,'#426479','#344355',2);r(x+150,y-66,2,40,'#99a8a7');for(let a of [16,132]){r(x+a-11,y-24,22,24,'#282b38');r(x+a-7,y-20,14,15,'#565563');r(x+a-3,y-16,6,7,'#ad9f91')}r(x+164,y-27,5,8,'#f7e1b0');glow(x+168,y-22,39,'#f7ddad30');txt('ОБВОДНЫЙ',x+106,y-73,7,'#283044','center')}
function rug(x,y,w,h){r(x,y,w,h,'#6e596c');r(x+3,y+3,w-6,h-6,'#947c80');for(let i=0;i<w-16;i+=16){r(x+8+i,y+8,8,h-16,'#aa9091');r(x+10+i,y+18,4,h-36,'#bda3a0')}for(let i=0;i<w;i+=7){r(x+i,y-2,3,3,'#c8b4a6');r(x+i,y+h,3,3,'#c8b4a6')}}
function mosaic(x,y,w,h){r(x,y,w,h,'#b5a18c');for(let j=0;j<h;j+=14)for(let i=0;i<w;i+=14){let xx=x+i,yy=y+j;rect(xx,yy,14,14,(i/14+j/14)%2?'#d9c5a6':'#c6a88e','#786c72',1);poly([[xx+7,yy+2],[xx+12,yy+7],[xx+7,yy+12],[xx+2,yy+7]],j%28?'#78958d':'#a9766b');r(xx+6,yy+6,2,2,'#fbe1a4')}}
function klimt(x,y,w,h){rect(x,y,w,h,'#aa814b','#332638',3);r(x+5,y+5,w-10,h-10,'#d0ad61');for(let i=0;i<110;i++){let xx=x+6+pick(i+3)*(w-13),yy=y+6+pick(i+82)*(h-13);r(xx,yy,2+pick(i+5)*4,2+pick(i+8)*4,['#886c43','#f5d482','#aa774e','#564a52','#ebe0a6'][i%5])}r(x+w*.24,y+17,w*.28,18,'#b27d64');r(x+w*.54,y+26,w*.24,16,'#f1c29b');r(x+w*.24,y+16,w*.28,7,'#634537');r(x+w*.52,y+25,w*.29,5,'#7c563c');poly([[x+w*.22,y+37],[x+w*.7,y+39],[x+w*.83,y+h-8],[x+w*.16,y+h-8]],'#d8b363');for(let i=0;i<50;i++)r(x+w*.2+pick(i)*w*.58,y+40+pick(i+21)*(h-49),3,3,['#907348','#efcb6f','#554c58','#a38052'][i%4])}
const _baseIcon=icon;
icon=function(name,x,y,s=1){const extras=['stickers','fairy','tie','wolf','glasses','cheese','bounty','blanket','sparrow','coffin'];if(!extras.includes(name))return _baseIcon(name,x,y,s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 switch(name){case'stickers':rect(-11,-10,22,20,'#e5c9a7','#45313c');r(-7,-6,14,6,'#ab5757');txt('КПСС',0,6,6,'#34313e','center');break;
 case'fairy':r(-2,-7,4,16,'#b7e4a2');poly([[-2,0],[-12,-7],[-10,4],[-2,6]],'#8edbc9');poly([[2,0],[12,-7],[10,4],[2,6]],'#8edbc9');star(0,-10,'#e9f6ac');break;
 case'tie':r(-3,-11,6,4,'#6b526c');poly([[-2,-6],[2,-6],[5,8],[0,12],[-5,8]],'#a36a83');r(-1,0,2,6,'#d7a2a2');break;
 case'wolf':poly([[-12,-11],[-5,-5],[5,-5],[12,-11],[11,5],[0,12],[-11,5]],'#a4a7b0');r(-8,-2,4,3,'#322b3d');r(4,-2,4,3,'#322b3d');r(-2,6,4,3,'#30293a');break;
 case'glasses':rect(-13,-5,11,9,'#9da7b3','#2f2637',2);rect(2,-5,11,9,'#9da7b3','#2f2637',2);r(-2,-3,4,2,'#2f2637');break;
 case'cheese':poly([[-10,-2],[-7,-8],[7,-8],[10,-2],[8,6],[-8,6]],'#c88b52');r(-7,-4,14,7,'#e6b47b');for(let i=0;i<6;i++)r(-6+pick(i)*12,-3+pick(i+4)*6,2,1,'#9c633e');break;
 case'bounty':rect(-13,-7,26,14,'#6c879d','#403044');r(-10,-4,20,6,'#e3dac2');txt('BOUNTY',0,2,5,'#445d78','center');break;
 case'blanket':rect(-12,-9,24,18,'#bc93a5','#48364c');for(let i=-9;i<12;i+=4)r(i,-7,1,14,'#e4bdc2');break;
 case'coffin':poly([[-5,-12],[5,-12],[10,-5],[6,12],[-6,12],[-10,-5]],'#473342');poly([[-4,-10],[4,-10],[8,-4],[4,10],[-4,10],[-8,-4]],'#b38e71');r(-1,-6,2,12,'#edce98');r(-4,-2,8,2,'#edce98');break;case'sparrow':r(-10,-1,17,9,'#a08065');r(2,-8,9,9,'#bda181');r(10,-4,4,2,'#e5ac71');r(6,-5,2,2,'#34293a');r(-11,0,5,3,'#6d5a58');r(-4,8,2,4,'#c7a56d');break}
 ctx.restore();
}
// Museum gallery: varied, detailed paintings with ornate pixel-gold frames.
function painting(x,y,w,h,kind){let k=Math.floor(x/65)%4;
  rect(x,y,w,h,'#9e794b','#4c3b42',2);r(x+3,y+3,w-6,h-6,'#e0b87a');for(let i=4;i<w-4;i+=5){r(x+i,y+2,2,2,'#f5d8a0');r(x+i,y+h-4,2,2,'#8b614b')}for(let j=5;j<h-5;j+=5){r(x+3,y+j,2,2,'#f2d2a0');r(x+w-5,y+j,2,2,'#8a634b')}let a=x+7,b=y+7,iw=w-14,ih=h-14;r(a,b,iw,ih,['#997766','#708b91','#5c536a','#b7a391'][k]);
  if(k===0){r(a,b,iw,ih,'#65565e');r(a+iw*.35,b+7,iw*.29,ih*.3,'#e3bc98');r(a+iw*.30,b+6,iw*.39,7,'#714d43');r(a+iw*.32,b+14,5,ih*.3,'#684741');poly([[a+iw*.18,b+ih-1],[a+iw*.33,b+ih*.49],[a+iw*.65,b+ih*.49],[a+iw*.86,b+ih-1]],'#b49a81');r(a+iw*.43,b+ih*.19,2,1,'#49343c');r(a+iw*.58,b+ih*.19,2,1,'#49343c');r(a+iw*.46,b+ih*.30,5,1,'#ac716c');}
  if(k===1){r(a,b,iw,ih*.64,'#8d9f9e');poly([[a,b+ih*.66],[a+iw*.25,b+ih*.22],[a+iw*.5,b+ih*.70],[a+iw*.75,b+ih*.3],[a+iw,b+ih*.55],[a+iw,b+ih]],'#657e78');poly([[a,b+ih*.75],[a+iw*.35,b+ih*.59],[a+iw*.56,b+ih*.74],[a+iw,b+ih*.45],[a+iw,b+ih],[a,b+ih]],'#435f5c');r(a+iw*.69,b+8,8,8,'#f3d5a0')}
  if(k===2){r(a,b,iw,ih,'#64566b');r(a+iw*.18,b+ih*.7,iw*.69,8,'#a58377');for(let i=0;i<5;i++){let xx=a+iw*.22+i*iw*.13;circ(xx,b+ih*.43+Math.sin(i)*9,5,['#c28184','#b7a86a','#d9ab8d'][i%3]);line(xx,b+ih*.47+Math.sin(i)*9,a+iw*.5,b+ih*.77,'#7e9477',1)}poly([[a+iw*.32,b+ih*.65],[a+iw*.68,b+ih*.65],[a+iw*.60,b+ih*.95],[a+iw*.4,b+ih*.95]],'#aa8b72')}
  if(k===3){r(a,b,iw,ih,'#8d7772');for(let i=0;i<6;i++){let xx=a+i*iw/6,hh=ih*(.25+pick(i+4)*.3);r(xx,b+ih-hh,iw/6-1,hh,'#a7a39b');for(let j=0;j<3;j++)r(xx+2,b+ih-hh+4+j*8,2,4,'#534c59')}r(a,b+ih*.82,iw,ih*.18,'#738b8d');}
  for(let i=0;i<22;i++){let xx=a+pick(i+Math.floor(x))*iw,yy=b+pick(i+61)*ih;r(xx,yy,1,1,'#fce5c43b')}r(x+w/2-8,y+h+4,16,3,'#ebd0aa')
}

// Sprite atlases are original transparent character art. Extract each cell's
// opaque silhouette once, keep its real proportions, align every sprite by its feet.
const drawnCharacter=character,drawnPortrait=drawPortrait;
const spriteIdle=Object.create(null),spriteWalk=Object.create(null),spriteSit=Object.create(null),spriteSpecial=Object.create(null);
const actorHeight={couple:53,opponent:51,yana:49,vanya:53,aivar:44,beard:57,member:51,member2:51,aunt:47,arthur:43,performer:55,mustache:49,keeper:53,teamAivar:47,teamPony:54,captain:54,teamGlasses:51,streetMustache:49,streetMustacheJump:49,streetMustacheRun:46,theatreArthur:48,theatreAunt:51,courier:51,leather:53,fireMan:58,football0:51,football1:51,football2:51,football3:51};
// Precomputed alpha bounds: works with file:// and avoids scanning atlas pixels on mobile.
const ATLAS_RECTS={"characters.png":{"width":1774,"height":887,"frames":[[163,49,128,390],[586,25,148,414],[1036,63,144,376],[1462,4,171,435],[153,460,138,423],[589,460,149,423],[1039,485,140,398],[1468,512,160,371]]},"character-motion.png":{"width":1774,"height":887,"frames":[[141,31,191,389],[589,31,123,389],[990,31,188,389],[1461,83,185,337],[125,466,213,402],[583,466,124,402],[977,466,213,402],[1464,525,184,343]]},"character-extra.png":{"width":1271,"height":1237,"frames":[[112,13,437,574],[773,40,356,525],[150,682,369,531],[757,632,438,589]]},"crowd.png":{"width":1448,"height":1086,"frames":[[131,19,114,336],[472,15,143,341],[842,25,121,330],[1207,16,111,339],[131,392,108,325],[478,373,132,344],[836,380,135,336],[1204,373,126,344],[121,743,131,336],[466,728,153,351],[848,751,115,328],[1186,772,161,307]]},"snow-cleaner.png":{"width":2172,"height":724,"frames":[[131,40,268,658],[508,121,512,575],[1131,49,460,649],[1701,124,414,574]]},"vanya-new.png":{"width":1774,"height":887,"frames":[[155,27,141,400],[558,27,206,399],[995,29,207,396],[1463,87,192,337],[88,500,275,373],[502,463,313,412],[1027,465,141,408],[1431,471,197,402]]},"vanya-lean.png":{"width":1774,"height":887,"frames":[[155,22,144,407],[559,23,206,406],[994,23,212,405],[1463,83,194,342],[87,496,279,379],[500,462,314,414],[1025,466,145,409],[1430,461,200,414]]},"team-scene.png":{"width":2172,"height":724,"frames":[[181,14,232,706],[711,19,207,701],[1198,19,269,702],[1769,15,230,701]]},"scene-extra.png":{"width":1774,"height":887,"frames":[[135,15,169,418],[484,16,366,416],[940,37,322,393],[1422,30,271,399],[106,510,226,369],[528,462,261,416],[966,463,325,416],[1466,457,160,422]]},"soccer-team.png":{"width":2172,"height":724,"frames":[[10,21,489,681],[550,22,491,671],[1087,34,502,666],[1634,26,509,667]]}};
function loadSpriteAtlas(src,cols,rows,assign,edges=null){
 const img=new Image();
 img.onload=()=>{
  const pre=ATLAS_RECTS[src];if(pre&&pre.width===img.naturalWidth&&pre.height===img.naturalHeight){assign(pre.frames.map(f=>f?{img,x:f[0],y:f[1],w:f[2],h:f[3]}:null));window.dispatchEvent(new Event('spriteatlasready'));return}
  try{
   const buffer=document.createElement('canvas');buffer.width=img.naturalWidth;buffer.height=img.naturalHeight;
   const bc=buffer.getContext('2d',{willReadFrequently:true});bc.drawImage(img,0,0);
   const {width:iw,height:ih}=buffer, rgba=bc.getImageData(0,0,iw,ih).data, result=[];
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const x0=edges?Math.round(iw*edges[col]):Math.floor(iw*col/cols),x1=edges?Math.round(iw*edges[col+1]):Math.floor(iw*(col+1)/cols),y0=Math.floor(ih*row/rows),y1=Math.floor(ih*(row+1)/rows);
    let minx=x1,miny=y1,maxx=x0,maxy=y0;
    const xc=new Uint32Array(x1-x0),yc=new Uint32Array(y1-y0);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(rgba[(y*iw+x)*4+3]>170){xc[x-x0]++;yc[y-y0]++}
    for(let x=x0;x<x1;x++)if(xc[x-x0]>=4){minx=Math.min(minx,x);maxx=Math.max(maxx,x)}
    for(let y=y0;y<y1;y++)if(yc[y-y0]>=4){miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
    if(maxx-minx<15||maxy-miny<30){result.push(null);continue}
    // Keep a tiny transparent margin so hair outlines and shoes survive cropping.
    minx=Math.max(x0,minx-1);miny=Math.max(y0,miny-1);maxx=Math.min(x1-1,maxx+1);maxy=Math.min(y1-1,maxy+1);
    result.push({img,x:minx,y:miny,w:maxx-minx+1,h:maxy-miny+1})
   }
   assign(result);window.dispatchEvent(new Event('spriteatlasready'))
  }catch(e){console.warn('Sprite atlas:',src,e)}
 };
 img.src=src
}
loadSpriteAtlas('characters.png',4,2,frames=>{
 ['yana','vanya','aivar','beard','member','member2','aunt','arthur'].forEach((type,i)=>{if(frames[i]&&!((type==='arthur'||type==='vanya')&&spriteIdle[type]))spriteIdle[type]=frames[i]})
});
loadSpriteAtlas('character-motion.png',4,2,frames=>{
 for(let i=0;i<2;i++){let type=i?'vanya':'yana';let a=frames.slice(i*4,i*4+3);if(a.every(Boolean)&&!spriteWalk[type])spriteWalk[type]=[a[0],a[1],a[2],a[1]];if(frames[i*4+3]&&!spriteSit[type])spriteSit[type]=frames[i*4+3]}
});
loadSpriteAtlas('character-extra.png',2,2,frames=>{
 ['performer','mustache','keeper'].forEach((type,i)=>{if(frames[i]&&!(type==='keeper'&&spriteIdle.keeper))spriteIdle[type]=frames[i]});if(frames[3]&&!spriteSpecial.vanyaDance)spriteSpecial.vanyaDance=frames[3]
});

loadSpriteAtlas('crowd.png',4,3,frames=>{
 for(let i=0;i<11;i++)if(frames[i])spriteIdle['crowd'+i]=frames[i];
 if(frames[11])spriteIdle.arthur=frames[11]
});
// Preserve the original opponent; replace Vanya's poses only.
loadSpriteAtlas('snow-cleaner.png',4,1,f=>{if(f.every(Boolean))spriteSpecial.snowCleaner=f},[0,.212,.496,.759,1]);
loadSpriteAtlas('vanya-new.png',4,2,f=>{if(f[6])spriteIdle.opponent=f[6]});
loadSpriteAtlas('vanya-lean.png',4,2,f=>{
 if(f[0])spriteIdle.vanya=f[0];
 if(f[0]&&f[1]&&f[2])spriteWalk.vanya=[f[1],f[0],f[2],f[0]];
 if(f[3])spriteSit.vanya=f[3];
 if(f[4])spriteIdle.keeper=f[4];
 if(f[5])spriteSpecial.vanyaDance=f[5];
 if(f[7])spriteIdle.couple=f[7]
});
loadSpriteAtlas('team-scene.png',4,1,f=>{['teamAivar','teamPony','captain','teamGlasses'].forEach((k,i)=>{if(f[i])spriteIdle[k]=f[i]})});
loadSpriteAtlas('scene-extra.png',4,2,f=>{['streetMustache','streetMustacheJump','streetMustacheRun','theatreAunt','theatreArthur','courier','leather','fireMan'].forEach((k,i)=>{if(f[i])spriteIdle[k]=f[i]});if(f[3])spriteSit.theatreAunt=f[3];if(f[4])spriteSit.theatreArthur=f[4]});
loadSpriteAtlas('soccer-team.png',4,1,f=>{for(let i=0;i<4;i++)if(f[i])spriteIdle['football'+i]=f[i]});
function spritePart(frame,sx,sy,sw,sh,dx,dy,dw,dh){
 if(sw<=0||sh<=0||dw<=0||dh<=0)return;
 ctx.drawImage(frame.img,frame.x+sx,frame.y+sy,sw,sh,Math.round(dx),Math.round(dy),Math.max(1,Math.round(dw)),Math.max(1,Math.round(dh)))
}
function renderArtSprite(frame,w,h){
 spritePart(frame,0,0,frame.w,frame.h,-w/2,-h,w,h)
}
// Walkable actors use the actual four-frame animation. For an NPC without a
// dedicated cycle, articulate the two lower-leg sprite regions around the waist.
// Both animation paths keep the sprite's ground contact at y=0.
function renderNpcWalk(frame,w,h,t){
 // Keep the original full leg silhouette; a subtle whole-body step replaces cut-and-rotated legs.
 let lift=Math.round(Math.abs(Math.sin(t*8))*1.5);
 ctx.save();ctx.translate(0,-lift);renderArtSprite(frame,w,h);ctx.restore()
}
function renderSitFallback(frame,w,h){
 // Preserve straight, aligned shins and intact shoes. Compress the lower part vertically,
 // without separating legs or twisting the source pixels.
 const cut=Math.round(frame.h*.62),body=h*.73,hip=-h+body;
 spritePart(frame,0,0,frame.w,cut,-w/2,-h,w,body);
 spritePart(frame,0,cut,frame.w,frame.h-cut,-w/2,hip,w,-hip)
}
character=function(x,y,type='yana',face=1,walk=false,t=0,pose='normal',scale=1.7){
 const alias={teamAivar:'aivar',teamPony:'member2',captain:'member',teamGlasses:'member',streetMustache:'mustache',streetMustacheJump:'mustache',streetMustacheRun:'mustache',theatreAunt:'aunt',theatreArthur:'arthur',fireMan:'performer',courier:'crowd1',leather:'crowd2',football0:'keeper',football1:'crowd3',football2:'crowd4',football3:'crowd5'}[type];const idle=spriteIdle[type]||(type==='keeper'?spriteIdle.vanya:alias?spriteIdle[alias]:null);
 if(!idle){drawnCharacter(x,y,alias||type,face,walk,t,pose,scale);return}
 const animType=type==='keeper'?'vanya':type;
 let frame=idle,heldWalk=!!spriteWalk[animType]&&type!=='keeper',sitArt=pose==='sit'&&!!spriteSit[animType];
 if(sitArt)frame=spriteSit[animType];else if(walk&&heldWalk)frame=spriteWalk[animType][Math.floor(Math.abs(t)*8)%4];
 if(pose==='dance'&&type==='vanya'&&spriteSpecial.vanyaDance&&Math.floor(t*6)%2===1)frame=spriteSpecial.vanyaDance;
 let nominal=actorHeight[type]||51;
 if(pose==='sit')nominal*=.84;
 const hh=nominal*scale,ww=hh*frame.w/frame.h;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 ctx.imageSmoothingEnabled=false;
 // Contact shadow is compact, restricted to the walking plane.
 if(pose!=='fallen'&&pose!=='climb'){ctx.fillStyle='#1b15254d';ctx.fillRect(Math.round(-ww*.44),-1,Math.round(ww*.88),3);ctx.fillStyle='#1b152523';ctx.fillRect(Math.round(-ww*.54),1,Math.round(ww*1.08),2)}
 ctx.scale(face<0?-1:1,1);
 if(pose==='fallen'){ctx.translate(hh*.5,-ww*.55);ctx.rotate(-Math.PI/2)}
 if(pose==='dance'){ctx.translate(0,-Math.round(Math.abs(Math.sin(t*10))*4));ctx.rotate(Math.sin(t*7)*.06)}
 if(pose==='climb')ctx.rotate(Math.sin(t*5)*.06);
 if(pose==='sit'&&!sitArt)renderSitFallback(frame,ww,hh);
 else if(walk&&!heldWalk&&type!=='mustache'&&type!=='keeper'&&type!=='performer')renderNpcWalk(frame,ww,hh,t);
 else renderArtSprite(frame,ww,hh);
 if(type==='keeper'&&frame===spriteIdle.vanya){rect(-ww*.52,-hh*.44,6,7,'#efe1c3','#7c6c64',1);rect(ww*.39,-hh*.44,6,7,'#efe1c3','#7c6c64',1)}
 if(pose==='skate'){r(-ww*.34,0,ww*.36,1,'#dfedf3');r(ww*.04,0,ww*.4,1,'#dfedf3')}
 if(pose==='camera'){let cx=ww*.33,cy=-hh*.67;rect(cx-6,cy,13,9,'#4c5263','#222230',1);rect(cx+1,cy+2,6,5,'#7c98a5','#272c3c',1);r(cx-4,cy+1,4,1,'#d7c4a5')}
 ctx.restore()
};
drawPortrait=function(canvas,speaker){
 let type=speaker==='Яна'||speaker.endsWith('· Яна')?'yana':speaker==='Ваня'||speaker.endsWith('· Ваня')?'vanya':speaker==='Айвар'?'teamAivar':speaker==='Тётя'?'theatreAunt':speaker==='Артурчик'?'theatreArthur':speaker==='Соперник'?'opponent':speaker==='Капитан'?'captain':['Команда','Ведущий'].includes(speaker)?'member':null;
 const f=type&&spriteIdle[type];if(!f){drawnPortrait(canvas,speaker);return}
 let save=ctx;ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 r(0,0,48,48,'#40334b');r(2,2,44,44,'#57434d');for(let i=0;i<18;i++)r(pick(i)*48,pick(i+44)*48,2,1,'#66515b');
 if(type==='theatreAunt'){
  // The seated sprite is much wider than its face. Crop and center only the dialogue portrait.
  const sh=Math.round(f.h*.42),sw=Math.min(f.w,Math.round(f.h*.44)),sx=Math.max(0,Math.min(f.w-sw,Math.round(f.w*.36-sw/2))),ratio=Math.min(44/sw,44/sh),dw=Math.round(sw*ratio),dh=Math.round(sh*ratio);
  spritePart(f,sx,0,sw,sh,Math.round((48-dw)/2),Math.round((48-dh)/2),dw,dh);
 }else{
  const sh=Math.round(f.h*.36),sw=f.w,ratio=Math.min(44/sw,47/sh),dw=Math.round(sw*ratio),dh=Math.round(sh*ratio);
  spritePart(f,0,0,sw,sh,(48-dw)/2,48-dh,dw,dh);
 }ctx=save
};

function tinyPitbike(x,y){ctx.save();ctx.translate(x,y);for(let xx of [-24,25]){r(xx-11,-18,22,17,'#202431');r(xx-8,-21,16,23,'#292d36');r(xx-5,-16,10,10,'#8f939a');r(xx-2,-13,4,4,'#45464a')}line(-24,-10,-4,-31,'#8b98a1',3);line(-4,-31,25,-10,'#a3a2a1',3);line(-24,-10,7,-13,'#69767d',3);line(25,-10,16,-36,'#a3a4ab',3);r(-20,-34,32,6,'#272c34');r(-5,-42,26,10,'#e0be48');r(17,-39,11,3,'#d7d5b7');r(23,-43,4,8,'#383742');rect(-16,-26,24,15,'#a9a5a5','#4d5359',2);r(-34,-25,24,4,'#cbab45');r(16,-23,24,4,'#f1d25a');ctx.restore()}
function streetBubble(msg,x,y){ctx.font='bold 13px monospace';let rows=[],str='';for(let word of msg.split(' ')){if(str&&ctx.measureText(str+' '+word).width>190){rows.push(str);str=word}else str+=(str?' ':'')+word}if(str)rows.push(str);const w=Math.max(120,...rows.map(v=>ctx.measureText(v).width+18)),h=rows.length*15+12;r(x-w/2+3,y+3,w,h,'#171a2c88');rect(x-w/2,y,w,h,'#273246','#deccac',1);poly([[x-9,y+h-1],[x+7,y+h-1],[x-15,y+h+10]],'#273246');rows.forEach((v,i)=>txt(v,x,y+15+i*15,13,'#fff0cc','center'))}
function clockhouseComedy(t,camera){let phase=t%2.2,punch=phase>.98&&phase<1.25;let x=575;character(x+(punch?9:0),266,'leather',1,false,t,'normal',1.43);character(645+(punch?11:0),266-(punch?5:0),'courier',1,false,t,'normal',1.38);tinyPitbike(704,267);if(punch){star(619,214,'#fff2b0');r(610,216,17,3,'#fdc87a');r(620,209,3,16,'#fff4c0')}let lines=['Опять дорогу загородили!','Ты зачем поставил свою хрень сюда?!','Я тебе сейчас!'];if(t%3.3<2.86)streetBubble(lines[Math.floor(t/3.3)%3],Math.max(camera+112,Math.min(camera+528,594)),132)}
function drawSceneFootball(t){for(let i=0;i<6;i++){const left=i%2===0,cx=left?160:630,amp=left?100:95,angle=t*(.75+i*.077)+i*2.1,xx=cx+Math.sin(angle)*amp,yy=236+i%3*18-Math.abs(Math.sin(t*12+i))*3;character(xx,yy,'football'+(i%4),Math.cos(angle)>0?1:-1,false,t,'normal',.86+i%3*.08);if(i===2||i===3){let bx=xx+(Math.cos(angle)>0?24:-24);r(bx-3,yy-5,7,7,'#e8e3cd');r(bx-1,yy-3,3,3,'#3f4850')}}}

// Ambient remarks are attached to the actual seated participants, not the story dialogue.
const TABLE_BANTER={
 games:[
  [[179,201,'А мы пойдём в башню?'],[530,202,'Дудо!']],
  [[148,257,'Наступает ночь, просыпается мафия!'],[405,199,'Огненный пони!'],[573,199,'Ставлю жопу!']],
  [[277,203,'Меня закрысили!'],[530,202,'Метро впереди']]
 ],
 conspiracy:[
  [[265,198,'Ваня жесткий редфлаг!'],[497,193,'Я бы с ним гулять не пошел!']],
  [[329,182,'Да он бесит всех!'],[560,200,'Быдло подмосковное']],
  [[425,179,'Я его уже год терплю!']]
 ]
};
function drawTableBanter(scene,zone,camera,t){
 if(scene.banterAt==null)scene.banterAt=t;
 const elapsed=Math.max(0,t-scene.banterAt),waves=TABLE_BANTER[zone],period=3.2,phase=elapsed%period;
 if(phase>3.02)return;
 const wave=waves[Math.floor(elapsed/period)%waves.length];
 for(let [x,head,msg] of wave){
  if(x<camera+5||x>camera+635)continue;
  drawTableBubble(msg,x,head,camera,zone==='conspiracy'?'#3b3046':'#354350');
 }
}
function drawTableBubble(msg,x,head,camera,bg){
 ctx.font='bold 12px monospace';let lines=[],str='';
 for(const word of msg.split(' ')){const next=str?str+' '+word:word;if(str&&ctx.measureText(next).width>156){lines.push(str);str=word}else str=next}
 if(str)lines.push(str);
 const w=Math.max(78,...lines.map(l=>Math.ceil(ctx.measureText(l).width+18))),h=lines.length*15+11;
 let cx=Math.max(camera+w/2+6,Math.min(camera+640-w/2-6,x)),y=Math.max(76,head-h-12);
 const tail=Math.max(cx-w/2+8,Math.min(cx+w/2-8,x));
 r(cx-w/2+2,y+3,w,h,'#141626a0');rect(cx-w/2,y,w,h,bg,'#d9c0a0',1);
 poly([[tail-5,y+h-1],[tail+5,y+h-1],[x,y+h+11]],bg);
 lines.forEach((l,i)=>txt(l,cx,y+15+i*15,12,'#fff1d5','center'));
}
