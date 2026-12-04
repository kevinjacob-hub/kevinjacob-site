// ---- Washington State: a big drivable region, like South Korea, with landmark models, roads, mountains that block the car, and a Seattle inset ----
// Driving onto the state opens a lens magnified WAK times. Outline: US Census cartographic boundary via us-atlas (Puget Sound is water).
// Seattle itself is far too small at that scale to hold a dozen places, so it gets a schematic inset ("not to scale") and the real geography around it is pushed outward (a fisheye warp).
const WAC=[-120.4,47.3],WAK=10,WAR=138,WASEA=[-122.3425,47.6097];
// the Seattle anchor in lens coordinates (the same maths as proj() in game.js). Z entries in content.js are offsets from here.
// the fisheye: everything within 6 units of Seattle is stretched 7x (that is the inset), and the ring out to 100 is squeezed so the neighbours land just outside it
const waRaw=(lo,la)=>[((lo+96)*2.6-(WAC[0]+96)*2.6)*WAK,((38-la)*3.2-(38-WAC[1])*3.2)*WAK];
const WAA=waRaw(WASEA[0],WASEA[1]);
const waF=d=>d<6?d*7:d<100?42+(d-6)*(100-42)/(100-6):d;
const waWarp=(lo,la,ox=0,oz=0)=>{const r=waRaw(lo,la),rx=r[0]-WAA[0],rz=r[1]-WAA[1],d=Math.hypot(rx,rz)||1e-6,f=waF(d)/d;return[WAA[0]+rx*f+ox,WAA[1]+rz*f+oz]};
// [Kevin's places and the Seattle landmarks, positions relative to the anchor] x east, z south. The inset rectangle is x -44..40, z -40..34.
const WASEAPOS={'upper-room':[-14,-4],home:[22,-12],bakery:[22,10],workshop:[26,26]};
const WAL=[
 // key, model, lon, lat, ox, oz, name, ring colour, label height. Seattle ones: lon/lat null, ox/oz are relative to the anchor
 ['space-needle','needle',null,null,-6,-14,'Space Needle',0xd9534f,19],
 ['pike-place','market',null,null,0,6,'Pike Place Market',0xc0392b,9],
 ['great-wheel','wheel',null,null,-15,17,'Seattle Great Wheel',0x4da3d9,14],
 ['capitol-hill','caphill',null,null,22,-1,'Capitol Hill',0xe0457b,12],
 ['fremont-troll','troll',null,null,-14,-35,'Fremont Troll',0x7d8a74,9],
 ['gas-works','gasworks',null,null,14,-36,'Gas Works Park',0x9b4a33,10],
 ['rainier','rainier',-121.76,46.85,2,14,'Mount Rainier',0xdfe8f0,42],
 ['st-helens','sthelens',-122.18,46.2,0,0,'Mount St. Helens',0xb9806a,24],
 ['baker','baker',-121.84,48.78,0,0,'Mount Baker',0xdfe8f0,30],
 ['quinault','hoh',-123.85,47.47,0,0,'Quinault Rain Forest',0x2f9a5a,14],
 ['snoqualmie','falls',-121.84,47.54,6,0,'Snoqualmie Falls',0x4da3d9,12],
 ['leavenworth','bavaria',-120.66,47.6,0,0,'Leavenworth',0xb03a2e,10],
 ['deception','dpbridge',-122.65,48.41,-6,-6,'Deception Pass Bridge',0x6a8cff,10],
 ['spokane','spokane',-117.42,47.66,-4,-4,'Riverfront Park, Spokane',0xd9534f,12],
 ['tacoma','dome',-122.43,47.24,0,0,'Tacoma Dome',0xb07a43,12],
 ['enchantments','granite',-120.8,47.48,0,0,'The Enchantments',0xe8b04a,16],
 ['north-cascades','spires',-121.1,48.55,0,0,'North Cascades',0xdfe8f0,24]];
// cities get a sign: [name, tagline, lon, lat, ox, oz]
const WACITY=[['Tacoma','City of Destiny',-122.4443,47.2529,14,12],['Everett','',-122.2021,47.979,0,0],['Olympia','the state capital',-122.9007,47.0379,0,0],
 ['Bellingham','',-122.4787,48.7519,0,0],['Mount Vernon','',-122.3341,48.4201,0,0],['Port Angeles','',-123.4307,48.1181,0,0],['Forks','',-124.3855,47.9504,0,0],
 ['Aberdeen','',-123.8157,46.9754,0,0],['Vancouver','',-122.6615,45.6387,0,0],['Longview','',-122.9382,46.1382,0,0],['Centralia','',-122.9543,46.7162,0,0],
 ['Bremerton','',-122.6326,47.5673,0,0],['Ellensburg','',-120.5478,46.9965,0,0],['Yakima','',-120.5059,46.6021,0,0],['Wenatchee','Apple Capital',-120.3103,47.4235,0,0],
 ['Chelan','',-120.0168,47.8407,0,0],['Omak','',-119.5238,48.4112,0,0],['Moses Lake','',-119.2781,47.1301,0,0],['Tri-Cities','',-119.2,46.24,0,0],
 ['Walla Walla','',-118.343,46.0646,0,0],['Pullman','Cougar country',-117.1796,46.7298,0,0],['Spokane','Lilac City',-117.426,47.6588,10,10]];
// big, faint names on the ground (lon, lat)
const WAREG=[['Olympic Peninsula',-123.55,47.35],['Cascade Range',-121.55,48.35],['Columbia Basin',-119.3,46.85],['The Palouse',-117.75,46.8],['Okanogan Highlands',-119.2,48.75],['Puget Lowland',-122.6,46.55],['San Juan Islands',-122.9,48.62]];
const WASEAW=[['Pacific Ocean',-124.95,47.1],['Strait of Juan de Fuca',-124.1,48.45]];
// roads, as a list of points: [lon,lat], a city name, or a node of the Seattle inset (PN, PS, PE)
const WAROAD=[
 ['Vancouver','Longview','Centralia','Olympia','Tacoma','PS'],['PN','Everett','Mount Vernon','Bellingham',[-122.75,49]],
 ['PE',[-121.7,47.5],[-121.4,47.42],'Ellensburg',[-120,47.05],'Moses Lake',[-118.38,47.13],[-118,47.3],'Spokane'],
 ['Everett',[-121.6,47.85],[-121.09,47.745],'Leavenworth','Wenatchee',[-120.07,47.65],[-119.29,47.62],[-118.7,47.76],[-118.15,47.65],'Spokane'],
 ['Ellensburg','Yakima',[-120.3,46.38],[-119.77,46.2],'Tri-Cities','Walla Walla'],
 ['Yakima',[-121.39,46.64],[-122.27,46.56],'Centralia'],
 ['Vancouver',[-121.9,45.7],[-120.9,45.72],[-119.9,45.84],'Tri-Cities'],
 ['Olympia',[-123.1,47.2],[-123.14,47.4],[-122.9,47.82],[-123.1,48.08],'Port Angeles','Forks',[-123.85,47.45],'Aberdeen',[-123.4,47.0],'Olympia'],
 ['Mount Vernon',[-122.65,48.41]],['Wenatchee','Chelan','Omak'],['Moses Lake',[-119.29,47.62],[-118.98,47.96]],['Spokane',[-117.36,46.88],'Pullman'],
 [[-118.38,47.13],[-118.32,46.75],[-118.22,46.66]],[[-118.32,46.75],[-118.9,46.45],'Tri-Cities'],
 ['Aberdeen',[-123.85,46.7],[-124.05,46.35],[-124.05,46.28]],['Bellingham',[-122.0,48.8],[-121.84,48.78]]];
