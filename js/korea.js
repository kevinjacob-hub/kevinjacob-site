// ---- South Korea: a big drivable region, with Hangul signs and 15 landmark models ----
// Driving onto the country opens a lens like Seattle and Texas, but magnified KRK times, so it is far bigger than they are.
// Outline: Natural Earth 50m via world-atlas, simplified (sk = South Korea, nk = a dim strip of land north of the DMZ).
const KRC=[127.8,35.9],KRK=16,KRR=192;
// [key, model, lon, lat, offset x, offset z, Hangul, English, ring colour, label height]. Seoul's landmarks sit within a few km of each other, so they are spread out by hand.
const KRL=[
 ['gyeongbokgung','gate',126.977,37.5796,-8,-16,'경복궁','Gyeongbokgung',0xc0392b,14],
 ['sejong','sejong',126.977,37.5724,-8,2,'세종대왕','King Sejong',0xe0b13f,11],
 ['namsan','namsan',126.988,37.5512,16,6,'N서울타워','N Seoul Tower',0x2fb384,22],
 ['lotte','lotte',127.1026,37.5126,36,10,'롯데월드타워','Lotte World Tower',0x6a8cff,31],
 ['hwaseong','fort',127.0145,37.287,0,12,'수원 화성','Hwaseong Fortress',0xb9b2a0,10],
 ['nami','nami',127.525,37.791,18,-18,'남이섬','Nami Island',0x4da3d9,12],
 ['seorak','seorak',128.4655,38.1195,14,-6,'설악산','Seoraksan',0xd9772b,22],
 ['jeonju','hanok',127.153,35.815,0,0,'전주 한옥마을','Jeonju Hanok Village',0xa0522d,10],
 ['cheomseongdae','cheom',129.2194,35.8347,-6,-6,'첨성대','Cheomseongdae',0xd9c9a2,15],
 ['bulguksa','bulguk',129.332,35.7899,10,10,'불국사','Bulguksa',0xb03a2e,13],
 ['gamcheon','gamcheon',129.0106,35.0975,-12,2,'감천문화마을','Gamcheon Village',0xf7a8a8,13],
 ['gwangan','bridge',129.1231,35.1535,14,4,'광안대교','Gwangan Bridge',0x6a8cff,15],
 ['hallasan','halla',126.5331,33.3617,0,4,'한라산','Hallasan',0x5d8f5a,28],
 ['dolhareubang','dol',126.5312,33.4996,-14,-22,'돌하르방','Dol Hareubang',0x777b82,9],
 ['seongsan','seongsan',126.9425,33.458,22,-6,'성산일출봉','Seongsan Ilchulbong',0xff9d3d,18]];
// cities get a Hangul sign: [Hangul, English, lon, lat, offset x, offset z]
const KRCITY=[['서울','Seoul',126.98,37.5665,10,-8],['인천','Incheon',126.7052,37.4563,-8,4],['춘천','Chuncheon',127.7342,37.8813,0,0],['강릉','Gangneung',128.8761,37.7519,0,0],
 ['청주','Cheongju',127.489,36.6424,0,0],['대전','Daejeon',127.3845,36.3504,0,0],['대구','Daegu',128.6014,35.8714,0,0],['울산','Ulsan',129.3114,35.5384,0,0],['포항','Pohang',129.365,36.019,0,0],
 ['광주','Gwangju',126.8526,35.1595,0,0],['목포','Mokpo',126.3922,34.8118,0,0],['부산','Busan',129.0756,35.1796,-6,-4],['제주','Jeju',126.5312,33.4996,10,-4],['전주','Jeonju',127.153,35.815,-10,-8],['경주','Gyeongju',129.2247,35.8562,12,-12]];
// big, faint province names on the ground
const KRPROV=[['경기도',126.95,37.95],['강원도',128.3,37.55],['충청북도',127.85,36.75],['충청남도',126.75,36.45],['전라북도',127.1,35.6],['전라남도',126.95,34.85],['경상북도',128.75,36.35],['경상남도',128.25,35.3]];
const KRSEA=[['동해','East Sea',130.2,36.6],['서해','West Sea',125.6,36.3],['남해','South Sea',127.9,33.2]];
// roads: lon/lat waypoints
const KRROAD=[[[126.98,37.55],[127.01,37.27],[127.15,36.81],[127.385,36.35],[128.11,36.14],[128.6,35.87],[128.75,35.5],[129.07,35.18]],
 [[128.6,35.87],[129.22,35.85],[129.31,35.54],[129.07,35.18]],[[129.22,35.85],[129.365,36.02]],
 [[126.98,37.55],[127.95,37.34],[128.88,37.75]],[[126.98,37.55],[127.73,37.88],[128.59,38.2]],
 [[127.385,36.35],[127.15,35.82],[126.85,35.16],[126.39,34.81]],[[126.85,35.16],[127.49,34.95],[128.1,35.18],[129.07,35.18]],
 [[126.53,33.5],[126.94,33.46],[126.56,33.25],[126.53,33.5]]];