// mountains: [lon, lat, height, base radius, snow]. Named peaks first, then ridge cones along the Cascade crest and the Olympics.
const WAPEAK=[[-121.49,46.2,24,12,1,'Mt. Adams',4,34],[-121.11,48.11,22,11,1,'Glacier Peak',0,0],[-123.6,47.8,22,10,1,'Mt. Olympus',6,0]];
const WACREST=[[-121.5,48.95],[-121.2,48.72],[-120.9,48.52],[-120.85,48.3],[-120.95,48.12],[-121.2,47.98],[-121.2,47.85],[-121.0,47.6],[-120.92,47.5],[-121.45,47.3],[-121.6,47.15],
 [-121.55,47.0],[-121.3,46.8],[-121.4,46.5],[-121.55,46.38],[-121.7,46.0],[-121.75,45.8],[-121.65,45.65]];
const WAOLY=[[-123.4,47.95],[-123.2,47.75],[-123.5,47.7],[-123.9,47.65],[-123.35,47.55],[-123.7,47.55],[-123.55,47.9],[-123.1,47.55]];
const WAMAP=[[[-122.526,47.359],[-122.512,47.449],[-122.476,47.511],[-122.433,47.466],[-122.44,47.417],[-122.372,47.389],[-122.436,47.366],[-122.454,47.344],[-122.519,47.333]],[[-122.652,48.549],[-122.652,48.583],[-122.58,48.548],[-122.641,48.526]],[[-122.724,48.732],[-122.702,48.744],[-122.609,48.645],[-122.673,48.681]],[[-122.742,48.584],[-122.713,48.609],[-122.67,48.569],[-122.724,48.54]],[[-122.77,48.228],[-122.724,48.304],[-122.673,48.355],[-122.666,48.402],[-122.609,48.411],[-122.584,48.395],[-122.584,48.353],[-122.515,48.32],[-122.505,48.298],[-122.559,48.282],[-122.62,48.295],[-122.623,48.27],[-122.67,48.24],[-122.72,48.234],[-122.709,48.214],[-122.627,48.222],[-122.587,48.186],[-122.559,48.114],[-122.573,48.102],[-122.537,48.016],[-122.508,48.039],[-122.526,48.097],[-122.49,48.094],[-122.433,48.045],[-122.375,48.034],[-122.35,47.953],[-122.379,47.904],[-122.429,47.915],[-122.472,47.989],[-122.548,47.967],[-122.541,47.993],[-122.609,48.031],[-122.598,48.111],[-122.616,48.159],[-122.681,48.155],[-122.691,48.181]],[[-122.978,48.794],[-122.939,48.79],[-122.817,48.745],[-122.846,48.738],[-122.925,48.755]],[[-123.205,48.596],[-123.179,48.622],[-123.108,48.623],[-123.101,48.598],[-123.047,48.569],[-122.986,48.562],[-123.05,48.621],[-122.917,48.714],[-122.874,48.712],[-122.742,48.662],[-122.81,48.619],[-122.77,48.563],[-122.777,48.509],[-122.817,48.488],[-122.803,48.429],[-122.874,48.418],[-122.928,48.461],[-122.961,48.451],[-123.039,48.46],[-123.151,48.514],[-123.172,48.579]],[[-123.237,48.689],[-123.172,48.68],[-123.108,48.634],[-123.215,48.669]],[[-117.031,48.999],[-117.035,48.371],[-117.042,48.125],[-117.038,46.406],[-117.063,46.365],[-116.992,46.3],[-116.963,46.253],[-116.963,46.199],[-116.92,46.165],[-116.981,46.085],[-116.956,46.076],[-116.916,45.996],[-118.987,46],[-119.027,45.969],[-119.127,45.933],[-119.195,45.928],[-119.256,45.94],[-119.486,45.906],[-119.572,45.925],[-119.622,45.905],[-119.669,45.857],[-119.802,45.848],[-119.967,45.825],[-120.071,45.785],[-120.172,45.762],[-120.211,45.726],[-120.283,45.722],[-120.405,45.699],[-120.484,45.694],[-120.559,45.738],[-120.635,45.746],[-120.689,45.716],[-120.857,45.672],[-120.897,45.643],[-120.943,45.656],[-121.065,45.653],[-121.134,45.61],[-121.184,45.607],[-121.216,45.671],[-121.338,45.705],[-121.403,45.693],[-121.464,45.701],[-121.532,45.727],[-121.632,45.704],[-121.737,45.694],[-121.812,45.707],[-121.866,45.693],[-121.909,45.655],[-122.103,45.583],[-122.185,45.577],[-122.268,45.544],[-122.332,45.548],[-122.379,45.576],[-122.44,45.564],[-122.48,45.58],[-122.645,45.61],[-122.763,45.656],[-122.774,45.699],[-122.76,45.735],[-122.795,45.81],[-122.785,45.868],[-122.81,45.912],[-122.813,45.961],[-122.878,46.031],[-122.903,46.083],[-123.115,46.186],[-123.165,46.189],[-123.28,46.145],[-123.37,46.146],[-123.431,46.182],[-123.427,46.229],[-123.474,46.268],[-123.549,46.259],[-123.671,46.267],[-123.682,46.296],[-123.725,46.302],[-123.761,46.275],[-123.808,46.283],[-123.876,46.24],[-123.908,46.246],[-123.983,46.309],[-124.019,46.316],[-124.044,46.276],[-124.08,46.267],[-124.059,46.387],[-124.055,46.493],[-124.07,46.635],[-124.023,46.582],[-124.03,46.497],[-124.016,46.379],[-123.955,46.379],[-123.951,46.411],[-123.987,46.445],[-123.987,46.497],[-123.944,46.466],[-123.894,46.537],[-123.962,46.637],[-123.922,46.673],[-123.833,46.718],[-123.894,46.75],[-123.915,46.727],[-123.98,46.725],[-123.966,46.705],[-124.023,46.709],[-124.095,46.747],[-124.098,46.794],[-124.138,46.905],[-124.109,46.912],[-124.088,46.868],[-124.048,46.894],[-123.861,46.948],[-123.897,46.972],[-124.019,46.991],[-124.027,47.03],[-124.123,47.042],[-124.152,47.021],[-124.123,46.944],[-124.181,46.926],[-124.17,46.959],[-124.184,47.136],[-124.235,47.287],[-124.321,47.356],[-124.353,47.533],[-124.371,47.6],[-124.425,47.739],[-124.475,47.77],[-124.49,47.817],[-124.54,47.837],[-124.558,47.863],[-124.626,47.888],[-124.669,47.983],[-124.698,48.069],[-124.694,48.115],[-124.734,48.163],[-124.691,48.213],[-124.658,48.331],[-124.726,48.371],[-124.716,48.39],[-124.655,48.391],[-124.511,48.344],[-124.396,48.289],[-124.36,48.288],[-124.271,48.254],[-124.249,48.264],[-124.102,48.217],[-124.106,48.2],[-123.98,48.165],[-123.779,48.155],[-123.704,48.167],[-123.592,48.135],[-123.56,48.151],[-123.524,48.136],[-123.438,48.142],[-123.395,48.114],[-123.248,48.116],[-123.133,48.177],[-123.144,48.156],[-123.065,48.12],[-123.039,48.081],[-122.978,48.096],[-122.917,48.092],[-122.928,48.064],[-122.878,48.047],[-122.874,47.996],[-122.838,48.002],[-122.828,48.047],[-122.878,48.076],[-122.878,48.111],[-122.835,48.135],[-122.76,48.143],[-122.749,48.117],[-122.803,48.088],[-122.767,48.045],[-122.742,48.05],[-122.734,48.091],[-122.699,48.103],[-122.67,48.017],[-122.724,48.008],[-122.684,47.972],[-122.655,47.905],[-122.609,47.887],[-122.637,47.866],[-122.695,47.868],[-122.688,47.832],[-122.749,47.801],[-122.781,47.704],[-122.831,47.696],[-122.792,47.793],[-122.813,47.807],[-122.882,47.721],[-122.896,47.675],[-122.971,47.615],[-123.108,47.458],[-123.154,47.356],[-123.111,47.362],[-123.029,47.351],[-122.986,47.374],[-122.91,47.389],[-122.9,47.422],[-123.057,47.368],[-123.118,47.392],[-122.968,47.586],[-122.856,47.649],[-122.752,47.673],[-122.742,47.736],[-122.684,47.799],[-122.573,47.857],[-122.605,47.941],[-122.526,47.906],[-122.476,47.746],[-122.555,47.746],[-122.544,47.711],[-122.505,47.699],[-122.519,47.651],[-122.494,47.635],[-122.494,47.589],[-122.544,47.557],[-122.548,47.524],[-122.494,47.51],[-122.53,47.469],[-122.551,47.394],[-122.537,47.376],[-122.573,47.327],[-122.548,47.285],[-122.602,47.217],[-122.699,47.284],[-122.67,47.367],[-122.727,47.331],[-122.749,47.277],[-122.641,47.205],[-122.677,47.192],[-122.673,47.15],[-122.713,47.128],[-122.77,47.167],[-122.842,47.258],[-122.799,47.289],[-122.795,47.342],[-122.821,47.363],[-122.821,47.32],[-122.864,47.271],[-122.838,47.209],[-122.86,47.167],[-122.813,47.179],[-122.774,47.123],[-122.677,47.104],[-122.637,47.136],[-122.637,47.164],[-122.591,47.178],[-122.562,47.246],[-122.526,47.291],[-122.533,47.317],[-122.444,47.267],[-122.408,47.289],[-122.422,47.32],[-122.325,47.349],[-122.325,47.392],[-122.354,47.441],[-122.383,47.451],[-122.361,47.481],[-122.397,47.515],[-122.422,47.576],[-122.343,47.609],[-122.429,47.659],[-122.372,47.729],[-122.393,47.807],[-122.34,47.847],[-122.307,47.949],[-122.228,47.971],[-122.232,48.03],[-122.282,48.05],[-122.365,48.124],[-122.361,48.187],[-122.397,48.229],[-122.451,48.233],[-122.44,48.212],[-122.48,48.188],[-122.444,48.13],[-122.379,48.088],[-122.375,48.057],[-122.469,48.13],[-122.512,48.134],[-122.537,48.184],[-122.53,48.25],[-122.465,48.27],[-122.408,48.252],[-122.372,48.288],[-122.408,48.326],[-122.508,48.365],[-122.555,48.406],[-122.551,48.44],[-122.655,48.411],[-122.681,48.44],[-122.666,48.478],[-122.713,48.464],[-122.702,48.497],[-122.616,48.521],[-122.569,48.508],[-122.537,48.466],[-122.469,48.472],[-122.505,48.565],[-122.444,48.57],[-122.426,48.6],[-122.501,48.656],[-122.519,48.713],[-122.49,48.751],[-122.537,48.776],[-122.598,48.771],[-122.637,48.736],[-122.605,48.698],[-122.673,48.733],[-122.645,48.782],[-122.681,48.803],[-122.713,48.791],[-122.716,48.847],[-122.792,48.893],[-122.752,48.911],[-122.77,48.942],[-122.817,48.956],[-122.76,49.002],[-122.099,49.002],[-121.751,48.997],[-121.23,49.002]]];