const KRMT=[[128.75,37.6,9,8],[128.85,37.3,10,9],[128.95,37,9,8],[128.85,36.7,8,8],[128.8,36.35,7,7],[128.54,37.79,9,8],[127.73,35.33,13,11],[127.87,36.54,8,8],[128.1,35.8,8,7],[126.89,35.49,6,7],[128.2,37.1,6,7]];
const KRF='"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR","Noto Sans CJK JP",sans-serif';
const KRMAP={"sk":[[[126.633,37.781],[126.665,37.8],[126.665,37.828],[126.665,37.917],[126.755,37.979],[126.878,38.106],[126.939,38.175],[127.011,38.241],[127.09,38.285],[127.169,38.304],[127.295,38.312],[127.533,38.306],[127.58,38.312],[127.745,38.319],[127.785,38.307],[127.904,38.3],[128.041,38.309],[128.105,38.328],[128.17,38.359],[128.224,38.417],[128.278,38.524],[128.339,38.608],[128.375,38.623],[128.62,38.175],[128.851,37.887],[129.052,37.677],[129.337,37.274],[129.419,37.059],[129.427,36.925],[129.473,36.741],[129.434,36.637],[129.445,36.471],[129.427,36.386],[129.394,36.323],[129.391,36.202],[129.401,36.137],[129.405,36.052],[129.427,36.019],[129.459,36.007],[129.509,36.038],[129.574,36.05],[129.563,35.948],[129.484,35.688],[129.419,35.498],[129.329,35.334],[129.214,35.182],[129.077,35.123],[128.98,35.101],[128.797,35.094],[128.642,35.12],[128.512,35.101],[128.458,35.07],[128.419,35.016],[128.447,34.932],[128.444,34.87],[128.386,34.875],[128.275,34.912],[128.152,34.915],[128.095,34.934],[128.037,35.023],[127.976,35.019],[127.871,34.965],[127.713,34.955],[127.659,34.926],[127.641,34.889],[127.663,34.844],[127.742,34.783],[127.717,34.721],[127.634,34.689],[127.565,34.766],[127.522,34.84],[127.475,34.844],[127.403,34.823],[127.389,34.743],[127.425,34.688],[127.479,34.625],[127.4,34.552],[127.382,34.5],[127.324,34.464],[127.173,34.545],[127.195,34.604],[127.259,34.662],[127.27,34.721],[127.249,34.755],[127.029,34.606],[126.896,34.439],[126.827,34.452],[126.795,34.495],[126.755,34.512],[126.611,34.403],[126.583,34.318],[126.532,34.314],[126.507,34.351],[126.507,34.429],[126.482,34.493],[126.334,34.59],[126.266,34.674],[126.302,34.721],[126.424,34.695],[126.525,34.698],[126.503,34.738],[126.471,34.757],[126.539,34.778],[126.593,34.825],[126.547,34.837],[126.478,34.811],[126.421,34.823],[126.399,34.932],[126.327,35.045],[126.291,35.155],[126.359,35.217],[126.395,35.314],[126.46,35.455],[126.493,35.502],[126.583,35.535],[126.615,35.571],[126.565,35.59],[126.485,35.606],[126.489,35.648],[126.543,35.669],[126.601,35.714],[126.716,35.769],[126.752,35.872],[126.719,35.898],[126.647,35.922],[126.665,35.974],[126.694,36.014],[126.683,36.038],[126.597,36.104],[126.539,36.167],[126.557,36.236],[126.543,36.34],[126.55,36.429],[126.547,36.478],[126.507,36.585],[126.489,36.695],[126.431,36.677],[126.388,36.651],[126.23,36.689],[126.179,36.691],[126.161,36.773],[126.215,36.872],[126.352,36.958],[126.428,36.969],[126.485,37.007],[126.579,37.019],[126.687,36.96],[126.784,36.948],[126.838,36.846],[126.871,36.825],[126.878,36.863],[126.957,36.906],[126.975,36.939],[126.961,36.958],[126.871,36.976],[126.788,37.102],[126.777,37.158],[126.745,37.193],[126.791,37.295],[126.698,37.412],[126.651,37.448],[126.658,37.55],[126.608,37.618],[126.579,37.655],[126.565,37.717],[126.579,37.745],[126.622,37.755]],[[128.743,34.799],[128.645,34.736],[128.519,34.82],[128.491,34.865],[128.584,34.932],[128.667,35.009],[128.721,35.014]],[[128.066,34.806],[128.055,34.709],[127.983,34.703],[127.943,34.766],[127.897,34.736],[127.875,34.735],[127.839,34.813],[127.832,34.875],[127.915,34.92],[127.965,34.893],[128.037,34.879]],[[126.233,34.37],[126.169,34.354],[126.133,34.389],[126.107,34.4],[126.122,34.445],[126.226,34.533],[126.248,34.563],[126.345,34.545],[126.381,34.498],[126.334,34.426]],[[126.521,37.736],[126.514,37.604],[126.46,37.611],[126.424,37.623],[126.406,37.649],[126.37,37.773],[126.41,37.823],[126.493,37.783]],[[126.752,34.344],[126.77,34.297],[126.691,34.306],[126.647,34.351],[126.651,34.391],[126.701,34.396]],[[126.417,36.493],[126.403,36.427],[126.338,36.471],[126.32,36.613],[126.388,36.571]],[[126.172,34.731],[126.158,34.707],[126.115,34.714],[126.071,34.783],[126.053,34.837],[126.007,34.868],[126.079,34.915],[126.169,34.83]],[[130.917,37.479],[130.87,37.448],[130.816,37.479],[130.809,37.51],[130.838,37.536],[130.903,37.554],[130.935,37.53]],[[126.327,33.224],[126.28,33.202],[126.241,33.216],[126.23,33.226],[126.179,33.283],[126.165,33.313],[126.201,33.368],[126.338,33.46],[126.694,33.549],[126.759,33.552],[126.899,33.516],[126.932,33.443],[126.907,33.382],[126.874,33.341],[126.709,33.271],[126.583,33.238]]],"nk":[[[128.375,38.623],[128.339,38.608],[128.278,38.524],[128.224,38.417],[128.17,38.359],[128.105,38.328],[128.041,38.309],[127.904,38.3],[127.785,38.307],[127.745,38.319],[127.58,38.312],[127.533,38.306],[127.295,38.312],[127.169,38.304],[127.09,38.285],[127.011,38.241],[126.939,38.175],[126.878,38.106],[126.755,37.979],[126.665,37.917],[126.665,37.828],[126.665,37.8],[126.633,37.781],[126.622,37.79],[126.572,37.797],[126.37,37.878],[126.205,37.828],[126.161,37.764],[126.118,37.743],[126.05,37.87],[125.942,37.873],[125.769,37.986],[125.693,37.964],[125.675,37.918],[125.582,37.814],[125.449,37.731],[125.405,37.719],[125.359,37.724],[125.366,37.748],[125.312,37.844],[125.103,37.882],[125.027,37.922],[124.988,37.932],[125.193,38.038],[125.247,38.057],[125.207,38.082],[125.164,38.094],[124.995,38.078],[124.909,38.113],[124.779,38.101],[124.693,38.128],[124.876,38.233],[124.883,38.295],[124.88,38.342],[124.973,38.481],[125.067,38.557],[125.308,38.665],[125.416,38.681],[125.492,38.675],[125.553,38.686],[125.488,38.727],[125.423,38.746],[125.297,38.743],[125.168,38.806],[125.157,38.871],[125.174,38.9],[127.97,38.9],[127.972,38.898],[128.123,38.816],[128.163,38.786],[128.249,38.745],[128.329,38.681]]]};

const buildKorea=X=>{
 const T=X.THREE,S=X.S,g=X.g,M=X.M,box=X.box,cyl=X.cyl,L=X.L,proj=X.proj,c=X.c,K=KRK;
 const loc=(lo,la,ox=0,oz=0)=>{const p=proj(lo,la);return[(p[0]-c[0])*K+ox,(p[1]-c[1])*K+oz]};
 const rnd=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
 const items=[],sprites=[],flags=[],lights=[];
 const mesh=(geo,mat,x,y,z,p)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
 const ball=(r,col,x,y,z,p)=>mesh(new T.SphereGeometry(r,14,10),M(col),x,y,z,p);
 const bm=col=>new T.MeshBasicMaterial({color:col});
 // a wide hip roof (pyramid, flattened in z) like a hanok or palace roof
 const roof=(p,x,y,z,rt,rb,h,sz,col)=>{const m=cyl(rt,rb,h,col,x,y,z,p,4,Math.PI/4);m.scale.z=sz;return m};
 // a sign that always faces the camera: Hangul on top, English below
 const kSprite=(ko,en,x,y,z,sc,p)=>{const cv=document.createElement('canvas');cv.width=480;cv.height=140;const a=cv.getContext('2d');a.textAlign='center';a.lineJoin='round';
  a.font='700 52px '+KRF;a.lineWidth=9;a.strokeStyle='#000';a.strokeText(ko,240,60);a.fillStyle='#fff';a.fillText(ko,240,60);
  if(en){a.font='bold 28px monospace';a.lineWidth=7;a.strokeText(en,240,112);a.fillText(en,240,112)}
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(12.5*sc,3.65*sc,1);s.position.set(x,y,z);s.renderOrder=10;p.add(s);return s};
 // big text lying on the ground, north up like a map
 const krFlat=(lines,x,z,w,h,alpha,col,p)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const a=cv.getContext('2d');a.textAlign='center';a.fillStyle=col||'#fff';a.globalAlpha=alpha;
  const n=lines.length,fs=[cv.height*.5/(n>1?1.15:1),cv.height*.2];a.font='800 '+fs[0]+'px '+KRF;a.fillText(lines[0],256,cv.height*(n>1?.55:.68));
  if(n>1){a.font='bold '+fs[1]+'px monospace';a.fillText(lines[1],256,cv.height*.88)}
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.3,z);(p||g).add(m);return m};
 // ---- the land: South Korea in the lens colours, and a dim strip of land north of the DMZ ----
 const P2=(r)=>r.map(([lo,la])=>{const p=loc(lo,la);return new T.Vector2(p[0],-p[1])});
 const lay=(rings,y,op,dim)=>rings.forEach(r=>{const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(P2(r))),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:op<1,opacity:op}));m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m);L.land.push(m);
  if(!dim){const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(r.map(([lo,la])=>{const p=loc(lo,la);return new T.Vector3(p[0],y+.04,p[1])})),new T.LineBasicMaterial());g.add(l);L.dim.push(l)}});
 lay(KRMAP.nk,.19,.35,true);lay(KRMAP.sk,.22,1,false);
 // ---- roads between the big cities ----
 const road=new T.MeshLambertMaterial({color:0x8a909c}),roadSeg=[];
 KRROAD.forEach(pts=>{for(let i=0;i<pts.length-1;i++){const a=loc(...pts[i]),b=loc(...pts[i+1]),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const m=mesh(new T.BoxGeometry(2,.06,len+1.4),road,(a[0]+b[0])/2,.27,(a[1]+b[1])/2,g);m.rotation.y=Math.atan2(dx,dz);roadSeg.push([a,b])}});
 const nearRoad=(x,z,r)=>roadSeg.some(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r});
 // ---- Hangul on the ground: provinces and seas ----
 KRPROV.forEach(([ko,lo,la])=>{const p=loc(lo,la);krFlat([ko],p[0],p[1],34,12,.28)});
 KRSEA.forEach(([ko,en,lo,la])=>{const p=loc(lo,la);krFlat([ko,en],p[0],p[1],40,16,.4)});
 // ---- cities: a Hangul sign that shows up as you get close ----
 KRCITY.forEach(([ko,en,lo,la,ox,oz])=>{const p=loc(lo,la,ox,oz);mesh(new T.CylinderGeometry(1.1,1.1,.4,14),M(0xff5d8f),p[0],.45,p[1],g);
  const s=kSprite(ko,en,p[0],4.2,p[1],.72,g);sprites.push({s,p,r:62})});
 // ---- mountains along the Taebaek range and the south ----
 // they block the car, except where a road runs through (the collider shrinks so the road stays open)
 const roadDist=(x,z)=>{let m=1e9;for(const[a,b]of roadSeg){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return m};
 KRMT.forEach(([lo,la,h,r])=>{const p=loc(lo,la);cyl(.5,r,h,0x6f8f6a,p[0],h/2+.2,p[1],g,7);cyl(.1,r*.55,h*.55,0x7fa078,p[0]+r*.15,h*.55+.2+h*.2,p[1]-r*.1,g,7);const rr=Math.min(r*.62,roadDist(p[0],p[1])-2.4);if(rr>1.8)X.sol.push({x:p[0],z:p[1],r:rr})});
 // ---- flags ----
 const flagTex=()=>{const cv=document.createElement('canvas');cv.width=360;cv.height=240;const a=cv.getContext('2d');a.fillStyle='#fff';a.fillRect(0,0,360,240);
  const th=Math.atan(2/3),R=60;a.save();a.translate(180,120);a.rotate(th);
  a.beginPath();a.arc(0,0,R,Math.PI,0);a.fillStyle='#cd2e3a';a.fill();a.beginPath();a.arc(0,0,R,0,Math.PI);a.fillStyle='#0047a0';a.fill();
  a.beginPath();a.arc(-R/2,0,R/2,0,Math.PI);a.fillStyle='#cd2e3a';a.fill();a.beginPath();a.arc(R/2,0,R/2,Math.PI,0);a.fillStyle='#0047a0';a.fill();a.restore();
  // four trigrams: 건 (top left), 감 (top right), 리 (bottom left), 곤 (bottom right). each bar 60 long, 10 thick, 5 apart
  const tri=(cx,cy,rot,rows)=>{a.save();a.translate(cx,cy);a.rotate(rot);a.fillStyle='#000';rows.forEach((solid,i)=>{const x=(i-1)*15-5;if(solid)a.fillRect(x,-30,10,60);else{a.fillRect(x,-30,10,27.5);a.fillRect(x,2.5,10,27.5)}});a.restore()};
  const dx=110*Math.cos(th),dy=110*Math.sin(th);
  tri(180-dx,120-dy,th,[1,1,1]);tri(180+dx,120+dy,th,[0,0,0]);tri(180+dx,120-dy,-th,[0,1,0]);tri(180-dx,120+dy,-th,[1,0,1]);
  return new T.CanvasTexture(cv)};
 let FT=null;
 const flag=(x,z,h,p)=>{FT=FT||flagTex();const pole=cyl(.1,.12,h,0xe8e8ee,x,h/2,z,p,8),f=new T.Mesh(new T.PlaneGeometry(4.2,2.8),new T.MeshBasicMaterial({map:FT,side:T.DoubleSide}));f.position.set(2.1,h-1.5,0);const gp=new T.Group();gp.position.set(x,0,z);gp.add(f);p.add(gp);ball(.2,0xe0b13f,x,h+.1,z,p);flags.push(gp);return gp};
 // ---- the landmark models. every one is built around its own origin, about 10 units wide ----
 const back=(m,z)=>{const q=new T.Group();q.position.z=-(z||11);m.add(q);return q};
 const MODEL={
  gate:m=>{box(13,3,5.4,0xa7a79e,0,1.5,0,m);[[-4.2,2],[0,2.7],[4.2,2]].forEach(([x,h])=>box(2.2,h,5.6,0x1f2128,x,h/2,0,m));
   box(11.4,.3,4.8,0x8d3a2c,0,3.15,0,m);for(let i=0;i<6;i++)[-1,1].forEach(s=>box(.42,2.4,.42,0xb03a2e,-5+i*2,4.5,s*1.9,m));
   box(11,.5,4.4,0x2f8f83,0,5.9,0,m);roof(m,0,7.2,0,1.8,8.6,2,.52,0x3b4651);
   box(7.2,1.7,2.6,0xb03a2e,0,9.05,0,m);box(7.4,.4,2.8,0x2f8f83,0,10,0,m);roof(m,0,11.1,0,1,6,1.8,.5,0x3b4651);ball(.35,0xe0b13f,0,12.2,0,m)},
  sejong:m=>{box(5.4,1,4.4,0xb9b3a4,0,.5,0,m);box(3.8,.5,3.2,0xcfc8b6,0,1.25,0,m);box(2.6,1.3,2,0x8a6d2f,0,2.15,-.1,m);box(2.6,2.6,.4,0x8a6d2f,0,3.4,-1,m);
   cyl(.95,1.3,2.1,0xe0b13f,0,3.3,.1,m,10);ball(.62,0xe9c35a,0,4.8,.1,m);box(.9,.85,.6,0x2b2b30,0,5.6,.1,m);box(.8,.14,.6,0xf4ecd8,0,3.8,1.05,m);
   krFlat(['훈민정음'],0,8.2,13,4.2,.9,'#ffe27a',m);flag(-5.6,3,11,m);flag(5.6,3,11,m)},
  namsan:m=>{cyl(3,10,5,0x4f8a55,0,2.5,0,m,20);cyl(.55,.85,9,0xf0ece0,0,9.5,0,m,12);cyl(2.2,1.5,.8,0xf0ece0,0,14,0,m,16);cyl(2.4,2.4,1.5,0x9ec3e8,0,15,0,m,16);cyl(1.6,2.4,.5,0xf0ece0,0,16,0,m,16);cyl(.08,.22,5.5,0xe8e8ee,0,19,0,m,6);
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2;box(.35,.35,.35,[0xffc857,0xff5d8f,0x6a8cff,0xc0e8c0][i%4],Math.cos(a)*6.4,5.3,Math.sin(a)*6.4,m)}},
  lotte:m=>{box(9,3,9,0xcbd6e0,0,1.5,0,m);cyl(1.5,3.4,22,0xa7c4de,0,14,0,m,8);for(let i=1;i<5;i++)cyl(2.6-i*.25,2.7-i*.25,.35,0xe4eef7,0,3+i*4.2,0,m,8);cyl(0,1.5,6,0x8fb4d6,0,28,0,m,8);cyl(.06,.15,3.5,0xe8e8ee,0,32,0,m,6)},
  fort:m=>{[[0,-7.5,15,1],[0,7.5,15,1],[-7.5,0,1,15],[7.5,0,1,15]].forEach(([x,z,w,d])=>box(w,2.4,d,0xb9b2a0,x,1.2,z,m));
   [[-7.5,-7.5],[7.5,-7.5],[-7.5,7.5],[7.5,7.5]].forEach(([x,z])=>{box(2.2,3.4,2.2,0xa9a290,x,1.7,z,m);roof(m,x,4.1,z,.3,1.9,1.4,1,0x3b4651)});
   box(4,3.2,2,0x9a9484,0,1.6,7.5,m);box(3.2,1.3,1.8,0xb03a2e,0,3.9,7.5,m);roof(m,0,5.2,7.5,.6,3.4,1.4,.65,0x3b4651);box(4,3.2,2,0x9a9484,0,1.6,-7.5,m);roof(m,0,4.5,-7.5,.6,3.2,1.2,.65,0x3b4651)},
  nami:m=>{mesh(new T.CircleGeometry(14,36),bm(0x4da3d9),0,.04,0,m).rotation.x=-Math.PI/2;mesh(new T.CircleGeometry(9.5,30),bm(0x7bbf5c),0,.07,0,m).rotation.x=-Math.PI/2;box(18,.06,2.2,0xd9c9a2,0,.12,0,m);
   for(let i=0;i<8;i++)[-1,1].forEach(s=>cyl(0,1.05,7.5,0x2f7a4f,-7.5+i*2.15,3.9,s*2.2,m,7))},
  seorak:m=>{m=back(m);[[-4,2,14,3.6],[0,-2,19,4.4],[4.5,1,15,3.8],[8,-3,11,3.2],[-8,-3,10,3],[2,5,9,3]].forEach(([x,z,h,r])=>cyl(.4,r,h,0x8b8f99,x,h/2,z,m,6));
   for(let i=0;i<26;i++){const a=rnd()*Math.PI*2,d=8+rnd()*8;cyl(0,.85,2.6,[0xd9772b,0xc0392b,0xe8b04a][i%3],Math.cos(a)*d,1.4,Math.sin(a)*d,m,6)}},
  hanok:m=>{for(let r=0;r<2;r++)for(let q=0;q<3;q++){const x=-5.5+q*5.5,z=-3+r*6.2;box(3.8,.4,3,0xa89f8c,x,.2,z,m);box(3,1.4,2.4,0xefe5cf,x,1.1,z,m);box(.3,1.3,.3,0x6b3a2a,x-1.3,1.1,z+1.25,m);box(.3,1.3,.3,0x6b3a2a,x+1.3,1.1,z+1.25,m);roof(m,x,2.35,z,.4,2.9,1.2,.78,0x34343a)}},
  cheom:m=>{box(6,.8,6,0xc9bd9a,0,.4,0,m);box(4.2,.8,4.2,0xd2c6a4,0,1.2,0,m);for(let i=0;i<13;i++){const r=2.1-i*.085-(i<3?-.25+i*.08:0);cyl(r-.06,r,.52,i%2?0xd9c9a2:0xcdbb91,0,1.9+i*.5,0,m,16)}
   box(.9,.95,.3,0x23252b,0,5.2,1.55,m);box(5,.3,.5,0xcdbb91,0,8.45,-1.2,m);box(5,.3,.5,0xcdbb91,0,8.45,1.2,m);box(.5,.3,5,0xd9c9a2,-1.2,8.8,0,m);box(.5,.3,5,0xd9c9a2,1.2,8.8,0,m)},
  bulguk:m=>{for(let i=0;i<4;i++)box(7-i*.2,.55,2.2,0xb8b2a2,0,.28+i*.55,6-i*1.1,m);box(15,.8,4,0xa7a09a,0,.4,-2,m);
   [-4,4].forEach((x,k)=>{const z=-2;for(let t=0;t<4;t++){box(2.6-t*.5,1.1,2.6-t*.5,0xd8d2c0,x,1.4+t*1.4,z,m);box(3-t*.5,.22,3-t*.5,k?0xc9c3b0:0xd8d2c0,x,2.05+t*1.4,z,m)}cyl(.05,.2,1.6,0xe8e8ee,x,7.8,z,m,6)});
   box(7.6,2.4,2.6,0xb03a2e,0,2.6,-6.5,m);box(7.8,.4,2.8,0x2f8f83,0,3.95,-6.5,m);roof(m,0,5,-6.5,.6,5.8,1.7,.55,0x3b4651)},
  gamcheon:m=>{const pal=[0xf7a8a8,0xf7d08a,0x9fd8c8,0x8fb8f0,0xc9a6e8,0xf4ecd8,0x7cc4e8,0xf29c6b];
   for(let r=0;r<5;r++)for(let q=0;q<6;q++){const h=1.3+rnd()*1.1,x=-7.5+q*3+(r%2)*1.2,z=-6+r*3,y=(4-r)*1.15+.4;box(2.6,y,2.4,0x9a8f7a,x,y/2,z,m);box(2.4,h,2.2,pal[(q*3+r*5)%8],x,y+h/2,z,m);box(2.7,.22,2.5,0x6f6a62,x,y+h+.1,z,m)}
   cyl(.3,.4,1.6,0x7cc4e8,0,8.4,-7,m,8);ball(.5,0xe9c35a,0,9.6,-7,m)},
  bridge:m=>{mesh(new T.PlaneGeometry(56,18),new T.MeshBasicMaterial({color:0x3b82b5,transparent:true,opacity:.75}),0,.05,0,m).rotation.x=-Math.PI/2;
   box(48,.5,2.4,0x9aa0aa,0,3.6,0,m);box(48,.5,2.4,0x7e848f,0,2.7,0,m);for(let x=-20;x<=20;x+=8)box(.7,2.7,1.2,0x7e848f,x,1.35,0,m);
   [-10,10].forEach(x=>[-1.3,1.3].forEach(z=>box(.8,12,.8,0xe8e8ee,x,6.2,z,m)));[-10,10].forEach(x=>box(.8,.8,3.4,0xe8e8ee,x,11.8,0,m));
   const cab=new T.LineBasicMaterial({color:0xffffff});[-1.3,1.3].forEach(z=>{const pts=[];for(let i=0;i<=40;i++){const x=-24+i*1.2,u=Math.abs(x)<=10?Math.pow(x/10,2):0,y=Math.abs(x)<=10?4.3+(11.8-4.3)*u:11.8-(11.8-4)*(Math.abs(x)-10)/14;pts.push(new T.Vector3(x,y,z))}
    m.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),cab));const hg=[];for(let i=1;i<40;i++){const p=pts[i];hg.push(new T.Vector3(p.x,p.y,z),new T.Vector3(p.x,3.6,z))}m.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(hg),new T.LineBasicMaterial({color:0xcfd8e8,transparent:true,opacity:.6})))});
   for(let i=0;i<24;i++){const mt=bm(0xffffff),b=new T.Mesh(new T.BoxGeometry(.9,.25,.25),mt);b.position.set(-23+i*2,3.95,0);m.add(b);lights.push([mt,i])}},
  halla:m=>{m=back(m,13);cyl(3,10,8,0x5d8f5a,0,4,0,m,28);cyl(2.3,5.2,7,0x6f8f6a,0,11.5,0,m,28);cyl(2.6,3.1,.9,0x6f6a62,0,15.5,0,m,20);cyl(2.1,2.1,.2,0x4aa8d8,0,16,0,m,20)},
  dol:m=>{[-2.4,2.4].forEach((x,i)=>{const s=new T.Group();s.position.set(x,0,0);s.rotation.y=i?-.4:.4;m.add(s);cyl(1,1.25,3,0x60646b,0,1.5,0,s,12);ball(1,0x6b6f77,0,3.6,0,s);cyl(.55,1.7,.85,0x55585f,0,4.7,0,s,14);cyl(1.7,1.7,.14,0x55585f,0,4.25,0,s,14);
    [-.4,.4].forEach(e=>{ball(.3,0xffffff,e,3.75,.85,s);ball(.13,0x111111,e,3.75,1.1,s)});box(.3,.45,.3,0x55585f,0,3.4,.98,s);box(.55,.3,.35,0x6b6f77,-.45,2.4,1.05,s);box(.55,.3,.35,0x6b6f77,.45,2.2,1.05,s)})},
  seongsan:m=>{m=back(m,12);const w=mesh(new T.CylinderGeometry(7,9.5,8,26,1,true),new T.MeshLambertMaterial({color:0x6b8f5d,side:T.DoubleSide}),0,4,0,m);mesh(new T.CircleGeometry(7,26),bm(0x5aa05a),0,.3,0,m).rotation.x=-Math.PI/2;
   cyl(7.4,7.9,.6,0x8b8f99,0,8,0,m,26);[0,1,2,3,4,5,6,7].forEach(i=>{const a=i/8*Math.PI*2;cyl(0,.9,3.4,0x6f6a62,Math.cos(a)*8.3,9.4,Math.sin(a)*8.3,m,5)});
   const sun=ball(1.5,0xffb347,13,7,-5,m);sun.material=bm(0xffb347);krFlat(['일출'],0,13,10,4,.9,'#ffd27a',m)}};
 // ---- place the landmarks: model + ring + sign ----
 KRL.forEach(([k,mod,lo,la,ox,oz,ko,en,col,ly])=>{const p=loc(lo,la,ox,oz),m=new T.Group();m.position.set(p[0],.15,p[1]);g.add(m);
  const ring=new T.Mesh(new T.RingGeometry(4.2,5,40),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.12;m.add(ring);
  MODEL[mod](m);const f=X.foot(m)||[-2,2,-2,2];X.sol.push({x0:p[0]+f[0],x1:p[0]+f[1],z0:p[1]+f[2],z1:p[1]+f[3]});const s=kSprite(ko,en,0,ly,0,1,m);items.push({k,p,ring,s,m,rc:f})});
 // ---- the welcome pad at the middle of the lens, where you arrive ----
 const wp=new T.Group();g.add(wp);krFlat(['환영합니다!','Welcome to Korea'],0,-12,30,12,.95,'#ffe27a');krFlat(['대한민국'],0,-26,22,7,.7);[-14,14].forEach(x=>flag(x,-3,9,wp));
 kSprite('대한민국','South Korea',0,17,-17,1.9,wp);
 // ---- pine trees scattered over the land, away from roads, cities and landmarks ----
 const inR=(lo,la,r)=>{let o=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>la)!==(e>la)&&lo<(d-a)*(la-b)/(e-b)+a)o=!o}return o};
 const keep=[...items.map(i=>i.p),...KRCITY.map(([a,b,lo,la,ox,oz])=>loc(lo,la,ox,oz)),[0,-10],...KRMT.map(([lo,la])=>loc(lo,la))];
 const N=300,im=new T.InstancedMesh(new T.ConeGeometry(.6,2,6),new T.MeshLambertMaterial({color:0xffffff}),N),d=new T.Object3D(),greens=[0x2f7a4f,0x3f8f5a,0x2a6b46,0x4a9a62];let n=0;
 for(let tries=0;tries<6000&&n<N;tries++){const lo=126.1+rnd()*3.6,la=33.1+rnd()*5.5;if(!KRMAP.sk.some(r=>inR(lo,la,r)))continue;const p=loc(lo,la);
  if(keep.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<(q===keep[0]?9:11))||nearRoad(p[0],p[1],2.6))continue;
  const sc=.55+rnd()*.5;d.position.set(p[0],.15+sc,p[1]);d.scale.setScalar(sc);d.updateMatrix();im.setMatrixAt(n,d.matrix);im.setColorAt(n,new T.Color(greens[n%4]));n++}
 im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;g.add(im);
 return{items,roads:roadSeg,
  // called every frame: signs fade in near the car, flags wave, the bridge lights cycle
  update:(x,z,t,s)=>{const lx=x-c[0],lz=z-c[1];for(const i of items){const dd=Math.hypot(lx-i.p[0],lz-i.p[1]);i.s.visible=s>.5&&dd<52}
   for(const q of sprites)q.s.visible=s>.5&&Math.hypot(lx-q.p[0],lz-q.p[1])<q.r;
   flags.forEach((f,i)=>f.rotation.y=Math.sin(t/420+i)*.22);lights.forEach(([mt,i])=>mt.color.setHSL(((t/2200)+i/24)%1,.9,.6))},
  hit:(x,z)=>{for(const i of items){const lx=x-c[0]-i.p[0],lz=z-c[1]-i.p[1];if(Math.hypot(lx,lz)<6.5)return i.k;const dx=Math.max(i.rc[0]-lx,0,lx-i.rc[1]),dz=Math.max(i.rc[2]-lz,0,lz-i.rc[3]);if(Math.hypot(dx,dz)<3.6)return i.k}return null},
  pulse:(t,cur)=>{for(const i of items)i.ring.scale.setScalar(1+.06*Math.sin(t/250)*(i.k===cur?2:1))},
  pos:k=>{const i=items.find(v=>v.k===k);return i?{p:[c[0]+i.p[0],c[1]+i.p[1]],rc:i.rc}:null}}};