const buildWash=X=>{
 const T=X.THREE,S=X.S,g=X.g,M=X.M,box=X.box,cyl=X.cyl,L=X.L,proj=X.proj,c=X.c,K=WAK,SOL=X.sol,foot=X.foot;
 const loc=waWarp,A=WAA;
 const sea=(x,z)=>[A[0]+x,A[1]+z];
 const rnd=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(11);
 const items=[],sprites=[],flags=[];
 const mesh=(geo,mat,x,y,z,p)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
 const ball=(r,col,x,y,z,p)=>mesh(new T.SphereGeometry(r,14,10),M(col),x,y,z,p);
 const bm=col=>new T.MeshBasicMaterial({color:col});
 const soft=o=>{o.userData.nofoot=true;return o};
 const cone=(r,h,col,x,y,z,p,n=4)=>cyl(0,r,h,col,x,y,z,p,n,Math.PI/4);
 const FONT='700 46px "Helvetica Neue",Arial,sans-serif';
 // a sign that always faces the camera: name on top, a small line under it
 const sign=(t,sub,x,y,z,sc,p)=>{const cv=document.createElement('canvas');cv.width=480;cv.height=140;const a=cv.getContext('2d');a.textAlign='center';a.lineJoin='round';
  let fs=46;a.font='700 '+fs+'px sans-serif';while(a.measureText(t).width>440&&fs>24){fs-=2;a.font='700 '+fs+'px sans-serif'}
  a.lineWidth=9;a.strokeStyle='#000';a.strokeText(t,240,60);a.fillStyle='#fff';a.fillText(t,240,60);
  if(sub){a.font='bold 28px monospace';a.lineWidth=7;a.strokeText(sub,240,112);a.fillText(sub,240,112)}
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(12.5*sc,3.65*sc,1);s.position.set(x,y,z);s.renderOrder=10;p.add(s);return s};
 // big text lying on the ground, north up like a map
 const flat=(lines,x,z,w,h,alpha,col,p,y)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const a=cv.getContext('2d');a.textAlign='center';a.fillStyle=col||'#fff';a.globalAlpha=alpha;
  const n=lines.length;let fs=cv.height*.46;a.font='800 '+fs+'px sans-serif';while(a.measureText(lines[0]).width>480&&fs>10){fs-=3;a.font='800 '+fs+'px sans-serif'}a.fillText(lines[0],256,cv.height*(n>1?.55:.66));
  if(n>1){a.font='bold '+cv.height*.2+'px monospace';a.fillText(lines[1],256,cv.height*.9)}
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.3,z);(p||g).add(m);return m};
 // a flat board with words on it, standing up (the Pike Place sign)
 const board=(t,w,h,fg,bg,x,y,z,p)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const a=cv.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,256,cv.height);a.fillStyle=fg;a.textAlign='center';let fs=cv.height*.34;a.font='800 '+fs+'px sans-serif';
  const ls=t.split('|');ls.forEach((l,i)=>a.fillText(l,128,cv.height*(ls.length>1?.4+i*.4:.65)));
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),side:T.DoubleSide}));m.position.set(x,y,z);p.add(m);return m};
 const P2=r=>r.map(([lo,la])=>{const p=loc(lo,la);return new T.Vector2(p[0],-p[1])});
 const fill=(pts,y,arr,line)=>{const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])))),new T.MeshBasicMaterial({side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m);arr.push(m);
  if(line){const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p[0],y+.03,p[1]))),new T.LineBasicMaterial());g.add(l);L.dim.push(l)}return m};
 // ---- the land ----
 WAMAP.forEach(r=>{const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(P2(r))),new T.MeshBasicMaterial({side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.22;g.add(m);L.land.push(m);
  const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(r.map(([lo,la])=>{const p=loc(lo,la);return new T.Vector3(p[0],.26,p[1])})),new T.LineBasicMaterial());g.add(l);L.dim.push(l)});
 const inR=(lo,la,r)=>{let o=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>la)!==(e>la)&&lo<(d-a)*(la-b)/(e-b)+a)o=!o}return o};
 const onWA=(lo,la)=>WAMAP.some(r=>inR(lo,la,r));
 // lakes (water uses the same colour as the sea around the lens)
 const strip=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),m=mesh(new T.BoxGeometry(w,.05,len+w*.6),new T.MeshBasicMaterial(),(a[0]+b[0])/2,.245,(a[1]+b[1])/2,g);m.rotation.y=Math.atan2(dx,dz);L.ins.push(m)}};
 strip([[-120.45,47.83],[-120.3,47.9],[-120.15,47.88],[-120.05,47.85]].map(p=>loc(...p)),1.6);                            // Lake Chelan
 strip([[-118.98,47.96],[-118.7,48.05],[-118.4,48.2],[-118.2,48.45],[-118.15,48.8]].map(p=>loc(...p)),2);                // Lake Roosevelt
 // ---- the Seattle inset: a schematic city plate (not to scale) over the real map ----
 const PL=[-44,40,-40,34];
 const SOUND=[[-44,-40],[-30,-40],[-28,-32],[-24,-22],[-26,-10],[-24,0],[-28,10],[-30,20],[-34,28],[-36,34],[-44,34]],LAKEW=[[34,-40],[40,-40],[40,34],[36,34],[32,22],[34,6],[31,-8],[33,-20],[35,-32]];
 const plate=fill([[PL[0],PL[2]],[PL[1],PL[2]],[PL[1],PL[3]],[PL[0],PL[3]]].map(p=>sea(...p)),.26,L.land,true);
 const wat=(pts,y)=>fill(pts.map(p=>sea(...p)),y||.285,L.ins,false);
 wat(SOUND);                                                                                                                // Puget Sound and Elliott Bay
 wat([[-29,-30],[-8,-30],[-8,-26],[-29,-26]]);wat([[12,-30],[34,-34],[34,-30],[12,-26]]);                                       // the ship canal
 const lu=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;lu.push([2+Math.cos(a)*10,-27+Math.sin(a)*4.5])}wat(lu);                  // Lake Union
 wat(LAKEW);                                                                                                                 // Lake Washington
 flat(['Elliott Bay'],...sea(-38,-8),12,4,.55,'#fff',g,.3);flat(['Lake Union'],...sea(2,-27),11,3.4,.5,'#fff',g,.3);
 flat(['Seattle','not to scale'],...sea(0,39),30,10,.9,'#ffe27a',g,.3);
 // roads
 const road=new T.MeshLambertMaterial({color:0x8a909c}),roadSeg=[];
 const bar=(a,b,y,w,col)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),m=mesh(new T.BoxGeometry(w,.06,len+w*.7),col||road,(a[0]+b[0])/2,y,(a[1]+b[1])/2,g);m.rotation.y=Math.atan2(dx,dz);return m};
 const CITY={},NODE={PN:sea(10,PL[2]),PS:sea(10,PL[3]),PE:sea(PL[1],18)};
 WACITY.forEach(([n,tg,lo,la,ox,oz])=>{CITY[n]=loc(lo,la,ox,oz)});CITY.Seattle=A;CITY.Leavenworth=loc(-120.66,47.6);
 const pt=q=>typeof q==='string'?(NODE[q]||CITY[q]||(console.warn('road point?',q),[0,0])):loc(q[0],q[1]);
 WAROAD.forEach(r=>{const pts=r.map(pt);for(let i=0;i<pts.length-1;i++){bar(pts[i],pts[i+1],.255,2,road);roadSeg.push([pts[i],pts[i+1]])}});
 const nearRoad=(x,z,r)=>roadSeg.some(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r});
 const roadDist=(x,z)=>{let m=1e9;for(const[a,b]of roadSeg){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return m};
 // inset roads (I-5 straight through, I-90 east)
 [[[10,PL[2]],[10,PL[3]]],[[10,18],[PL[1],18]]].forEach(([a,b])=>bar(sea(...a),sea(...b),.3,2.4,road));
 // ---- the landmark models. every one is built around its own origin, roughly 8 to 12 units wide ----
 const mount=(m,h,r,snow,c1,c2)=>{snow=snow||.4;const a=h*(.7-snow),b=h*.3,s=h*snow;cyl(r*.62,r,a,c1||0x6f8f6a,0,a/2,0,m,12);cyl(r*.36,r*.62,b,c2||0x9aa79c,0,a+b/2,0,m,12);cyl(.15,r*.36,s,0xf4f6f8,0,a+b+s/2,0,m,12);return{r:r*.78}};
 const MODEL={
  needle:m=>{cyl(.5,1.1,9,0xe9ecef,0,4.5,0,m,12);cyl(1.2,.5,2.4,0xe9ecef,0,9.9,0,m,12);cyl(3.4,1.4,1.2,0xf2f2f2,0,11.5,0,m,20);cyl(3.7,3.4,.4,0xe0803a,0,12.3,0,m,20);cyl(1.8,3.2,.9,0xe9ecef,0,13,0,m,20);cyl(.05,.3,5.5,0xe9ecef,0,16,0,m,6);
   [0,1,2].forEach(i=>{const a=i*2.094;const l=cyl(.22,.3,9,0xd8dde2,Math.cos(a)*1.3,4.5,Math.sin(a)*1.3,m,6);l.rotation.z=Math.cos(a)*.12;l.rotation.x=-Math.sin(a)*.12});return{r:2}},
  market:m=>{box(10,2.4,4.6,0x8d4b3a,0,1.2,-.5,m);box(10.6,.3,5.2,0x4a5560,0,2.55,-.5,m);
   [0xd9534f,0xf0c24f,0x3d9c8f,0xd9534f,0xf0c24f].forEach((c,i)=>box(1.7,.18,1.3,c,-4+i*2,2,2.3,m));
   cyl(.12,.12,5.6,0x30343a,-4.9,2.8,3.4,m,6);board('PUBLIC|MARKET',5,1.8,'#ff4d4d','#15181d',-4.9,5.5,3.4,m);const clk=cyl(.8,.8,.2,0xfff2c0,-2.9,5.2,3.4,m,20);clk.rotation.x=Math.PI/2;
   [-2.4,.2,2.8].forEach(x=>box(1.5,.5,.9,0x6ab0e8,x,1.1,3.4,m));ball(.55,0xe58aa3,3.9,.6,3.4,m);return{solid:[[-5,5,-2.8,1.8]]}},
  wheel:m=>{const w=mesh(new T.TorusGeometry(5.4,.2,6,40),M(0xf4f4f4),0,6.2,0,m);for(let i=0;i<8;i++){const sp=box(.1,10.6,.1,0xdfe3e8,0,6.2,0,m);sp.rotation.z=i*Math.PI/8}
   for(let i=0;i<14;i++){const a=i/14*Math.PI*2;box(.8,.7,.6,[0x4da3d9,0xf4f4f4][i%2],Math.cos(a)*5.4,6.2+Math.sin(a)*5.4,0,m)}
   [-1.6,1.6].forEach(x=>{const l=box(.4,6.4,.4,0x9aa3ab,x,3.2,0,m);l.rotation.z=-x*.12});box(5,.5,2.2,0x777c84,0,.25,0,m);return{solid:[[-2.6,2.6,-1.1,1.1]]}},
  troll:m=>{box(5,8.5,3,0x9a9a94,0,4.25,-3,m);box(11,.7,3.4,0x9a9a94,0,8.6,-3,m);ball(2.2,0x7d8a74,0,1.8,-.4,m);ball(1.5,0x7d8a74,0,3.3,1.1,m);ball(.34,0xffffff,-.5,3.5,2.3,m);ball(.14,0x111111,-.5,3.5,2.6,m);ball(.34,0xffffff,.5,3.5,2.3,m);ball(.14,0x111111,.5,3.5,2.6,m);ball(.32,0x6f7c67,0,3.1,2.5,m);
   ball(1.1,0x7d8a74,3,1.2,1.6,m);box(1.8,.7,1,0x6bb6e8,3,2.2,2.7,m);box(1,.5,.9,0x6bb6e8,3,2.75,2.7,m);[-.7,.7].forEach(x=>ball(.25,0x1b1b1b,3+x,1.9,3.2,m))},
  gasworks:m=>{[[-2.5,-1,.7,7],[-.6,-1.6,.6,6],[1.4,-1,.7,7.4],[3.2,-1.6,.55,5.6]].forEach(([x,z,r,h])=>cyl(r,r,h,0x9b4a33,x,h/2,z,m,10));box(7.6,.35,.35,0x6f3a2c,.5,4.4,-1.3,m);box(.3,3,.3,0x6f3a2c,-1,2.2,.3,m);
   soft(cyl(1.5,5,1.6,0x6f8f4a,0,.8,4,m,16))},
  rainier:m=>mount(m,40,19,.45),baker:m=>mount(m,30,14,.42),
  sthelens:m=>{cyl(6,12,13,0x8a8a84,0,6.5,0,m,12);cyl(5.4,6,.7,0x4a4a46,0,13.2,0,m,12);[[0,16,0,1.6],[1.4,18.5,.6,2],[-1,21.5,0,2.4]].forEach(([x,y,z,r])=>{const b=ball(r,0xdedede,x,y,z,m);b.material.transparent=true;b.material.opacity=.7});return{r:9}},
  hoh:m=>{const T0=[[-4,-2],[3.5,-3],[-1.5,3],[4,3],[-4.5,3.5]];T0.forEach(([x,z])=>{cyl(.5,.8,9,0x6b4f2f,x,4.5,z,m,8);ball(3,0x2f7a3f,x,10.5,z,m);ball(2,0x5fae6a,x+.4,7,z,m)});
   for(let i=0;i<9;i++)soft(cone(.9,1.6,0x4fae5c,-6+i*1.5,.8,6+rnd()*1.5,m,5));return{solid:T0.map(([x,z])=>[x-1,x+1,z-1,z+1])}},
  falls:m=>{box(9,6,3.4,0x7d6a55,0,3,-2,m);box(1.8,5.6,.4,0xe6f6ff,1.4,3.2,-.2,m);soft(cyl(3.2,3.2,.12,0x4da3d9,1.4,.12,2.6,m,20));box(2.8,1.6,2.2,0xd9c9a2,-3,6.8,-2,m);cone(2.2,1.4,0x6b3a2a,-3,8.3,-2,m);return{solid:[[-4.5,4.5,-3.7,-.3]]}},
  bavaria:m=>{const H=[[-4.2,0,3.2,3,3.2,0xf0e6d2],[0,-1.4,3.6,3.6,3.4,0xe9d8b8],[4.2,0,3.2,2.8,3.2,0xf6dca8]];H.forEach(([x,z,w,h,d,c])=>{box(w,h,d,c,x,h/2,z,m);cone(w*.8,h*.9,0xb03a2e,x,h+h*.45,z,m);[-.9,.9].forEach(dx=>box(.12,h,.12,0x6b4a2f,x+dx,h/2,z+d/2+.02,m));box(w,.14,.14,0x6b4a2f,x,h*.55,z+d/2+.02,m)});
   box(1.4,7,1.4,0xf0e6d2,0,3.5,-4.3,m);cone(1.3,2.6,0x3a3f4a,0,8.3,-4.3,m);box(.9,.9,.1,0xfff2c0,0,5.8,-3.55,m);return{solid:H.map(([x,z,w,h,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]).concat([[-.7,.7,-5,-3.6]])}},
  dpbridge:m=>{box(21,.35,2.8,0xb8c0c8,0,3.2,0,m);[-5.2,5.2].forEach(x=>[-1.1,1.1].forEach(z=>{const a=mesh(new T.TorusGeometry(5,.22,6,18,Math.PI),M(0x8b97a3),x,3.2,z,m)}));
   [-10.5,0,10.5].forEach(x=>box(1.4,3.2,2.8,0x9aa3ab,x,1.6,0,m));for(let i=-9;i<=9;i+=1.5){const dx=i<0?i+5.2:i-5.2,q=25-dx*dx;if(Math.abs(i)<.8||Math.abs(Math.abs(i)-10.5)<.8||q<2)continue;const hh=Math.sqrt(q);[-1.1,1.1].forEach(z=>box(.08,hh,.08,0x8b97a3,i,3.2+hh/2,z,m))}
   flat(['Whidbey Island'],-7,-6,10,3,.6,'#fff',m,.5);return{solid:[[-11.2,-9.8,-1.4,1.4],[-.7,.7,-1.4,1.4],[9.8,11.2,-1.4,1.4]]}},
  spokane:m=>{box(2.4,9,2.4,0xa0442f,-4.5,4.5,0,m);cone(1.9,2.6,0x3a3f4a,-4.5,10.3,0,m);[[0,1.25,0],[Math.PI/2,0,1.25]].forEach(([r,z,x])=>{[-1,1].forEach(s=>{const f=box(1.4,1.4,.1,0xfff2c0,-4.5+(x?s*1.22:0),7.4,(z?s*1.22:0),m);if(x)f.rotation.y=Math.PI/2})});
   [[2,0],[5.8,-2.2],[5.8,2.2]].forEach(([x,z])=>cone(3,4.2,0xf6f6f6,x,2.1,z,m,6));box(1.5,.5,.9,0xd23a2e,-1,.5,5,m);box(.1,.8,1.1,0xd23a2e,-1.6,.9,5,m);return{solid:[[-5.7,-3.3,-1.2,1.2],[-1,9,-5,5]]}},
  dome:m=>{mesh(new T.SphereGeometry(7,26,12,0,Math.PI*2,0,Math.PI/2),M(0xb07a43),0,.4,0,m);cyl(7.1,7.1,.6,0x8a5e30,0,.3,0,m,26);for(let i=0;i<8;i++){const r=mesh(new T.TorusGeometry(6.9,.07,4,24,Math.PI),M(0x8a5e30),0,.4,0,m);r.rotation.y=i*Math.PI/8}return{r:7}},
  caphill:m=>{const C=[0xe53935,0xfb8c00,0xfdd835,0x43a047,0x1e88e5,0x8e24aa];C.forEach((c,i)=>box(.9,.1,8,c,-2.25+i*.9,.12,0,m));
   box(4.2,6.5,4,0xc9a27e,-6,3.25,-4,m);box(4.2,9,4,0x8a6f9e,6.5,4.5,-4,m);box(4,5,4,0xd98e6a,-6,2.5,5,m);
   [[-6,-4],[6.5,-4],[-6,5]].forEach(([x,z])=>[0,1,2].forEach(k=>box(.9,.9,.1,0xfff3b0,x-1+k*1,2.4+(z<0?1.8:0),z+2.05,m)));
   cyl(.15,.15,3,0x333333,3.2,1.5,3,m,6);ball(.5,0xffffff,3.2,3.2,3,m);
   [[3.5,7],[6.5,5.5],[-1,8]].forEach(([x,z])=>{cyl(.3,.4,2.4,0x6b4f2f,x,1.2,z,m,6);ball(1.4,0x4fae5c,x,3.3,z,m)});
   return{solid:[[-8.1,-3.9,-6,-2],[4.4,8.6,-6,-2],[-8,-4,3,7]]}},
  granite:m=>{[[-4,-2,5,3,18],[1,-3,4,2.6,22],[5,1,3.4,2.2,15],[-2,3,3,2,13],[7,-4,3,2,12]].forEach(([x,z,w0,r,h])=>{const c=cone(r*1.3,h,0x9a9a96,x,h/2,z,m,5);if(c&&c.rotation)c.rotation.y=x});
   cone(1.6,5,0xf4f4f4,1,19.5,-3,m,5);
   soft(cyl(3.4,3.4,.12,0x4da3d9,-1.5,.2,7.5,m,20));
   [[-6,6],[-4.5,8.5],[3.5,7],[5,5],[-7.5,2]].forEach(([x,z])=>{cyl(.25,.3,2,0x6b4f2f,x,1,z,m,6);cone(1.2,3.4,0xe8b04a,x,3.6,z,m,8)});
   return{solid:[[-7,-1,-4.5,-1],[-1.5,3.5,-5.5,-.5],[2.5,7.5,-1,3.2],[-4.2,.2,.8,5],[5,9,-6,-2]]}},
  spires:m=>{[[-5,-1,16,3.2],[0,-4,22,3.8],[5,0,17,3],[-1,3,12,2.6],[8,-4,13,2.6]].forEach(([x,z,h,r])=>{cone(r,h,0x7e8791,x,h/2,z,m,5);cone(r*.55,h*.3,0xf4f4f4,x,h*.86,z,m,5)});
   soft(cyl(3.2,3.2,.12,0x4da3d9,-2,.2,7,m,20));
   [[-6,5],[3,8],[6,6],[-5,9]].forEach(([x,z])=>{cyl(.25,.3,2,0x6b4f2f,x,1,z,m,6);cone(1.3,3.6,0x2f7a3f,x,3.8,z,m,8)});
   return{solid:[[-8,-2,-4,2],[-3,3,-7,-1],[2.5,7.5,-3,3],[-3.6,.6,1.2,5],[5.5,10.5,-6.5,-1.5]]}}};
 // ---- place the landmarks: model + ring + sign ----
 // The models are built first at the origin, then each one is dropped where it fits: at its real location if that is clear, otherwise the nearest clear spot (off the roads, clear of the other landmarks and of the inset).
 const insetBox=(x,z,e)=>x>A[0]+PL[0]-e&&x<A[0]+PL[1]+e&&z>A[1]+PL[2]-e&&z<A[1]+PL[3]+e;
 const spot=(p,ext)=>{const ok=q=>Math.hypot(q[0],q[1])>ext+17&&roadDist(q[0],q[1])>ext+2.4&&!insetBox(q[0],q[1],ext+3)&&Math.hypot(q[0],q[1])<WAR-ext-8&&items.every(o=>Math.hypot(q[0]-o.p[0],q[1]-o.p[1])>o.ext+ext+2)&&SOL.every(o=>!o.big||Math.hypot(q[0]-o.x,q[1]-o.z)>o.r+ext+2);
  if(ok(p))return p;for(const rad of[5,8,11,14,18,22,27,33,40,48])for(let a=0;a<16;a++){const q=[p[0]+Math.cos(a*.3927)*rad,p[1]+Math.sin(a*.3927)*rad];if(ok(q))return q}return p};
 WAL.forEach(([k,mod,lo,la,ox,oz,name,col,ly])=>{const inset=lo===null,m=new T.Group();g.add(m);
  const ring=new T.Mesh(new T.RingGeometry(4.2,5,40),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.12;m.add(ring);
  const res=MODEL[mod](m)||{};let rects=[];
  if(res.solid)rects=res.solid;else if(res.r){const r=res.r;rects=[[-r,r,-r,r]]}else{const f=foot(m);if(f)rects=[f]}
  const rc=rects.length?[Math.min(...rects.map(r=>r[0])),Math.max(...rects.map(r=>r[1])),Math.min(...rects.map(r=>r[2])),Math.max(...rects.map(r=>r[3]))]:[-1,1,-1,1],ext=Math.max(...rc.map(Math.abs));
  let p=inset?sea(ox,oz):loc(lo,la,ox,oz);
  if(!inset)p=spot(p,ext);
  m.position.set(p[0],inset?.32:.15,p[1]);
  if(res.r)SOL.push({x:p[0],z:p[1],r:res.r,big:mod==='rainier'||mod==='baker'||mod==='sthelens'?1:0});else rects.forEach(([x0,x1,z0,z1])=>SOL.push({x0:p[0]+x0,x1:p[0]+x1,z0:p[1]+z0,z1:p[1]+z1}));
  const s=sign(name,'',0,ly,0,1,m);items.push({k,p,ring,s,m,rc,ext})});
 // ---- cities: a sign that shows up as you get close ----
 WACITY.forEach(([n,tg,lo,la,ox,oz])=>{const p=CITY[n];mesh(new T.CylinderGeometry(1.1,1.1,.4,14),M(0xff5d8f),p[0],.45,p[1],g);sprites.push({s:sign(n,tg,p[0],4.2,p[1],.72,g),p,r:62})});
 sprites.push({s:sign('Seattle','Emerald City',A[0],5,A[1]-6,1.2,g),p:A,r:90});
 // ---- ground names ----
 WAREG.forEach(([n,lo,la])=>{const p=loc(lo,la);flat([n],p[0],p[1],44,10,.26)});
 WASEAW.forEach(([n,lo,la])=>{const p=loc(lo,la);flat([n],p[0],p[1],34,9,.4)});
 // ---- mountains: they block the car. A cone is dropped where a road crosses the range, which is how the passes stay open. ----
 const peaks=[];
 const cone3=(x,z,h,r,snow,col)=>{cyl(r*.1,r,h*.72,col||0x6f8f6a,x,h*.36+.2,z,g,9);if(snow)cyl(.1,r*.5,h*.32,0xf4f6f8,x,h*.72+h*.16+.2,z,g,9)};
 WAPEAK.forEach(([lo,la,h,r,sn,nm,ox,oz])=>{const p=spot(loc(lo,la,ox,oz),r*.55);cone3(p[0],p[1],h,r,sn,0x6f8f6a);SOL.push({x:p[0],z:p[1],r:r*.55,big:1});sprites.push({s:sign(nm,'',p[0],h+4,p[1],.8,g),p,r:48})});
 const farFromItems=(p,rr)=>items.every(i=>Math.hypot(p[0]-i.p[0],p[1]-i.p[1])>Math.max(...i.rc.map(Math.abs))+rr+1.5)&&SOL.every(o=>!o.big||Math.hypot(p[0]-o.x,p[1]-o.z)>o.r+rr+.5);
 const ridge=(pts,h0,r0)=>pts.forEach(([lo,la],i)=>{const p=loc(lo,la),h=h0+(i*37%5),r=r0+(i*13%3);if(Math.hypot(p[0],p[1])<r*.62+13||nearRoad(p[0],p[1],r*.62+2.4)||!farFromItems(p,r*.62))return;if(i%5===2)cone3(p[0],p[1],h,r,1,0x6f8f6a);else cone3(p[0],p[1],h*.85,r,0,0x6f8f6a);SOL.push({x:p[0],z:p[1],r:r*.62})});
 // densify the crest so the line of cones has no gaps wider than the car
 const dense=pts=>{const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.round(Math.hypot((b[0]-a[0])*2.6*K,(b[1]-a[1])*3.2*K)/6.5));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(pts[pts.length-1]);return o};
 ridge(dense(WACREST),12,8);ridge(WAOLY,10,8);
 // named volcano pins and parks use the lens too (see PINS in content.js), so there is nothing else to place here
 // ---- the welcome pad: arriving anywhere in the state puts you near the middle of the lens ----
 const flagTex=()=>{const cv=document.createElement('canvas');cv.width=360;cv.height=240;const a=cv.getContext('2d');a.fillStyle='#0b4a2c';a.fillRect(0,0,360,240);a.fillStyle='#e0b13f';a.beginPath();a.arc(180,120,74,0,7);a.fill();a.fillStyle='#173a2a';a.beginPath();a.arc(180,120,56,0,7);a.fill();a.fillStyle='#e0b13f';a.font='700 28px sans-serif';a.textAlign='center';a.fillText('WASHINGTON',180,130);return new T.CanvasTexture(cv)};
 let FT=null;
 const flag=(x,z,h,p)=>{FT=FT||flagTex();cyl(.1,.12,h,0xe8e8ee,x,h/2,z,p,8);const f=new T.Mesh(new T.PlaneGeometry(4.2,2.8),new T.MeshBasicMaterial({map:FT,side:T.DoubleSide}));f.position.set(2.1,h-1.5,0);const gp=new T.Group();gp.position.set(x,0,z);gp.add(f);p.add(gp);ball(.2,0xe0b13f,x,h+.1,z,p);flags.push(gp)};
 const wp=new T.Group();wp.position.set(0,.15,0);g.add(wp);flat(['Welcome to Washington','The Evergreen State'],0,-9,34,12,.95,'#ffe27a',wp);[-12,12].forEach(x=>flag(x,0,9,wp));sign('Washington','The Evergreen State',0,15,-12,1.7,wp);
 // ---- fir trees, thick in the wet west and thin in the dry east ----
 const keep=[...items.map(i=>i.p),...Object.values(CITY),[0,-6]],N=420,im=new T.InstancedMesh(new T.ConeGeometry(.6,2.2,6),new T.MeshLambertMaterial({color:0xffffff}),N),d=new T.Object3D(),greens=[0x2f7a4f,0x3f8f5a,0x2a6b46,0x4a9a62];let n=0;
 for(let tries=0;tries<9000&&n<N;tries++){const lo=-124.7+rnd()*7.8,la=45.6+rnd()*3.4;if(!onWA(lo,la))continue;if(lo>-120.6&&rnd()>.25)continue;const p=loc(lo,la);
  if(p[0]>A[0]+PL[0]-3&&p[0]<A[0]+PL[1]+3&&p[1]>A[1]+PL[2]-3&&p[1]<A[1]+PL[3]+3)continue;
  if(keep.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<(q===keep[keep.length-1]?12:10))||nearRoad(p[0],p[1],2.8))continue;
  if(SOL.some(s=>s.r!==undefined?Math.hypot(p[0]-s.x,p[1]-s.z)<s.r+1.5:p[0]>s.x0-1.5&&p[0]<s.x1+1.5&&p[1]>s.z0-1.5&&p[1]<s.z1+1.5))continue;
  const sc=.6+rnd()*.6;d.position.set(p[0],.22+sc,p[1]);d.scale.setScalar(sc);d.updateMatrix();im.setMatrixAt(n,d.matrix);im.setColorAt(n,new T.Color(greens[n%4]));n++}
 im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;g.add(im);
 // ---- city blocks on the inset: towers downtown, low blocks elsewhere. They block the car; the streets between them stay open. ----
 const wet=(x,z)=>{const pi=r=>{let o=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[dd,e]=r[j];if((b>z)!==(e>z)&&x<(dd-a)*(z-b)/(e-b)+a)o=!o}return o};
  return pi(SOUND)||pi(LAKEW)||(Math.pow((x-2)/12,2)+Math.pow((z+27)/6,2)<1)||(z>-32&&z<-23&&x>-32&&x<36)};
 const keepS=[...WAL.filter(l=>l[2]===null).map(l=>[l[4],l[5]]),...Object.values(WASEAPOS)];
 const pal=[0xb9c0c9,0xa9b3be,0xc9b9a6,0xd7cfc2,0x9fb0c2,0xcdbfae];
 for(let ix=0;ix<8;ix++)for(let iz=0;iz<10;iz++){const x=-26+ix*10.6+3,z=-30+iz*8.6+4;
  if(x-4<PL[0]+1||x+4>PL[1]-1||z-4<PL[2]+1||z+4>PL[3]-1)continue;
  if(wet(x-4,z-4)||wet(x+4,z+4)||wet(x-4,z+4)||wet(x+4,z-4)||wet(x,z))continue;if(Math.abs(x-10)<5.5)continue;if(z>14&&z<22&&x>10)continue;
  if(keepS.some(q=>Math.hypot(q[0]-x,q[1]-z)<10))continue;
  const down=Math.abs(x)<18&&z>-12&&z<34,h=down?5+rnd()*11:2+rnd()*3.5,w=5+rnd()*1.4,dd=5+rnd()*1.4,p=sea(x,z),col=pal[(ix*3+iz*5)%pal.length];
  const b=box(w,h,dd,col,p[0],.3+h/2,p[1],g);if(down&&h>9)box(w*.6,h*.14,dd*.6,0x7e8b99,p[0],.3+h+h*.07,p[1],g);SOL.push({x0:p[0]-w/2,x1:p[0]+w/2,z0:p[1]-dd/2,z1:p[1]+dd/2})}
 return{items,A,roads:roadSeg,
  update:(x,z,t,s)=>{const lx=x-c[0],lz=z-c[1];for(const i of items)i.s.visible=s>.5&&Math.hypot(lx-i.p[0],lz-i.p[1])<52;for(const q of sprites)q.s.visible=s>.5&&Math.hypot(lx-q.p[0],lz-q.p[1])<q.r;
   flags.forEach((f,i)=>f.rotation.y=Math.sin(t/420+i)*.22)},
  hit:(x,z)=>{for(const i of items){const lx=x-c[0]-i.p[0],lz=z-c[1]-i.p[1];if(Math.hypot(lx,lz)<6.5)return i.k;const dx=Math.max(i.rc[0]-lx,0,lx-i.rc[1]),dz=Math.max(i.rc[2]-lz,0,lz-i.rc[3]);if(Math.hypot(dx,dz)<3.6)return i.k}return null},
  pulse:(t,cur)=>{for(const i of items)i.ring.scale.setScalar(1+.06*Math.sin(t/250)*(i.k===cur?2:1))},
  pos:k=>{const i=items.find(v=>v.k===k);return i?{p:[c[0]+i.p[0],c[1]+i.p[1]],rc:i.rc}:null}}};
