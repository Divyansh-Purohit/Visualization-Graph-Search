// Interactive widgets. Each takes the container div; labels are plain English (understood in both versions).
const WIDGETS = {};
function el(tag, attrs, html){const e=document.createElement(tag);Object.assign(e,attrs||{});if(html!==undefined)e.innerHTML=html;return e;}
function slider(w,label,min,max,step,val,fmt){
  const wrap=el('div',{className:'row'});const lab=el('label',{},'');const inp=el('input',{type:'range',min,max,step,value:val});
  wrap.append(lab);w.append(wrap);w.append(inp);
  const upd=()=>{lab.innerHTML=label+': <b>'+(fmt?fmt(+inp.value):inp.value)+'</b>';};
  inp.addEventListener('input',upd);upd();return inp;}
function isa(hft){const h=hft*0.3048;let T,p;
  if(h<=11000){T=288.15-0.0065*h;p=101325*Math.pow(T/288.15,5.25588);}
  else{T=216.65;p=22632.06*Math.exp(-(h-11000)/6341.62);}
  const rho=p/(287.05*T);return{T,p,rho,sigma:rho/1.225,a:Math.sqrt(1.4*287.05*T)*1.94384};}
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e;}

/* ISA atmosphere + airspeeds (Ch 2) */
WIDGETS.isa=function(w){
  w.append(el('div',{className:'wt'},'🌍 ISA calculator: move the altitude slider'));
  const alt=slider(w,'Altitude',0,50000,500,0,v=>v.toLocaleString()+' ft');
  const eas=slider(w,'Indicated / Equivalent airspeed (EAS)',100,350,5,250,v=>v+' kt');
  const out=el('div',{className:'out'});w.append(out);
  const bars=el('div');w.append(bars);
  function upd(){const s=isa(+alt.value);const tas=(+eas.value)/Math.sqrt(s.sigma);
    out.innerHTML=`Temperature: <b>${(s.T-273.15).toFixed(1)} °C</b> &nbsp;|&nbsp; Pressure: <b>${(s.p/100).toFixed(1)} hPa</b> &nbsp;|&nbsp; Density ρ: <b>${s.rho.toFixed(3)} kg/m³</b> &nbsp;|&nbsp; σ = <b>${s.sigma.toFixed(2)}</b><br>
    Speed of sound: <b>${s.a.toFixed(0)} kt</b> &nbsp;|&nbsp; TAS for ${eas.value} kt EAS: <b>${tas.toFixed(0)} kt</b> &nbsp;|&nbsp; Mach: <b>${(tas/s.a).toFixed(2)}</b>`;
    const mk=(name,frac,col)=>`<div style="display:flex;gap:8px;align-items:center;font-size:.8rem;margin:3px 0"><span style="width:90px">${name}</span><span style="flex:1;background:var(--line);border-radius:4px;height:10px"><i style="display:block;height:10px;border-radius:4px;width:${Math.max(0,Math.min(1,frac))*100}%;background:${col}"></i></span></div>`;
    bars.innerHTML=mk('Density',s.sigma,'var(--svg-blue)')+mk('Pressure',s.p/101325,'var(--svg-green)')+mk('TAS ÷ 900 kt',tas/900,'var(--svg-red)');}
  alt.addEventListener('input',upd);eas.addEventListener('input',upd);upd();};

const AF="1.0002,0.0016 0.9987,0.002 0.9942,0.0034 0.9867,0.0058 0.9763,0.009 0.9629,0.0129 0.9468,0.0177 0.9279,0.0231 0.9064,0.029 0.8824,0.0354 0.8561,0.0422 0.8275,0.0491 0.7968,0.0563 0.7643,0.0634 0.7301,0.0705 0.6944,0.0773 0.6574,0.0839 0.6194,0.09 0.5806,0.0957 0.5412,0.1007 0.5015,0.105 0.4617,0.1086 0.4221,0.1114 0.3827,0.1132 0.3435,0.1137 0.3052,0.1128 0.2683,0.1106 0.2328,0.1071 0.1991,0.1024 0.1675,0.0966 0.1381,0.0898 0.1112,0.0821 0.0868,0.0737 0.0653,0.0648 0.0467,0.0556 0.031,0.0461 0.0185,0.0366 0.0091,0.0271 0.0029,0.0178 -0.0001,0.0087 0.0,0.0 0.0032,-0.0081 0.0094,-0.0153 0.0185,-0.0217 0.0304,-0.0271 0.0451,-0.0316 0.0623,-0.0353 0.0821,-0.0381 0.1042,-0.0401 0.1284,-0.0413 0.1548,-0.0419 0.1831,-0.0418 0.2131,-0.0412 0.2447,-0.0401 0.2777,-0.0387 0.3121,-0.037 0.3475,-0.0352 0.3839,-0.0333 0.4214,-0.0315 0.4598,-0.0295 0.4985,-0.0273 0.5373,-0.025 0.5759,-0.0227 0.6141,-0.0205 0.6516,-0.0183 0.6883,-0.0162 0.7239,-0.0142 0.7582,-0.0124 0.791,-0.0107 0.822,-0.0092 0.851,-0.0079 0.878,-0.0066 0.9026,-0.0056 0.9247,-0.0046 0.9442,-0.0038 0.9609,-0.0031 0.9748,-0.0026 0.9857,-0.0021 0.9935,-0.0018 0.9982,-0.0016 0.9998,-0.0016".split(' ').map(p=>p.split(',').map(Number));
function afPath(x0,y0,c,deg){const a=deg*Math.PI/180;return 'M'+AF.map(([x,y])=>{const X=x*c,Y=-y*c;return (x0+X*Math.cos(a)-Y*Math.sin(a)).toFixed(1)+','+(y0+X*Math.sin(a)+Y*Math.cos(a)).toFixed(1);}).join(' L')+' Z';}
function arrow(g,x1,y1,x2,y2,cls,mk,w){g.appendChild(svgEl('line',{x1,y1,x2,y2,class:'sk '+cls,'stroke-width':w||3,'marker-end':'url(#'+mk+')'}));}
function txt(g,x,y,s,cls,size){const t=svgEl('text',{x,y,class:cls||'t','font-size':size||12});t.textContent=s;g.appendChild(t);return t;}

/* Continuity + Bernoulli venturi (Ch 3) */
WIDGETS.venturi=function(w){
  w.append(el('div',{className:'wt'},'🌀 Venturi tube: squeeze the middle of the tube'));
  const s=slider(w,'Throat area (percent of inlet)',30,100,1,50,v=>v+'%');
  const svg=svgEl('svg',{viewBox:'0 0 560 190'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){const r=+s.value/100;const h=60,hm=h*r;svg.innerHTML='';
    const wall=(sg)=>`M20,${95+sg*h} L180,${95+sg*h} C230,${95+sg*h} 230,${95+sg*hm} 280,${95+sg*hm} C330,${95+sg*hm} 330,${95+sg*h} 380,${95+sg*h} L540,${95+sg*h}`;
    svg.appendChild(svgEl('path',{d:wall(-1),class:'sk nf'}));svg.appendChild(svgEl('path',{d:wall(1),class:'sk nf'}));
    for(let k=-2;k<=2;k++){const y=95+k*h/3, ym=95+k*hm/3;
      svg.appendChild(svgEl('path',{d:`M25,${y} L180,${y} C230,${y} 230,${ym} 280,${ym} C330,${ym} 330,${y} 380,${y} L535,${y}`,class:'sk nf sb thin'}));}
    const V2=100/r,q2=1/(r*r);const p1=1013.25,P0=p1+16.56,p2=P0-16.56*q2;
    arrow(svg,60,178,110,178,'sb','aB',2);arrow(svg,250,178,250+Math.min(50/r,200),178,'sr','aR',2);
    out.innerHTML=`Inlet: speed <b>100 kt</b>, static pressure <b>${p1.toFixed(2)} hPa</b> → Throat: speed <b>${V2.toFixed(0)} kt</b>, static pressure <b>${p2.toFixed(2)} hPa</b><br>Dynamic pressure at the throat is <b>${q2.toFixed(1)}×</b> the inlet value. Static + dynamic stays constant (${P0.toFixed(2)} hPa).`;}
  s.addEventListener('input',upd);upd();};

/* Aerofoil angle of attack: lift, drag, CP, stall (Ch 4/5/7) */
function clOf(a){if(a<=16) return 0.09*(a+4); const peak=1.8; return Math.max(0.7,peak-0.06*(a-16)*(a-16)-0.05*(a-16));}
function cdOf(a){const cl=clOf(a);return 0.008+0.045*cl*cl+(a>16?0.035*(a-16):0);}
WIDGETS.aoa=function(w){
  w.append(el('div',{className:'wt'},'✈️ Angle of attack: tilt the wing and watch lift, drag and the centre of pressure'));
  const s=slider(w,'Angle of attack α',-6,22,0.5,4,v=>v+'°');
  const sp=slider(w,'Airspeed (IAS)',60,200,5,120,v=>v+' kt');
  const svg=svgEl('svg',{viewBox:'0 0 560 260'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){const a=+s.value,v=+sp.value;svg.innerHTML='';const x0=130,y0=150,c=300;
    const q=(v/120)**2;const cl=clOf(a),L=cl*q,D=cdOf(a)*q;const stalled=a>16;
    for(let k=0;k<5;k++){const y=40+k*50;const up=y<y0;const bump=(up?-1:1)*Math.max(0,30-Math.abs(y-y0)*0.3)*(a+4)/14;
      const sep=stalled&&up&&y>60;
      svg.appendChild(svgEl('path',{d:sep?`M10,${y} C120,${y} 150,${y+bump} 250,${y+bump-10} q30,-15 50,5 q20,20 40,-5 q20,-20 40,5 L550,${y+5}`:`M10,${y} C120,${y} 200,${y+bump} 300,${y+bump*0.6} S480,${y} 550,${y}`,class:'sk nf thin '+(sep?'sr':'sgr')}));}
    svg.appendChild(svgEl('path',{d:afPath(x0,y0,c,a),class:'fl sk'}));
    const cpFrac=stalled?Math.min(0.45,0.25+0.04*(a-16)):Math.max(0.24,0.55-0.0155*(a+4)*1.0);
    const r=a*Math.PI/180;const cx=x0+cpFrac*c*Math.cos(r),cy=y0+cpFrac*c*Math.sin(r);
    if(L>0.02)arrow(svg,cx,cy,cx,cy-Math.min(130,L*75),'sg','aG',3.5);
    arrow(svg,cx,cy,cx+Math.min(200,Math.max(6,D*500)),cy,'so','aO',3.5);
    svg.appendChild(svgEl('circle',{cx,cy,r:5,class:'fk'}));txt(svg,cx+8,cy+22,'CP');
    arrow(svg,10,250,90,250,'sb','aB',2);txt(svg,96,254,'relative airflow','tb');
    const ld=cl/cdOf(a);
    out.innerHTML=`C<sub>L</sub> ≈ <b>${cl.toFixed(2)}</b> | C<sub>D</sub> ≈ <b>${cdOf(a).toFixed(3)}</b> | L/D ≈ <b>${ld.toFixed(1)}</b> | CP at about <b>${(cpFrac*100).toFixed(0)}%</b> of chord | Lift ∝ C<sub>L</sub> × IAS²`+
    (Math.abs(a+4)<0.3?'<br>At about −4° this cambered wing makes <b>zero lift</b>.':'')+
    (stalled?'<br><b style="color:var(--warn)">STALLED</b>: the airflow has separated from the top surface, lift has dropped and drag has jumped.':(a>=14?'<br>Close to the critical angle (about 16°). CP is at its most forward point.':''));}
  s.addEventListener('input',upd);sp.addEventListener('input',upd);upd();};

/* Lift equation: weight + IAS -> CL, alpha, stall speed (Ch 5/7) */
function plotAxes(svg,x0,y0,w,h,xl,yl){svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+w,y2:y0,class:'sk thin','marker-end':'url(#aK)'}));
  svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y0-h,class:'sk thin','marker-end':'url(#aK)'}));
  txt(svg,x0+w-90,y0+18,xl);txt(svg,x0+6,y0-h+4,yl);}
WIDGETS.lifteq=function(w){
  w.append(el('div',{className:'wt'},'🧮 Lift equation L = ½ρV²·Cₗ·S : a 60-tonne jet, wing area 105 m², CₗMAX 1.53'.replace('ₗ','L').replace('ₗ','L')));
  const m=slider(w,'Mass',40000,80000,1000,60000,v=>(v/1000)+' t');
  const ias=slider(w,'IAS (EAS)',100,350,5,200,v=>v+' kt');
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const S=105,CLM=1.532,slope=CLM/16;
  function upd(){const W=+m.value*9.81,V=+ias.value*0.5144;const q=0.5*1.225*V*V;const cl=W/(q*S);const a=cl/slope;
    const vs=Math.sqrt(2*W/(1.225*S*CLM))/0.5144;svg.innerHTML='';
    const X=a2=>60+a2*22, Y=c=>200-c*110;plotAxes(svg,60,200,470,190,'angle of attack (°)','C_L');
    let d='M'+X(0)+','+Y(0);for(let t=0;t<=16;t+=0.5)d+=' L'+X(t)+','+Y(slope*t);for(let t=16.5;t<=20;t+=0.5)d+=' L'+X(t)+','+Y(CLM-0.03*(t-16)**2);
    svg.appendChild(svgEl('path',{d,class:'sk nf sb'}));
    for(const t of [4,8,12,16]){svg.appendChild(svgEl('line',{x1:X(t),y1:200,x2:X(t),y2:204,class:'sk thin'}));txt(svg,X(t)-6,216,String(t),'t',11);}
    svg.appendChild(svgEl('line',{x1:60,y1:Y(CLM),x2:X(16),y2:Y(CLM),class:'sk thin dash sgr'}));txt(svg,X(16)+6,Y(CLM)+4,'C_L MAX (stall)','tr',11);
    if(cl<=CLM){svg.appendChild(svgEl('circle',{cx:X(a),cy:Y(cl),r:7,class:'fr'}));}
    out.innerHTML=(cl<=CLM?`Needed C<sub>L</sub> = <b>${cl.toFixed(3)}</b> → angle of attack ≈ <b>${a.toFixed(1)}°</b>`:`<b style="color:var(--warn)">Too slow!</b> Needed C<sub>L</sub> ${cl.toFixed(2)} is more than C<sub>L MAX</sub>: the wing cannot hold this weight up. It would stall.`)+
      ` | Stall speed at this mass: <b>${vs.toFixed(0)} kt</b> IAS<br>Lift needed = weight = <b>${Math.round(W).toLocaleString()} N</b>. Try doubling the speed: C<sub>L</sub> drops to one quarter. Altitude does not change these IAS numbers.`;}
  m.addEventListener('input',upd);ias.addEventListener('input',upd);upd();};

/* Ground effect (Ch 5) */
WIDGETS.ground=function(w){
  w.append(el('div',{className:'wt'},'🛬 Ground effect: bring the wing close to the runway (wingspan 40 m)'));
  const h=slider(w,'Wing height above ground',2,44,1,30,v=>v+' m ('+(v/40).toFixed(2)+' × span)');
  const svg=svgEl('svg',{viewBox:'0 0 560 170'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const pts=[[0.05,62],[0.1,47.6],[0.25,23.5],[0.5,7],[1.0,1.4],[1.1,1.1]];
  function red(r){if(r<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(r<=pts[i][0]){const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(r-a)/(c-a);}return 1;}
  function upd(){const hh=+h.value,r=hh/40,p=red(r);svg.innerHTML='';
    svg.appendChild(svgEl('rect',{x:0,y:150,width:560,height:20,class:'fl'}));
    const y=150-hh*3;svg.appendChild(svgEl('line',{x1:180,y1:y,x2:380,y2:y,class:'sk thick'}));svg.appendChild(svgEl('ellipse',{cx:280,cy:y,rx:14,ry:8,class:'fl sk'}));
    const s=Math.max(6,24*(1-p/100));
    for(const cx of [180,380]){svg.appendChild(svgEl('circle',{cx,cy:y+s*0.6,r:s,class:'nf sk sb'}));}
    out.innerHTML=`Induced drag reduced by about <b>${p.toFixed(1)}%</b>. ${r<0.5?'Within half a span: the vortices are squashed, downwash drops, effective angle of attack rises → more lift, less induced drag ("floating").':'Far from the ground: almost no effect.'}`;}
  h.addEventListener('input',upd);upd();};

/* Wake vortex strength (Ch 5) */
WIDGETS.wake=function(w){
  w.append(el('div',{className:'wt'},'🌪️ Wake vortex strength: change the generating aircraft'));
  const m=slider(w,'Weight',20,400,10,200,v=>v+' t');
  const v=slider(w,'Airspeed',120,300,10,160,v=>v+' kt');
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox" id="wkclean" checked> Clean configuration (flaps up)</label>';w.append(row);
  const cb=row.querySelector('input');const svg=svgEl('svg',{viewBox:'0 0 560 120'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){const s=(+m.value/200)*(160/+v.value)*(cb.checked?1:0.8);svg.innerHTML='';
    const r=Math.min(55,14+s*22);for(const cx of [150,410]){for(let k=1;k<=3;k++)svg.appendChild(svgEl('circle',{cx,cy:60,r:r*k/3,class:'nf sk sr'+(k<3?' thin':'')}));}
    svg.appendChild(svgEl('line',{x1:150,y1:60,x2:410,y2:60,class:'sk thin dash sgr'}));txt(svg,215,110,'about ¾ of the wingspan apart','tm',11);
    out.innerHTML=`Relative vortex strength: <b>${s.toFixed(2)}×</b> (heavier, slower and clean = stronger). They sink 500–1000 ft below the flight path and can last up to ~9 NM behind a big aircraft.`;}
  [m,v].forEach(x=>x.addEventListener('input',upd));cb.addEventListener('change',upd);upd();};

/* Total drag curve: parasite + induced, VMD, speed stability, power required (Ch 6/12) */
WIDGETS.drag=function(w){
  w.append(el('div',{className:'wt'},'📉 Drag curve: move the speed, change weight and configuration'));
  const v=slider(w,'IAS',100,400,5,250,x=>x+' kt');
  const m=slider(w,'Weight (relative)',60,130,5,100,x=>x+'%');
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox"> Gear + flaps down (more parasite area)</label><label><input type="checkbox"> Show power required (drag × TAS)</label>';w.append(row);
  const [cg,cp]=row.querySelectorAll('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 260'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const wt=+m.value/100,cfg=cg.checked?1.8:1;const a=cfg*1e-4,b=wt*wt*1.6e5;
    const Dp=V=>a*V*V,Di=V=>b/(V*V),D=V=>Dp(V)+Di(V);const vmd=Math.pow(b/a,0.25);
    const X=V=>50+(V-100)*1.6,Y=d=>230-d*9;
    plotAxes(svg,50,230,500,220,'IAS (kt)','drag');
    const path=f=>{let s='';for(let V=100;V<=400;V+=5){const y=Math.max(10,Y(f(V)));s+=(s?' L':'M')+X(V)+','+y;}return s;};
    svg.appendChild(svgEl('path',{d:path(Dp),class:'sk nf so'}));svg.appendChild(svgEl('path',{d:path(Di),class:'sk nf sg'}));
    svg.appendChild(svgEl('path',{d:path(D),class:'sk nf sb thick'}));
    if(cp.checked){const P=V=>D(V)*V/vmd*0.8;svg.appendChild(svgEl('path',{d:path(P),class:'sk nf sr dash'}));const vmp=vmd/1.316;
      svg.appendChild(svgEl('line',{x1:X(vmp),y1:230,x2:X(vmp),y2:20,class:'sk thin dash sr'}));txt(svg,X(vmp)-14,250,'V_MP','tr',11);}
    svg.appendChild(svgEl('line',{x1:X(vmd),y1:230,x2:X(vmd),y2:20,class:'sk thin dash'}));txt(svg,X(vmd)+4,30,'V_MD','t',11);
    txt(svg,X(395)-60,Y(Dp(395))+16,'parasite','to',11);txt(svg,X(110),Y(Di(110))+14>220?200:Y(Di(110))+14,'induced','tg',11);txt(svg,X(350),Y(D(350))-6,'total','tb',11);
    const V=+v.value;svg.appendChild(svgEl('circle',{cx:X(V),cy:Math.max(10,Y(D(V))),r:7,class:'fr'}));
    const pct=Dp(V)/D(V)*100;let stab;
    if(V>vmd*1.06)stab='<b style="color:var(--key)">Speed STABLE</b>: if a gust slows you, drag drops and you speed back up.';
    else if(V<vmd*0.94)stab='<b style="color:var(--warn)">Speed UNSTABLE</b> (back side of the drag curve): if you slow down, drag rises and you keep slowing. Add power quickly!';
    else stab='<b>Neutral</b>: close to V<sub>MD</sub>, no strong tendency either way.';
    out.innerHTML=`V<sub>MD</sub> ≈ <b>${vmd.toFixed(0)} kt</b> (induced = parasite here, L/D max). At ${V} kt: parasite is <b>${pct.toFixed(0)}%</b> of total drag, induced <b>${(100-pct).toFixed(0)}%</b>.<br>${stab}`;}
  [v,m].forEach(x=>x.addEventListener('input',upd));[cg,cp].forEach(x=>x.addEventListener('change',upd));upd();};

/* Aspect ratio and induced drag (Ch 6) */
WIDGETS.aspect=function(w){
  w.append(el('div',{className:'wt'},'🪽 Aspect ratio: stretch the wing (same area)'));
  const ar=slider(w,'Aspect ratio',3,30,1,9,x=>x);
  const cl=slider(w,'C_L (low speed = high C_L)',0.2,1.4,0.05,0.6,x=>x);
  const svg=svgEl('svg',{viewBox:'0 0 560 150'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const A=+ar.value,S=9000;const b=Math.sqrt(A*S),c=S/b;const sc=Math.min(1,520/b);
    svg.appendChild(svgEl('rect',{x:280-b*sc/2,y:70-c*sc/2,width:b*sc,height:c*sc,rx:4,class:'fl sk'}));
    const vr=Math.max(5,40/Math.sqrt(A));for(const cx of [280-b*sc/2,280+b*sc/2])svg.appendChild(svgEl('circle',{cx,cy:70,r:vr,class:'nf sk sr dash'}));
    const cdi=(+cl.value)**2/(Math.PI*A*0.85);
    out.innerHTML=`Induced drag coefficient C<sub>Di</sub> ≈ C<sub>L</sub>² ÷ (π·AR·e) = <b>${cdi.toFixed(4)}</b>. Double the aspect ratio → half the induced drag. Downsides of very high AR: big wing-root bending, slower roll, less tip clearance on the ground.`;}
  [ar,cl].forEach(x=>x.addEventListener('input',upd));upd();};

/* Stall speed: bank angle, weight, contamination (Ch 7) */
WIDGETS.stallspeed=function(w){
  w.append(el('div',{className:'wt'},'🛩️ Stall speed calculator: bank, weight and ice'));
  const bk=slider(w,'Bank angle',0,75,1,0,x=>x+'°');
  const wt=slider(w,'Weight (vs 588 600 N reference)',60,120,1,100,x=>x+'%');
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox"> Leading edge ice (C<sub>L MAX</sub> down ~40%)</label>';w.append(row);
  const ice=row.querySelector('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const p=+bk.value*Math.PI/180,n=1/Math.cos(p),W=+wt.value/100;const icef=ice.checked?1/0.6:1;
    const vs=150*Math.sqrt(W*n*icef);
    // aircraft from behind, banked
    const cx=150,cy=120,g=svgEl('g',{transform:`rotate(${+bk.value} ${cx} ${cy})`});
    g.appendChild(svgEl('line',{x1:cx-90,y1:cy,x2:cx+90,y2:cy,class:'sk thick'}));g.appendChild(svgEl('circle',{cx,cy,r:12,class:'fl sk'}));
    g.appendChild(svgEl('line',{x1:cx,y1:cy-12,x2:cx,y2:cy-35,class:'sk thick'}));svg.appendChild(g);
    const L=60*n*W;const lx=cx+Math.sin(p)*Math.min(L,110),ly=cy-Math.cos(p)*Math.min(L,110);
    arrow(svg,cx,cy,lx,ly,'sb','aB',3);txt(svg,lx+6,ly,'Lift = '+n.toFixed(2)+' × W','tb',12);
    arrow(svg,cx,cy,cx,cy+60*W,'sr','aR',3);txt(svg,cx+6,cy+60*W+4,'Weight','tr',12);
    svg.appendChild(svgEl('line',{x1:cx,y1:cy,x2:cx,y2:cy-60*W,class:'sk thin dash'}));
    if(p>0.02){arrow(svg,cx,cy,lx,cy,'sg','aG',2);txt(svg,(cx+lx)/2-20,cy+18,'turning force','tg',11);}
    // speed bar
    const X=s=>330+(s-100)*0.75;svg.appendChild(svgEl('line',{x1:X(100),y1:120,x2:X(400),y2:120,class:'sk thin'}));
    for(let s=100;s<=400;s+=50){svg.appendChild(svgEl('line',{x1:X(s),y1:115,x2:X(s),y2:125,class:'sk thin'}));txt(svg,X(s)-10,140,s,'tm',10);}
    svg.appendChild(svgEl('rect',{x:X(100),y:105,width:Math.max(0,Math.min(X(400),X(vs))-X(100)),height:10,class:'fr',opacity:.6}));
    txt(svg,Math.min(X(vs),530)-30,98,'V_S '+vs.toFixed(0)+' kt','tr',12);txt(svg,330,170,'kt CAS','tm',11);
    out.innerHTML=`Load factor n = 1/cos(${bk.value}°) = <b>${n.toFixed(2)}g</b> → lift must be <b>${((n-1)*100).toFixed(0)}%</b> more than weight.<br>Stall speed = 150 × √(weight ratio × n${ice.checked?' × ice factor':''}) = <b>${vs.toFixed(0)} kt</b> (${((vs/150-1)*100).toFixed(0)}% above the clean 1g stall at reference weight). The stall <b>angle</b> stays about 16°${ice.checked?' (with ice it actually gets <b>smaller</b>)':''}.`;}
  [bk,wt].forEach(x=>x.addEventListener('input',upd));ice.addEventListener('change',upd);upd();};

/* Where does each planform stall first (Ch 7) */
WIDGETS.stallpattern=function(w){
  w.append(el('div',{className:'wt'},'🧊 Where does the wing stall first? Raise the angle of attack'));
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="radio" name="pf" value="rect" checked> Rectangular</label><label><input type="radio" name="pf" value="taper"> Tapered</label><label><input type="radio" name="pf" value="swept"> Swept back</label><label><input type="checkbox"> Add fixes (washout, slots, fences)</label>';w.append(row);
  const a=slider(w,'Angle of attack',10,22,0.5,14,x=>x+'°');
  const svg=svgEl('svg',{viewBox:'0 0 560 200'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const ins=row.querySelectorAll('input');
  function upd(){svg.innerHTML='';const pf=row.querySelector('input[name=pf]:checked').value,fix=ins[3].checked,al=+a.value;
    const N=20;const cx=280;
    for(let side of[-1,1])for(let i=0;i<N;i++){const s0=i/N,s1=(i+1)/N; // spanwise fraction from root
      let ox0=0,ox1=0,c0=70,c1=70;
      if(pf!=='rect'){c0=80-50*s0;c1=80-50*s1;}
      if(pf==='swept'){ox0=s0*110;ox1=s1*110;}
      // local stall angle
      let crit=16;
      if(pf==='rect')crit=14.5+3*s0;           // root first
      else crit=17.5-3.5*s0;                     // tip first
      if(fix&&pf!=='rect')crit=14.5+3*s0;
      const st=al>crit;
      const x0=cx+side*(15+s0*230),x1=cx+side*(15+s1*230),y=50;
      const d=`M${x0},${y+ox0} L${x1},${y+ox1} L${x1},${y+ox1+c1} L${x0},${y+ox0+c0} Z`;
      svg.appendChild(svgEl('path',{d,class:st?'fr':'fl',stroke:'var(--line)','stroke-width':.5,opacity:st?.75:1}));}
    svg.appendChild(svgEl('rect',{x:cx-15,y:30,width:30,height:150,rx:12,class:'fl sk'}));
    if(fix&&pf==='swept')for(const s of[-1,1])svg.appendChild(svgEl('line',{x1:cx+s*170,y1:50+0.6*110,x2:cx+s*170,y2:50+0.6*110+50,class:'sk sg thick'}));
    let msg;
    if(pf==='rect')msg='Rectangular wing stalls at the <b>root first</b>. Ailerons keep working, the nose drops, the tail feels buffet, no violent wing drop. Ideal stall behaviour, but heavy and less efficient.';
    else if(!fix)msg=pf==='swept'?'Swept wing: boundary layer drifts towards the tip, so the <b>tips stall first</b>. The tips are behind the CG, so the CP moves <b>forward</b> → <b>pitch-up</b>. Dangerous!':'Tapered wing: the <b>tips stall first</b> → aileron buffet, possible violent wing drop (spin risk), little nose drop.';
    else msg='With fixes (washout, thicker/cambered tip sections, tip slots, stall strips at the root'+(pf==='swept'?', fences, vortilons, vortex generators':'')+') the <b>root stalls first</b>, like the rectangular wing.';
    out.innerHTML='Red = stalled. '+msg;}
  ins.forEach(x=>x.addEventListener('change',upd));a.addEventListener('input',upd);upd();};

/* High lift devices: flap type, angle, slats (Ch 8) */
WIDGETS.flaps=function(w){
  w.append(el('div',{className:'wt'},'🛬 High lift devices: choose a flap, lower it, add slats'));
  const row=el('div',{className:'row'});
  row.innerHTML='<label>Flap type <select><option value="plain">Plain</option><option value="split">Split</option><option value="slotted" selected>Slotted</option><option value="fowler">Fowler</option></select></label><label><input type="checkbox"> Leading edge slats</label>';w.append(row);
  const [sel,sl]=row.querySelectorAll('select,input');
  const fd=slider(w,'Flap angle',0,40,5,20,x=>x+'°');
  const svg=svgEl('svg',{viewBox:'0 0 560 300'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const T={plain:{dcl:0.7,dcd:0.09,dstall:3},split:{dcl:0.8,dcd:0.14,dstall:2},slotted:{dcl:1.0,dcd:0.06,dstall:3},fowler:{dcl:1.4,dcd:0.045,dstall:4}};
  function part(x0,y0,c,lo,hi,rot,hx,dx,dy){const r=rot*Math.PI/180;const pts=AF.filter(([x])=>x>=lo&&x<=hi);
    return 'M'+pts.map(([x,y])=>{let X=x*c-hx*c,Y=-y*c;const Xr=X*Math.cos(r)-Y*Math.sin(r),Yr=X*Math.sin(r)+Y*Math.cos(r);return (x0+hx*c+dx+Xr).toFixed(1)+','+(y0+dy+Yr).toFixed(1);}).join(' L')+' Z';}
  function curve(a,dcl,crit,cmx){const lin=0.1*(a+2)+dcl;const peak=0.1*(crit+2)+dcl;if(a<=crit-3)return lin;if(a<=crit){const t=(a-(crit-3))/3;return 0.1*(crit-1)+dcl+(cmx-0.1*(crit-1)-dcl)*(1-(1-t)**2);}return Math.max(0.3,cmx-0.09*(a-crit)**1.3);}
  function upd(){svg.innerHTML='';const ty=sel.value,d=+fd.value,s=sl.checked,k=d/40,f=T[ty];
    // drawing
    const x0=60,y0=55,c=200;
    if(ty==='split'){svg.appendChild(svgEl('path',{d:afPath(x0,y0,c,0),class:'fl sk'}));
      const hx=x0+0.72*c,hy=y0+0.035*c,r=d*Math.PI/180,L=0.28*c;svg.appendChild(svgEl('line',{x1:hx,y1:hy,x2:hx+L*Math.cos(r),y2:hy+L*Math.sin(r),class:'sk so thick'}));}
    else{svg.appendChild(svgEl('path',{d:part(x0,y0,c,0,0.74,0,0,0,0),class:'fl sk'}));
      const dx=ty==='fowler'?0.18*c*Math.min(1,k*2):(ty==='slotted'?0.03*c*Math.min(1,k*3):0);
      svg.appendChild(svgEl('path',{d:part(x0,y0,c,0.72,1.0,d,0.72,dx,ty==='plain'?0:4*Math.min(1,k*3)),class:'fl sk so'}));}
    if(s){svg.appendChild(svgEl('path',{d:`M${x0-6},${y0+10} Q${x0-18},${y0-8} ${x0+4},${y0-16} Q${x0+22},${y0-20} ${x0+30},${y0-14} Q${x0+12},${y0-10} ${x0+2},${y0} Z`,class:'fl sk sg'}));}
    txt(svg,x0,y0+50,(s?'slats + ':'')+ty+' flap '+d+'°','t',12);
    // physics
    const dcl=f.dcl*Math.pow(k,0.8);const crit0=16;let crit=crit0-f.dstall*k;let cmx=0.1*(crit0+2)-0.15+dcl;
    if(s){crit+=9;cmx+=0.55;}
    const cd0=0.02+f.dcd*Math.pow(k,1.5)+(s?0.01:0);const LD=a=>{const cl=curve(a,dcl,crit,cmx);return cl/(cd0+0.045*cl*cl);};
    let best=0;for(let a=-4;a<crit;a+=0.25)best=Math.max(best,LD(a));
    const baseMax=0.1*18-0.15;const vs=150*Math.sqrt(baseMax/cmx);
    // plot
    const X=a=>300+(a+5)*7.5,Y=cl=>260-cl*55;plotAxes(svg,300,260,250,240,'α','C_L');
    let p='',pb='';for(let a=-5;a<=30;a+=0.5){p+=(p?' L':'M')+X(a)+','+Y(curve(a,dcl,crit,cmx));pb+=(pb?' L':'M')+X(a)+','+Y(curve(a,0,crit0,baseMax));}
    svg.appendChild(svgEl('path',{d:pb,class:'sk nf thin dash'}));svg.appendChild(svgEl('path',{d:p,class:'sk nf sb thick'}));
    svg.appendChild(svgEl('circle',{cx:X(crit),cy:Y(cmx),r:5,class:'fr'}));txt(svg,X(crit)-30,Y(cmx)-8,'C_LMAX '+cmx.toFixed(2),'tr',11);
    txt(svg,X(25)-30,Y(baseMax)+30,'clean wing (dashed)','tm',10);
    for(const a of [0,10,20])txt(svg,X(a)-4,275,a+'°','tm',10);
    out.innerHTML=`C<sub>L MAX</sub> <b>${cmx.toFixed(2)}</b> (clean ${baseMax.toFixed(2)}) · stall angle <b>${crit.toFixed(0)}°</b> (clean 16°) · stall speed <b>${vs.toFixed(0)} kt</b> (clean 150 kt)<br>Drag coefficient at zero lift <b>${cd0.toFixed(3)}</b> · best L/D <b>${best.toFixed(1)}</b><br>`+
      (s?'Slats re-energise the boundary layer: the curve is <b>extended</b> to a much higher stall angle (nose-high attitude!). ':'')+
      (d>0?'Trailing edge flaps shift the curve <b>up and left</b>: more C<sub>L</sub> at every α, but a <b>smaller</b> stall angle. Each extra step of flap gives <b>less extra lift and more extra drag</b>.':'');}
  sel.addEventListener('change',upd);sl.addEventListener('change',upd);fd.addEventListener('input',upd);upd();};

/* Flap retraction / extension on the lift curve (Ch 8) */
WIDGETS.flapseq=function(w){
  w.append(el('div',{className:'wt'},'🔁 Flap management: keep C_L constant while changing flap'));
  const row=el('div',{className:'row'});row.innerHTML='<button>After take-off: retract flaps</button><button>Before landing: extend flaps</button>';w.append(row);
  const [b1,b2]=row.querySelectorAll('button');
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const X=a=>60+(a+4)*20,Y=cl=>210-cl*100;
  function base(){svg.innerHTML='';plotAxes(svg,60,210,480,200,'angle of attack','C_L');
    const up=a=>0.1*(a+2),dn=a=>0.1*(a+2)+0.5;
    for(const [f,c,l] of [[up,'sb','flaps up'],[dn,'so','flaps down']]){svg.appendChild(svgEl('line',{x1:X(-4),y1:Y(f(-4)),x2:X(16),y2:Y(f(16)),class:'sk thick '+c}));txt(svg,X(16)+5,Y(f(16)),l,c==='sb'?'tb':'to',11);}
    return {up,dn};}
  let tmr;function anim(seq,msgs){clearTimeout(tmr);let i=0;const {up,dn}=base();const pts=seq.map(([a,f])=>[X(a),Y(f==='u'?up(a):dn(a))]);
    const dot=svgEl('circle',{cx:pts[0][0],cy:pts[0][1],r:7,class:'fr'});svg.appendChild(dot);
    pts.forEach((p,j)=>{txt(svg,p[0]-4,p[1]-12,'ABC'[j],'t',13);});out.innerHTML=msgs[0];
    const step=()=>{i++;if(i>=pts.length)return;if(i>0)svg.insertBefore(svgEl('line',{x1:pts[i-1][0],y1:pts[i-1][1],x2:pts[i][0],y2:pts[i][1],class:'sk sr dash'}),dot);
      dot.setAttribute('cx',pts[i][0]);dot.setAttribute('cy',pts[i][1]);out.innerHTML=msgs[i];tmr=setTimeout(step,1600);};tmr=setTimeout(step,1400);}
  b1.onclick=()=>anim([[8,'d'],[3,'d'],[8,'u']],['<b>A</b>: just after take-off, flaps down, high α.','<b>A→B</b>: first <b>accelerate</b> (α falls, C<sub>L</sub> falls, lift stays the same because speed rises).','<b>B→C</b>: retract flaps while <b>raising α</b> so C<sub>L</sub> stays the same. Retract at too low a speed (without raising α) and the aircraft <b>sinks</b>.']);
  b2.onclick=()=>anim([[8,'u'],[3,'d'],[8,'d']],['<b>A</b>: level flight, flaps up.','<b>A→B</b>: extend flaps while <b>lowering α</b>, keeping C<sub>L</sub> the same. Without lowering α, C<sub>L</sub> jumps and the aircraft <b>balloons</b> up.','<b>B→C</b>: now <b>slow down</b> to the approach speed (α rises again).']);
  base();out.innerHTML='Press a button to watch the sequence.';};

/* Airframe contamination effects (Ch 9) */
WIDGETS.contam=function(w){
  w.append(el('div',{className:'wt'},'❄️ Contamination: pick what is on the wing'));
  const row=el('div',{className:'row'});const opts=[['clean','Clean wing',0,0,0,0],['frost','Frost (sandpaper-rough)',0.30,0.40,0,2],['rime','Rime ice (leading edge)',0.35,0.5,1,3],['clear','Clear / rain ice (heavy)',0.45,0.7,3,4],['rain','Heavy rain (water film)',0.12,0.30,1.5,1]];
  row.innerHTML=opts.map((o,i)=>`<label><input type="radio" name="ct" value="${i}" ${i?'':'checked'}> ${o[1]}</label>`).join('');w.append(row);
  const svg=svgEl('svg',{viewBox:'0 0 560 240'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function cl(a,red,dst){const crit=16-dst;const mx=1.8*(1-red);const slope=0.1;const lin=slope*(a+2);if(lin<mx*0.9&&a<crit-2)return Math.min(lin,mx);if(a<=crit)return Math.min(lin,mx);return Math.max(0.3,mx-0.1*(a-crit)**1.3);}
  function upd(){svg.innerHTML='';const o=opts[+row.querySelector('input:checked').value];const [,name,red,dr,wt,dst]=o;
    const X=a=>50+(a+4)*17,Y=c=>215-c*100;plotAxes(svg,50,215,480,200,'angle of attack','C_L');
    let p0='',p1='';for(let a=-4;a<=25;a+=0.5){p0+=(p0?' L':'M')+X(a)+','+Y(cl(a,0,0));p1+=(p1?' L':'M')+X(a)+','+Y(cl(a,red,dst));}
    svg.appendChild(svgEl('path',{d:p0,class:'sk nf thin dash'}));svg.appendChild(svgEl('path',{d:p1,class:'sk nf sr thick'}));
    txt(svg,X(20),Y(1.4),'clean (dashed)','tm',11);
    const vs=150*Math.sqrt((1+wt/100)/(1-red));
    out.innerHTML=`<b>${name}</b>: C<sub>L MAX</sub> about <b>${Math.round(red*100)}% lower</b>, stall angle ${16-dst}°, drag about <b>+${Math.round(dr*100)}%</b>${wt?`, weight +${wt}%`:''}.<br>Stall speed ≈ <b>${vs.toFixed(0)} kt</b> (clean 150 kt). `+(o[0]==='clean'?'':'Take off at the normal speed and you may stall just after lift-off!')+' <i>(Figures are illustrative; real ice is unpredictable.)</i>';}
  row.querySelectorAll('input').forEach(x=>x.addEventListener('change',upd));upd();};

/* CG position: static margin, Cm-CL slope, stick force, gust response (Ch 10) */
WIDGETS.cgstab=function(w){
  w.append(el('div',{className:'wt'},'⚖️ Move the centre of gravity (CG) and hit it with a gust'));
  const cg=slider(w,'CG position (% of MAC)',5,50,1,25,x=>x+'% MAC');
  const row=el('div',{className:'row'});row.innerHTML='<button>Gust! (nose-up bump)</button>';w.append(row);const btn=row.querySelector('button');
  const svg=svgEl('svg',{viewBox:'0 0 560 300'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const NP=40,FWD=15,AFT=33;let anim=null;
  function draw(t){svg.innerHTML='';const c=+cg.value,sm=NP-c;
    // fuselage side view
    const X=p=>90+p*3.2;svg.appendChild(svgEl('rect',{x:20,y:60,width:440,height:26,rx:13,class:'fl sk'}));
    svg.appendChild(svgEl('rect',{x:X(0),y:68,width:160,height:10,rx:5,class:'fl sk sb'}));txt(svg,X(0),55,'wing (MAC)','tb',11);
    svg.appendChild(svgEl('path',{d:'M420,60 L445,20 L465,20 L460,60 Z',class:'fl sk'}));svg.appendChild(svgEl('rect',{x:410,y:70,width:50,height:6,class:'fl sk sg'}));txt(svg,415,100,'tail','tg',11);
    for(const [p,lab,cls] of [[25,'AC','tb'],[NP,'NP','tr'],[FWD,'fwd lim','tm'],[AFT,'aft lim','tm']]){svg.appendChild(svgEl('line',{x1:X(p),y1:40,x2:X(p),y2:106,class:'sk thin dash'}));txt(svg,X(p)-10,120,lab,cls,10);}
    svg.appendChild(svgEl('circle',{cx:X(c),cy:73,r:9,class:'fr'}));txt(svg,X(c)-9,30,'CG','tr',13);
    if(c<NP)svg.appendChild(svgEl('line',{x1:X(c),y1:132,x2:X(NP),y2:132,class:'sk sg thick'})),txt(svg,X(c),148,'static margin','tg',11);
    // Cm vs CL
    const ox=80,oy=225;plotAxes(svg,30,oy+60,230,130,'C_L','C_M');svg.appendChild(svgEl('line',{x1:30,y1:oy,x2:260,y2:oy,class:'sk thin dash'}));
    const slope=-(NP-c)*0.03;svg.appendChild(svgEl('line',{x1:40,y1:oy-slope*(-100),x2:250,y2:oy-slope*110,class:'sk thick '+(slope<0?'sg':(slope==0?'':'sr'))}));
    txt(svg,150,oy-60,'slope = stability','tm',10);
    // time response
    const tx=300,ty=225;plotAxes(svg,tx,ty+60,240,130,'time','pitch');svg.appendChild(svgEl('line',{x1:tx,y1:ty,x2:tx+235,y2:ty,class:'sk thin dash'}));
    const k=(NP-c)/10,damp=0.35;let p='';for(let s=0;s<=Math.min(t,10);s+=0.05){let th;
      if(k>0.05){const wn=Math.sqrt(k)*1.6,z=damp/Math.sqrt(k)*0.35,wd=wn*Math.sqrt(Math.max(0.05,1-z*z));th=Math.exp(-z*wn*s)*Math.cos(wd*s);}
      else if(k>-0.05)th=1;else th=Math.min(4,Math.exp(Math.sqrt(-k)*0.9*s));
      p+=(p?' L':'M')+(tx+s*23)+','+(ty-th*40);}
    if(t>0)svg.appendChild(svgEl('path',{d:p,class:'sk nf sr thick'}));
    let s;if(c>NP)s='<b style="color:var(--warn)">UNSTABLE</b>: CG behind the neutral point. The nose keeps going up after the gust. Not allowed!';
    else if(c===NP)s='<b>NEUTRAL</b>: CG on the neutral point. The aircraft stays wherever the gust left it.';
    else if(c>AFT)s='Stable, but CG is <b>behind the aft limit</b>: too little stability, controls too sensitive, very light stick forces.';
    else if(c<FWD)s='Very stable, but CG is <b>ahead of the forward limit</b>: stick forces very heavy, may not have enough elevator to flare or rotate.';
    else s='<b style="color:var(--key)">STABLE</b> and within limits: the nose comes back towards trim.';
    out.innerHTML=`Static margin = ${NP} − ${c} = <b>${sm}% MAC</b>. ${s}<br>Stick force per unit change: <b>${c>=NP?'zero or reversed':(sm>20?'heavy':sm>10?'moderate':'light')}</b>. Forward CG = more stable, less controllable. Aft CG = less stable, more controllable.`;}
  cg.addEventListener('input',()=>{cancelAnimationFrame(anim);draw(0);});
  btn.onclick=()=>{cancelAnimationFrame(anim);const t0=performance.now();const f=now=>{const t=(now-t0)/400;draw(t);if(t<10)anim=requestAnimationFrame(f);};anim=requestAnimationFrame(f);};
  draw(0);};

/* Static vs dynamic stability: time histories (Ch 10) */
WIDGETS.dynstab=function(w){
  w.append(el('div',{className:'wt'},'〰️ Static and dynamic stability: set the restoring force and the damping'));
  const st=slider(w,'Static stability (restoring tendency)',-1,1,0.1,0.6,x=>x>0?'positive':x<0?'negative':'neutral');
  const dm=slider(w,'Damping',-0.4,1.2,0.05,0.25,x=>x>0?'positive':x<0?'negative':'none');
  const svg=svgEl('svg',{viewBox:'0 0 560 200'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const k=+st.value,c=+dm.value;const x0=40,y0=100;plotAxes(svg,x0,190,500,180,'time','displacement');svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:540,y2:y0,class:'sk thin dash'}));
    // simulate x'' + c x' + k x = 0, x0=1
    let x=1,v=0,p='',dt=0.02;for(let i=0;i<=1000;i++){const t=i*dt;const yy=y0-Math.max(-2.2,Math.min(2.2,x))*38;p+=(p?' L':'M')+(x0+t*25).toFixed(1)+','+yy.toFixed(1);const a=-k*4*x-c*v;v+=a*dt;x+=v*dt;}
    svg.appendChild(svgEl('path',{d:p,class:'sk nf sb thick'}));
    let mode,sS,sD;const osc=k>0&&c*c<16*k;
    if(k<-0.05){mode='B: DIVERGENCE';sS='negative';sD='negative';}
    else if(Math.abs(k)<=0.05){mode=Math.abs(c)<0.05?'C: NEUTRAL':(c>0?'C-like: settles at a new position':'drifts away');sS='neutral';sD=c>0?'neutral':'negative';}
    else if(!osc&&c>0){mode='A: SUBSIDENCE (dead-beat return)';sS='positive';sD='positive';}
    else if(c>0.03){mode='D: DAMPED OSCILLATION';sS='positive';sD='positive';}
    else if(c>=-0.03){mode='E: UNDAMPED OSCILLATION';sS='positive';sD='neutral';}
    else{mode='F: DIVERGENT OSCILLATION (like PIO)';sS='positive';sD='negative';}
    out.innerHTML=`Mode <b>${mode}</b> · static stability <b>${sS}</b> · dynamic stability <b>${sD}</b>.<br>Static stability = the <i>first</i> tendency to return. Dynamic stability = what happens <i>over time</i>. A statically unstable aircraft can <b>never</b> be dynamically stable.`;}
  [st,dm].forEach(x=>x.addEventListener('input',upd));upd();};

/* Dihedral effect vs directional stability: Dutch roll / spiral (Ch 10) */
WIDGETS.lateral=function(w){
  w.append(el('div',{className:'wt'},'🌀 Dutch roll or spiral? Balance dihedral effect against fin (directional) stability'));
  const de=slider(w,'Dihedral effect (lateral stability)',1,10,0.5,5,x=>x);
  const ds=slider(w,'Directional stability (fin)',1,10,0.5,5,x=>x);
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox"> Yaw damper ON</label>';w.append(row);const yd=row.querySelector('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 200'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const r=+de.value/+ds.value;const x0=40,y0=100;plotAxes(svg,x0,190,500,180,'time','bank angle');svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:540,y2:y0,class:'sk thin dash'}));
    let p='',msg;const damp=yd.checked?0.6:0;
    for(let t=0;t<=20;t+=0.05){let b;
      if(r>1.25){const z=Math.max(-0.02,0.12/r-0.06+damp*0.5);b=Math.exp(-z*t)*Math.sin(1.3*t)*0.8;}
      else if(r<0.8){b=0.15*Math.exp((1/r-1)*0.12*t)-0.15+0.4*Math.exp(-0.6*t)*Math.sin(t);}
      else b=Math.exp(-0.35*t)*Math.sin(t)*0.6;
      p+=(p?' L':'M')+(x0+t*25).toFixed(1)+','+(y0-Math.max(-2.3,Math.min(2.3,b))*38).toFixed(1);}
    svg.appendChild(svgEl('path',{d:p,class:'sk nf sb thick'}));
    if(r>1.25)msg='<b>Dutch roll</b>: dihedral effect is strong compared with directional stability. The aircraft rolls and yaws back and forth (wing tips trace a figure-of-eight). '+(yd.checked?'The <b>yaw damper</b> moves the rudder against the yaw rate and damps it out.':'Objectionable. Fix: <b>yaw damper</b>. If it fails, damp with <b>ailerons</b>, not rudder (rudder causes PIO).');
    else if(r<0.8)msg='<b>Spiral divergence</b>: directional stability is strong compared with dihedral effect. A slow, gentle tightening spiral dive. Easy for the pilot to correct; most aircraft have a mild spiral tendency.';
    else msg='Balanced: both modes are well controlled. Designers aim for <b>strong directional stability</b> and only <b>light</b> dihedral effect.';
    out.innerHTML=msg;}
  [de,ds].forEach(x=>x.addEventListener('input',upd));yd.addEventListener('change',upd);upd();};

/* Control tabs: balance, anti-balance, servo, spring, trim (Ch 11) */
WIDGETS.tabs=function(w){
  w.append(el('div',{className:'wt'},'🎚️ Control tabs: pick a tab and move the stick'));
  const row=el('div',{className:'row'});row.innerHTML='<label>Tab <select><option value="none">No tab</option><option value="balance">Balance tab</option><option value="anti">Anti-balance tab</option><option value="servo">Servo tab</option><option value="trim">Trim tab (trimmed)</option></select></label>';w.append(row);
  const sel=row.querySelector('select');
  const inp=slider(w,'Pilot input (stick)',-10,10,1,6,x=>x>0?'pull '+x:(x<0?'push '+(-x):'neutral'));
  const ias=slider(w,'IAS',80,320,10,200,x=>x+' kt');
  const svg=svgEl('svg',{viewBox:'0 0 560 170'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const t=sel.value,i=+inp.value,q=(+ias.value/200)**2;
    let surf=i*2,tab=0,force=i*q*10,eff=1,note='';
    if(t==='balance'){tab=-surf*1.2;force*=0.55;eff=0.9;note='Tab moves <b>opposite</b> to the surface: lighter stick force, slightly less effective control. Pilot moves surface, surface moves tab.';}
    if(t==='anti'){tab=surf*1.2;force*=1.5;eff=1.12;note='Tab moves the <b>same</b> way as the surface: more effective, but <b>heavier</b> stick force.';}
    if(t==='servo'){tab=-i*2.4;surf=i*2*Math.min(1,0.4+q*0.6);force=i*q*1.5;eff=Math.min(1,0.4+q*0.6)*0.9;note='Pilot moves <b>only the tab</b>; the air on the tab moves the surface. Very light forces, but <b>weak at low IAS</b>. Ground gust locks on the surface do not lock the stick: check them removed!';}
    if(t==='trim'){tab=-surf*1.1;force=0;eff=0.95;note='The trim tab is set (by the trim wheel) so its moment cancels the surface hinge moment: <b>stick force zero</b>. Main surface force is slightly reduced.';}
    if(t==='none')note='Hinge moment = force × distance to the hinge. Force grows with deflection and <b>IAS²</b>.';
    const hx=200,hy=85;svg.appendChild(svgEl('path',{d:`M30,85 Q30,62 70,60 L${hx},74 L${hx},96 L70,110 Q30,108 30,85 Z`,class:'fl sk'}));
    const r=surf*Math.PI/180*-1,L=120;const ex=hx+L*Math.cos(r),ey=hy-L*Math.sin(r)*-1;
    const g=svgEl('g',{transform:`rotate(${-surf} ${hx} ${hy})`});
    g.appendChild(svgEl('path',{d:`M${hx},74 L${hx+120},83 L${hx+120},87 L${hx},96 Z`,class:'fl sk so'}));
    if(t!=='none'){const g2=svgEl('g',{transform:`rotate(${-tab+surf} ${hx+120} ${hy})`});g2.appendChild(svgEl('path',{d:`M${hx+120},83 L${hx+160},85 L${hx+120},87 Z`,class:'fl sk sg'}));g.appendChild(g2);}
    svg.appendChild(g);txt(svg,hx-8,140,'hinge','tm',10);svg.appendChild(svgEl('circle',{cx:hx,cy:hy,r:3,class:'fr'}));
    txt(svg,420,40,'surface '+(-surf>0?'down':'up')+' '+Math.abs(surf).toFixed(0)+'°','to',12);if(t!=='none')txt(svg,420,60,'tab '+(tab>0?'up':'down')+' '+Math.abs(tab).toFixed(0)+'°','tg',12);
    out.innerHTML=`Stick force: <b>${Math.abs(force).toFixed(1)}</b> units · control effectiveness: <b>${Math.round(eff*100)}%</b><br>${note}`;}
  sel.addEventListener('change',upd);[inp,ias].forEach(x=>x.addEventListener('input',upd));upd();};

/* Ailerons: adverse yaw and roll damping (Ch 11) */
WIDGETS.aileron=function(w){
  w.append(el('div',{className:'wt'},'↩️ Roll left with aileron: watch the adverse yaw'));
  const ai=slider(w,'Aileron (roll left)',0,20,1,12,x=>x+'°');
  const tas=slider(w,'TAS (same IAS, higher = more altitude)',150,450,10,250,x=>x+' kt');
  const span=slider(w,'Wingspan',10,65,1,35,x=>x+' m');
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox"> Differential ailerons</label><label><input type="checkbox"> Frise ailerons</label><label><input type="checkbox"> Roll spoilers</label>';w.append(row);
  const cbs=row.querySelectorAll('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 220'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const a=+ai.value;let yaw=a*1.0;if(cbs[0].checked)yaw*=0.5;if(cbs[1].checked)yaw*=0.6;if(cbs[2].checked)yaw-=a*0.9;
    const rate=a*2.2*(+tas.value/250)*(35/+span.value)**0.5;
    const cx=280,cy=110;const g=svgEl('g',{transform:`rotate(${yaw*1.2} ${cx} ${cy})`});
    g.appendChild(svgEl('path',{d:`M${cx},40 L${cx+8},70 L${cx+200},105 L${cx+200},118 L${cx+8},112 L${cx+6},160 L${cx+40},175 L${cx+40},182 L${cx},178 L${cx-40},182 L${cx-40},175 L${cx-6},160 L${cx-8},112 L${cx-200},118 L${cx-200},105 L${cx-8},70 Z`,class:'fl sk'}));
    // drag arrows: right wing (aileron down, rising) more induced drag
    arrow(g,cx+150,112,cx+150,112+10+yaw*2.5,'sr','aR',3);txt(g,cx+120,150,'more drag','tr',11);
    arrow(g,cx-150,112,cx-150,112+Math.max(4,10-a*0.3+(cbs[2].checked?a*1.2:0)+(cbs[0].checked||cbs[1].checked?a*0.6:0)),'sr','aR',2);
    svg.appendChild(g);
    txt(svg,20,30,'⟲ rolling LEFT at about '+rate.toFixed(0)+'°/s','tb',13);
    txt(svg,20,50,yaw>0.5?'nose yaws RIGHT (adverse yaw)':(yaw<-0.5?'nose yaws LEFT (proverse, from spoilers)':'little or no yaw'),yaw>0.5?'tr':'tg',13);
    out.innerHTML=`The down-going aileron (right wing, rising) adds lift and so <b>induced drag</b>; the up-going aileron reduces it. The drag difference yaws the nose <b>opposite</b> to the roll: <b>adverse aileron yaw</b>. Cures: differential ailerons, Frise ailerons, aileron-rudder interconnect, roll spoilers.<br>Roll <b>rate</b> is set by aileron angle (a rate control). Higher TAS and shorter span → less damping → faster roll.`;}
  [ai,tas,span].forEach(x=>x.addEventListener('input',upd));cbs.forEach(x=>x.addEventListener('change',upd));upd();};

/* Climb: sin(gamma) = (T - D)/W (Ch 12) */
WIDGETS.climb=function(w){
  w.append(el('div',{className:'wt'},'⛰️ Climb angle = excess thrust ÷ weight'));
  const T=slider(w,'Thrust',20,120,1,80,x=>x+' kN');
  const D=slider(w,'Drag',10,60,1,35,x=>x+' kN');
  const W=slider(w,'Weight',300,700,10,500,x=>x+' kN');
  const svg=svgEl('svg',{viewBox:'0 0 560 220'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const t=+T.value,d=+D.value,wt=+W.value;const s=(t-d)/wt;const g=Math.asin(Math.max(-1,Math.min(1,s)));const gd=g*180/Math.PI;
    const x0=60,y0=190;const L=420;svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+L,y2:y0,class:'sk thin dash'}));
    svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+L*Math.cos(g),y2:y0-L*Math.sin(g)*3,class:'sk sb thick'}));
    txt(svg,x0+70,y0-10,'climb angle γ ≈ '+gd.toFixed(1)+'° (drawn ×3)','tb',12);
    const ax=x0+260*Math.cos(g),ay=y0-260*Math.sin(g)*3;const g3=Math.atan(3*Math.tan(g));
    svg.appendChild(svgEl('circle',{cx:ax,cy:ay,r:8,class:'fr'}));
    arrow(svg,ax,ay,ax+Math.cos(g3)*t*0.9,ay-Math.sin(g3)*t*0.9,'sg','aG',3);txt(svg,ax+Math.cos(g3)*t*0.9+4,ay-Math.sin(g3)*t*0.9,'T','tg',12);
    arrow(svg,ax,ay,ax-Math.cos(g3)*d*0.9,ay+Math.sin(g3)*d*0.9,'sr','aR',3);txt(svg,ax-Math.cos(g3)*d*0.9-14,ay+Math.sin(g3)*d*0.9,'D','tr',12);
    arrow(svg,ax,ay,ax,ay+wt*0.12,'sk','aK',3);txt(svg,ax+5,ay+wt*0.12,'W','t',12);
    out.innerHTML=`sin γ = (T − D) ÷ W = (${t} − ${d}) ÷ ${wt} = <b>${s.toFixed(3)}</b> → γ = <b>${gd.toFixed(1)}°</b> (gradient ≈ ${(Math.tan(g)*100).toFixed(1)}%).<br>`+(s<0?'Thrust is less than drag: the aircraft <b>cannot climb</b> (it must descend).':'In the climb, <b>lift = W cos γ</b> (less than weight) and <b>thrust = D + W sin γ</b> (more than drag).')+' More weight, flaps/gear (more drag), higher altitude or temperature (less thrust) all reduce the climb angle.';}
  [T,D,W].forEach(x=>x.addEventListener('input',upd));upd();};

/* Turn: radius, rate, load factor (Ch 12) */
WIDGETS.turn=function(w){
  w.append(el('div',{className:'wt'},'🔄 Turning: change bank and TAS'));
  const bk=slider(w,'Bank angle',5,70,1,25,x=>x+'°');
  const v=slider(w,'TAS',80,480,10,150,x=>x+' kt');
  const svg=svgEl('svg',{viewBox:'0 0 560 260'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const p=+bk.value*Math.PI/180,V=+v.value*0.5144;const r=V*V/(9.81*Math.tan(p));const rate=V/r*180/Math.PI;const n=1/Math.cos(p);
    const sc=Math.min(115/r,1);const R=r*0.02;const rr=Math.min(115,Math.max(6,r/60));
    const cx=140,cy=130;svg.appendChild(svgEl('circle',{cx,cy,r:rr,class:'nf sk sb thick'}));
    svg.appendChild(svgEl('circle',{cx,cy,r:3,class:'fr'}));svg.appendChild(svgEl('line',{x1:cx,y1:cy,x2:cx+rr,y2:cy,class:'sk thin dash'}));
    txt(svg,cx-50,250,'turn circle (to scale-ish)','tm',10);
    // bank picture
    const bx=420,by=130;const g=svgEl('g',{transform:`rotate(${+bk.value} ${bx} ${by})`});g.appendChild(svgEl('line',{x1:bx-90,y1:by,x2:bx+90,y2:by,class:'sk thick'}));g.appendChild(svgEl('circle',{cx:bx,cy:by,r:10,class:'fl sk'}));svg.appendChild(g);
    const Ll=50*n;arrow(svg,bx,by,bx+Math.sin(p)*Math.min(Ll,115),by-Math.cos(p)*Math.min(Ll,115),'sb','aB',3);
    arrow(svg,bx,by,bx,by+50,'sr','aR',3);arrow(svg,bx,by,bx+Math.sin(p)*Math.min(Ll,115),by,'sg','aG',2);
    txt(svg,bx-40,245,'L sin φ = centripetal force','tg',10);
    out.innerHTML=`Radius r = V² ÷ (g·tan φ) = <b>${r>1000?(r/1000).toFixed(2)+' km':r.toFixed(0)+' m'}</b> (${(r/1852).toFixed(2)} NM) · Rate of turn = <b>${rate.toFixed(1)}°/s</b> ${rate>=2.9&&rate<=3.1?'(<b>Rate 1</b>)':''} · Load factor n = 1/cos φ = <b>${n.toFixed(2)}g</b><br>Rate 1 at this TAS needs about <b>${(Math.atan(V*(3*Math.PI/180)/9.81)*180/Math.PI).toFixed(0)}°</b> of bank. Double the TAS at the same bank → radius ×4, rate ÷2. Weight and aircraft type don't matter: same TAS + bank = same turn. Load factor depends <b>only</b> on bank.`;}
  [bk,v].forEach(x=>x.addEventListener('input',upd));upd();};

/* Glide: distance = height × L/D (Ch 12) */
WIDGETS.glide=function(w){
  w.append(el('div',{className:'wt'},'🪂 Glide: how far can you go without power?'));
  const h=slider(w,'Height',1000,40000,1000,10000,x=>x+' ft');
  const ld=slider(w,'L/D (clean max ≈ 17; flaps/gear lower it)',5,25,0.5,17,x=>x);
  const wd=slider(w,'Wind (− head, + tail)',-60,60,5,0,x=>x+' kt');
  const wt=slider(w,'Weight',70,120,5,100,x=>x+'%');
  const svg=svgEl('svg',{viewBox:'0 0 560 180'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const H=+h.value,LD=+ld.value,W=+wt.value/100,wind=+wd.value;
    const vmd=220*Math.sqrt(W);const dist=H*LD/6076;const tmin=dist/vmd*60;const gdist=dist*(vmd+wind)/vmd;const rod=H/tmin;
    const X=d=>30+d/Math.max(60,gdist,dist)*500;svg.appendChild(svgEl('line',{x1:20,y1:160,x2:540,y2:160,class:'sk thin'}));
    svg.appendChild(svgEl('line',{x1:X(0),y1:20,x2:X(dist),y2:160,class:'sk thin dash'}));
    svg.appendChild(svgEl('line',{x1:X(0),y1:20,x2:X(gdist),y2:160,class:'sk sb thick'}));svg.appendChild(svgEl('circle',{cx:X(0),cy:20,r:6,class:'fr'}));
    txt(svg,X(gdist)-40,175,gdist.toFixed(0)+' NM','tb',12);
    out.innerHTML=`Still-air glide distance = height × L/D = <b>${dist.toFixed(1)} NM</b>; over the ground with ${wind} kt wind: <b>${gdist.toFixed(1)} NM</b>.<br>Best glide speed (V<sub>MD</sub>) ≈ <b>${vmd.toFixed(0)} kt</b>, time ≈ <b>${tmin.toFixed(0)} min</b>, rate of descent ≈ <b>${rod.toFixed(0)} ft/min</b>. A heavier aircraft glides the <b>same distance</b> (same L/D) but <b>faster</b>, so with a <b>higher rate of descent</b>. Fly at V<sub>MP</sub> (slower) for the longest <b>time</b>.`;}
  [h,ld,wd,wt].forEach(x=>x.addEventListener('input',upd));upd();};

/* Engine failure on a twin: yawing moment vs rudder moment, VMC (Ch 12) */
WIDGETS.asym=function(w){
  w.append(el('div',{className:'wt'},'⚠️ Engine failure on a twin: can the rudder hold it?'));
  const ias=slider(w,'IAS',60,160,1,100,x=>x+' kt');
  const th=slider(w,'Live engine thrust',30,100,5,100,x=>x+'%');
  const bk=slider(w,'Bank towards live engine',0,5,1,0,x=>x+'°');
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox"> CG at aft limit</label><label><input type="checkbox" checked> Dead propeller feathered</label><label><input type="checkbox"> Critical engine failed</label>';w.append(row);
  const [aft,fea,crit]=row.querySelectorAll('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 120'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const v=+ias.value;let yaw=+th.value/100*(crit.checked?1.15:1)+(fea.checked?0.03:0.15);
    const arm=aft.checked?0.85:1;const rud=(v/100)**2*0.95*arm*(1+(+bk.value)*0.035);
    const vmc=100*Math.sqrt(yaw/(0.95*arm*(1+(+bk.value)*0.035)));
    const s=280;svg.appendChild(svgEl('rect',{x:40,y:25,width:Math.min(480,yaw*s),height:22,class:'fr',opacity:.7}));txt(svg,45,20,'yawing moment towards dead engine','tr',11);
    svg.appendChild(svgEl('rect',{x:40,y:75,width:Math.min(480,rud*s),height:22,class:'fl sk sg'}));txt(svg,45,70,'maximum rudder moment available (full rudder)','tg',11);
    const ok=rud>=yaw;
    out.innerHTML=`V<sub>MC</sub> for these conditions ≈ <b>${vmc.toFixed(0)} kt</b>. At ${v} kt: `+(ok?'<b style="color:var(--key)">controllable</b>: the rudder can stop the yaw.':'<b style="color:var(--warn)">NOT controllable</b>: the aircraft yaws and rolls towards the dead engine. Near the ground the only fix is to <b>reduce power on the live engine</b>.')+
    `<br>V<sub>MC</sub> goes <b>up</b> with more thrust (cold, sea level), aft CG (short rudder arm), windmilling propeller, critical engine failed; <b>down</b> with up to 5° bank towards the live engine and with altitude/temperature (less thrust).`;}
  [ias,th,bk].forEach(x=>x.addEventListener('input',upd));[aft,fea,crit].forEach(x=>x.addEventListener('change',upd));upd();};

/* Mach number calculator: climb at constant IAS (Ch 13) */
WIDGETS.machcalc=function(w){
  w.append(el('div',{className:'wt'},'🌡️ Mach number = TAS ÷ local speed of sound'));
  const alt=slider(w,'Altitude (ISA)',0,45000,1000,10000,x=>x.toLocaleString()+' ft');
  const ias=slider(w,'IAS (≈ EAS)',150,350,5,280,x=>x+' kt');
  const dt=slider(w,'Temperature deviation from ISA',-20,20,1,0,x=>(x>0?'+':'')+x+' °C');
  const svg=svgEl('svg',{viewBox:'0 0 560 200'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function calc(h,v,d){const s=isa(h);const T=s.T+d;const rho=s.p/(287.05*T);const sig=rho/1.225;const a=Math.sqrt(1.4*287.05*T)*1.94384;const tas=v/Math.sqrt(sig);return {T,a,tas,M:tas/a};}
  function upd(){svg.innerHTML='';const h=+alt.value,v=+ias.value,d=+dt.value;const r=calc(h,v,d);
    plotAxes(svg,50,180,480,165,'altitude (0 → 45 000 ft)','');
    let pm='',pa='';for(let x=0;x<=45000;x+=1000){const q=calc(x,v,d);const X=50+x/45000*470;pm+=(pm?' L':'M')+X+','+(180-q.M*150);pa+=(pa?' L':'M')+X+','+(180-(q.a-550)/150*150);}
    svg.appendChild(svgEl('path',{d:pa,class:'sk nf sg thick'}));svg.appendChild(svgEl('path',{d:pm,class:'sk nf sb thick'}));
    const X=50+h/45000*470;svg.appendChild(svgEl('line',{x1:X,y1:15,x2:X,y2:180,class:'sk thin dash'}));svg.appendChild(svgEl('circle',{cx:X,cy:180-r.M*150,r:6,class:'fr'}));
    txt(svg,60,30,'Mach number at this IAS (blue)','tb',11);txt(svg,60,46,'speed of sound (green)','tg',11);
    const mmo=0.84;out.innerHTML=`Temperature <b>${(r.T-273.15).toFixed(1)} °C</b> → speed of sound <b>${r.a.toFixed(0)} kt</b> (depends on temperature only). TAS ≈ <b>${r.tas.toFixed(0)} kt</b> → <b>M ${r.M.toFixed(3)}</b>.<br>`+(r.M>mmo?'<b style="color:var(--warn)">Above a typical M<sub>MO</sub> of 0.84!</b> Climbing at constant IAS raises Mach number (TAS up, speed of sound down), so above the changeover altitude you fly constant Mach. ':'Climbing at constant IAS raises Mach number (TAS up, speed of sound down). ')+'Above the tropopause (36 089 ft) the speed of sound stops falling. At a fixed flight level and IAS, temperature does <b>not</b> change the Mach number.';}
  [alt,ias,dt].forEach(x=>x.addEventListener('input',upd));upd();};

/* Pressure waves and the Mach cone (Ch 13) */
WIDGETS.machcone=function(w){
  w.append(el('div',{className:'wt'},'🔊 Pressure waves: speed the source up past Mach 1'));
  const m=slider(w,'Mach number',0.2,3,0.05,0.6,x=>'M '+(+x).toFixed(2));
  const svg=svgEl('svg',{viewBox:'0 0 560 240'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  let t0=performance.now(),raf;
  function frame(now){svg.innerHTML='';const M=+m.value;const a=40;const t=((now-t0)/1000)%6;const period=0.5;
    const sx=60+((M*a*t)%(480));// source x
    const N=12;for(let k=0;k<N;k++){const age=k*period+(t%period);const ex=sx-M*a*age;if(ex<-200)continue;const r=a*age;
      svg.appendChild(svgEl('circle',{cx:ex,cy:120,r,class:'nf sk sb thin',opacity:Math.max(0.15,1-age/6)}));}
    svg.appendChild(svgEl('circle',{cx:sx,cy:120,r:6,class:'fr'}));
    if(M>1){const mu=Math.asin(1/M);const L=600;for(const s of[-1,1])svg.appendChild(svgEl('line',{x1:sx,y1:120,x2:sx-L*Math.cos(mu),y2:120+s*L*Math.sin(mu),class:'sk sr thick'}));
      txt(svg,10,20,'Mach cone: μ = '+(mu*180/Math.PI).toFixed(1)+'°','tr',13);}
    raf=requestAnimationFrame(frame);}
  function info(){const M=+m.value;out.innerHTML=M<1?`Subsonic: pressure waves run <b>ahead</b> of the object and "warn" the air, which starts moving aside (upwash) early. The closer to M 1, the less warning and the steeper the upwash.`:
    (Math.abs(M-1)<0.03?'At M 1.0 the object keeps pace with its own pressure waves: they pile up into a <b>shock wave</b> at its nose.':`Supersonic: the waves are left behind inside a <b>Mach cone</b>. sin μ = 1/M = ${(1/M).toFixed(2)} → μ = <b>${(Math.asin(1/M)*180/Math.PI).toFixed(1)}°</b>. Air outside the cone gets no warning at all (it's outside the "zone of influence"). Higher Mach → narrower cone.`);}
  m.addEventListener('input',()=>{t0=performance.now();info();});info();frame(performance.now()+2500);cancelAnimationFrame(raf);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);}else cancelAnimationFrame(raf);}));io.observe(svg);};

/* Transonic aerofoil: shock waves, CL, CD, CP vs Mach (Ch 13) */
WIDGETS.transonic=function(w){
  w.append(el('div',{className:'wt'},'💥 Through the transonic region: watch the shock waves'));
  const m=slider(w,'Free stream Mach number',0.5,1.5,0.01,0.75,x=>'M '+(+x).toFixed(2));
  const tc=slider(w,'Thickness / chord',5,15,1,12,x=>x+'%');
  const sw=slider(w,'Sweepback',0,40,1,0,x=>x+'°');
  const svg=svgEl('svg',{viewBox:'0 0 560 300'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const M=+m.value,t=+tc.value,s=+sw.value*Math.PI/180;
    const mcrit=Math.min(0.95,(0.87-0.012*t)/Math.sqrt(Math.cos(s)));const mdd=mcrit+0.04;
    const Me=M; // free stream
    const x0=40,y0=90,c=260;svg.appendChild(svgEl('path',{d:afPath(x0,y0,c,2),class:'fl sk'}));
    // upper shock position
    const k=(Me-mcrit)/(1.0-mcrit);let up=null,lo=null;
    if(Me>mcrit&&Me<1.0)up=0.45+0.55*Math.min(1,Math.max(0,k));if(Me>=1.0)up=1.0;
    const mlo=mcrit+0.06;if(Me>mlo&&Me<1.0)lo=0.5+0.5*Math.min(1,(Me-mlo)/(0.98-mlo)*1.3);if(Me>=1)lo=1.0;if(lo>1)lo=1;
    if(up){const X=x0+up*c;svg.appendChild(svgEl('rect',{x:x0+0.2*c,y:y0-45,width:(up-0.2)*c,height:35,class:'fr',opacity:.18}));
      svg.appendChild(svgEl('line',{x1:X,y1:y0-50,x2:X,y2:y0-8,class:'sk sr thick'}));txt(svg,X-30,y0-55,up>=1?'TE shock':'shock','tr',11);
      if(up<0.97&&k>0.35)for(let i=0;i<3;i++)svg.appendChild(svgEl('path',{d:`M${X+i*16},${y0-10-i*3} q8,-10 16,0`,class:'nf sk sr'}));}
    if(lo){const X=x0+lo*c;svg.appendChild(svgEl('line',{x1:X,y1:y0+10,x2:X,y2:y0+40,class:'sk sr thick'}));}
    if(Me>1){const dx=Math.max(4,40*(1.25-Me));svg.appendChild(svgEl('path',{d:`M${x0-dx},${y0-70} Q${x0-dx-10},${y0} ${x0-dx},${y0+70}`,class:'nf sk sr thick'}));txt(svg,x0-dx-30,y0-75,'bow wave','tr',11);}
    if(Me>mcrit&&Me<1)txt(svg,x0+0.25*c,y0-30,'supersonic','tr',10);
    // CL and CD vs Mach plots
    const px=330,py=170,pw=210,ph=120;const X=mm=>px+(mm-0.5)/1.0*pw;
    const b0=0.5/Math.sqrt(1-Math.min(0.9,mcrit)**2)*0.75,p1=mcrit+0.06,p2=Math.max(p1+0.04,0.89),p3=Math.max(p2+0.06,0.98);
    const KP=[[0.5,0.5/Math.sqrt(0.75)*0.75],[mcrit,b0],[p1,b0+0.09],[p2,b0-0.17],[p3,b0+0.04],[1.4,b0-0.28],[1.55,b0-0.32]];
    const CL=mm=>{if(mm<mcrit)return 0.5/Math.sqrt(1-mm*mm)*0.75;for(let i=1;i<KP.length;i++)if(mm<=KP[i][0]){const [x0,y0]=KP[i-1],[x1,y1]=KP[i];const t=(mm-x0)/(x1-x0),c=(1-Math.cos(Math.PI*t))/2;return y0+(y1-y0)*c;}return KP[KP.length-1][1];};
    const CD=mm=>{if(mm<mdd)return 0.012+0.004*Math.max(0,mm-0.6);if(mm<1.02)return 0.014+ (mm-mdd)**1.6*0.6;return Math.max(0.03,0.014+(1.02-mdd)**1.6*0.6-(mm-1.02)*0.08);};
    plotAxes(svg,px,py,pw+10,ph,'M','C_L');plotAxes(svg,px,py+100,pw+10,85,'M','C_D');
    let a='',b='';for(let mm=0.5;mm<=1.5;mm+=0.01){a+=(a?' L':'M')+X(mm)+','+(py-CL(mm)*90);b+=(b?' L':'M')+X(mm)+','+(py+100-CD(mm)*1100);}
    svg.appendChild(svgEl('path',{d:a,class:'sk nf sb'}));svg.appendChild(svgEl('path',{d:b,class:'sk nf so'}));
    svg.appendChild(svgEl('circle',{cx:X(M),cy:py-CL(M)*90,r:5,class:'fr'}));svg.appendChild(svgEl('circle',{cx:X(M),cy:py+100-Math.min(0.15,CD(M))*1100,r:5,class:'fr'}));
    svg.appendChild(svgEl('line',{x1:X(mcrit),y1:py-ph,x2:X(mcrit),y2:py+100,class:'sk thin dash'}));txt(svg,X(mcrit)-14,py+115,'M_CRIT','tm',10);
    let msg;if(M<mcrit)msg='Below M<sub>CRIT</sub>: all the flow is subsonic. C<sub>L</sub> at a fixed α actually <b>rises</b> slowly with Mach.';
    else if(M<0.9)msg='Above M<sub>CRIT</sub>: a pocket of supersonic flow on top ends in a <b>normal shock wave</b>. Behind it the boundary layer may separate (<b>shock stall</b>, buffet). Drag rises steeply after the <b>drag divergence Mach number</b>. CP moves aft → <b>Mach tuck</b>.';
    else if(M<1)msg='Shocks top and bottom moving towards the trailing edge. Near M 0.89 the shock spoils the top suction: C<sub>L</sub> <b>drops</b>. Drag near its peak.';
    else msg='Supersonic: a <b>bow wave</b> forms ahead (detached at first, attaching to a sharp edge at higher Mach); trailing edge shocks are oblique. C<sub>L</sub> falls, drag eventually falls from its peak. CP ends near <b>50% chord</b>.';
    out.innerHTML=`M<sub>CRIT</sub> ≈ <b>${mcrit.toFixed(2)}</b> (thinner wing and more sweep raise it). `+msg;}
  [m,tc,sw].forEach(x=>x.addEventListener('input',upd));upd();};

/* Buffet boundaries and coffin corner (Ch 13) */
WIDGETS.buffet=function(w){
  w.append(el('div',{className:'wt'},'⚠️ Buffet margin: low-speed and high-speed buffet (illustrative jet)'));
  const fl=slider(w,'Flight level',250,450,5,350,x=>'FL'+x);
  const wt=slider(w,'Mass',80,150,5,110,x=>x+' t');
  const bk=slider(w,'Bank angle',0,50,1,0,x=>x+'° (n = '+(1/Math.cos(x*Math.PI/180)).toFixed(2)+')');
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const S=260,MMO=0.84,CLb=M=>M<0.75?0.85-0.5*(M-0.5):0.725-2.8*(M-0.75);
  function upd(){svg.innerHTML='';const p=isa(+fl.value*100).p,n=1/Math.cos(+bk.value*Math.PI/180),W=+wt.value*1000*9.81;
    const req=M=>n*W/(0.7*p*S*M*M);let lo=null,hi=null;for(let M=0.4;M<=1.0;M+=0.001){if(req(M)<=CLb(M)){if(lo===null)lo=M;hi=M;}}
    const x0=50,y0=200,X=M=>x0+(M-0.4)/0.6*480,Y=c=>y0-c*170;plotAxes(svg,x0,y0,490,185,'Mach number 0.4 → 1.0','C_L');
    let a='',b='';for(let M=0.4;M<=1.0;M+=0.005){a+=(a?' L':'M')+X(M)+','+Y(Math.max(0,CLb(M)));const r=req(M);b+=(b?' L':'M')+X(M)+','+Y(Math.min(1.05,r));}
    svg.appendChild(svgEl('path',{d:a,class:'sk nf sr thick'}));svg.appendChild(svgEl('path',{d:b,class:'sk nf sb thick'}));
    svg.appendChild(svgEl('line',{x1:X(MMO),y1:15,x2:X(MMO),y2:y0,class:'sk so dash'}));txt(svg,X(MMO)+4,28,'M_MO','to',11);
    txt(svg,X(0.6),26,'buffet C_L limit (red)','tr',11);txt(svg,X(0.6),42,'C_L needed (blue)','tb',11);
    if(lo!==null){svg.appendChild(svgEl('rect',{x:X(lo),y:15,width:X(Math.min(hi,MMO))-X(lo),height:y0-15,class:'fr',opacity:.08}));
      out.innerHTML=`Buffet-free band: <b>M ${lo.toFixed(3)}</b> (low-speed buffet) to <b>M ${hi.toFixed(3)}</b> (high-speed buffet)${hi>MMO?', but M<sub>MO</sub> (0.84) caps the top':''}. `+((hi-lo)<0.06?'<b style="color:var(--warn)">Almost no margin: this is "coffin corner".</b> ':'')+'Going higher, heavier or banking more squeezes the band from both ends.';}
    else out.innerHTML='<b style="color:var(--warn)">No buffet-free speed: above the aerodynamic ceiling for this mass and load factor.</b> Regulations require at least a 0.3g buffet margin (try 40° bank ≈ 1.3g).';}
  [fl,wt,bk].forEach(x=>x.addEventListener('input',upd));upd();};

/* V-n manoeuvre envelope (Ch 14) */
WIDGETS.vn=function(w){
  w.append(el('div',{className:'wt'},'📐 V-n diagram: pull g at a chosen speed and see where you land'));
  const cat=el('select');[['normal','Normal / transport (+2.5, −1)'],['utility','Utility (+4.4, −1.76)'],['aero','Aerobatic (+6, −3)']].forEach(([v,t])=>cat.append(el('option',{value:v},t)));
  const row=el('div',{className:'row'});row.append(el('label',{},'Category '),cat);w.append(row);
  const wt=slider(w,'Weight (% of max)',60,100,1,100,x=>x+'%');
  const fl=el('input',{type:'checkbox'});const r2=el('div',{className:'row'});r2.append(el('label',{},'Flaps down (limit +2.0 g, up to V_FE) '),fl);w.append(r2);
  const sp=slider(w,'Speed (EAS)',0,250,1,120,x=>x+' kt');
  const g=slider(w,'Load factor demanded',-4,7,0.1,2,x=>(+x).toFixed(1)+' g');
  const svg=svgEl('svg',{viewBox:'0 0 560 280'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const L={normal:[2.5,-1],utility:[4.4,-1.76],aero:[6,-3]};
  function upd(){svg.innerHTML='';let [np,nn]=L[cat.value];const flaps=fl.checked;const k=Math.sqrt(+wt.value/100);
    const Vs=(flaps?45:60)*k,VsN=75*k,VC=180,VD=225,VFE=110;if(flaps)np=2.0;
    const VA=Vs*Math.sqrt(np);const x0=40,y0=180,X=v=>x0+v/250*500,Y=n=>y0-n*20;
    svg.appendChild(svgEl('line',{x1:x0,y1:Y(0),x2:540,y2:Y(0),class:'sk thin'}));svg.appendChild(svgEl('line',{x1:x0,y1:20,x2:x0,y2:270,class:'sk thin'}));
    for(const n of[-3,-2,-1,1,2,3,4,5,6,7]){if(Y(n)>15&&Y(n)<275)txt(svg,x0-24,Y(n)+4,(n>0?'+':'')+n,'tm',10);}
    const Vmax=flaps?VFE:VD;
    let d=`M${X(0)},${Y(0)}`;for(let v=0;v<=VA;v+=2)d+=` L${X(v)},${Y((v/Vs)**2)}`;d+=` L${X(VA)},${Y(np)} L${X(Vmax)},${Y(np)}`;
    const VAn=VsN*Math.sqrt(-nn);d+=flaps?` L${X(Vmax)},${Y(0)}`:` L${X(VD)},${Y(0)} L${X(VC)},${Y(nn)} L${X(VAn)},${Y(nn)}`;
    if(!flaps)for(let v=VAn;v>=0;v-=2)d+=` L${X(v)},${Y(-((v/VsN)**2))}`;d+=' Z';
    svg.appendChild(svgEl('path',{d,class:'sk sb thick',fill:'var(--acc)','fill-opacity':.08}));
    svg.appendChild(svgEl('line',{x1:X(0),y1:Y(1),x2:X(Vmax),y2:Y(1),class:'sk thin dash'}));
    // dashed C_Lmax curve beyond VA
    let dc=`M${X(VA)},${Y(np)}`;for(let v=VA;v<=Math.min(250,Vs*Math.sqrt(7.4));v+=2)dc+=` L${X(v)},${Y((v/Vs)**2)}`;svg.appendChild(svgEl('path',{d:dc,class:'nf sk sr dash'}));
    for(const[v,l]of[[Vs,'V_S'],[VA,'V_A'],[VC,'V_C'],[VD,'V_D']].concat(flaps?[[VFE,'V_FE']]:[])){if(flaps&&(l==='V_C'||l==='V_D'))continue;svg.appendChild(svgEl('line',{x1:X(v),y1:Y(0),x2:X(v),y2:Y(0)+6,class:'sk'}));txt(svg,X(v)-10,Y(0)+18,l,'tm',10);}
    txt(svg,X(VA)+4,Y(np)-6,'limit +'+np+'g; ultimate +'+(np*1.5).toFixed(2)+'g','tb',10);
    const v=+sp.value,n=+g.value;const nmaxAero=v<Vs*0+1e9?(n>=0?(v/Vs)**2:-((v/VsN)**2)):0;
    svg.appendChild(svgEl('circle',{cx:X(v),cy:Y(n),r:7,class:'fr'}));
    let msg;const canMake=n>=0?n<=(v/Vs)**2:(flaps?false:n>=-((v/VsN)**2));
    if(v>Vmax)msg=`<b style="color:var(--warn)">Faster than ${flaps?'V<sub>FE</sub>: flaps and their mechanism are not built for this dynamic pressure.':'V<sub>D</sub>, the highest speed the structure was designed for.'}</b>`;
    else if(!canMake)msg=`The wing <b>stalls</b> before giving ${n.toFixed(1)} g at ${v} kt (above the C<sub>LMAX</sub> line). You can't overstress it here: the stall limits the load. Below V<sub>A</sub> the aircraft stalls first.`;
    else if(n>np||n<(flaps?0:(v<=VC?nn:nn*(VD-v)/(VD-VC))))msg=n>np*1.5?`<b style="color:var(--warn)">Beyond ultimate load (${(np*1.5).toFixed(2)} g): structural failure.</b>`:`<b style="color:var(--warn)">Outside the limit load: permanent deformation possible.</b> The 1.5 safety factor is not "spare" capacity.`;
    else msg='Inside the envelope: safe.';
    out.innerHTML=`V<sub>S</sub> ≈ ${Vs.toFixed(0)} kt, V<sub>A</sub> = V<sub>S</sub>√n = <b>${VA.toFixed(0)} kt</b>${+wt.value<100?' (lower weight → lower V<sub>A</sub>)':''}. `+msg;}
  [cat,wt,fl,sp,g].forEach(x=>x.addEventListener('input',upd));upd();};

/* Gust load factor (Ch 14) */
WIDGETS.gust=function(w){
  w.append(el('div',{className:'wt'},'🌪️ Vertical gust: how much extra g?'));
  const tas=slider(w,'TAS',120,500,5,280,x=>x+' kt');
  const gu=slider(w,'Vertical gust',0,66,1,50,x=>x+' ft/s');
  const sl=slider(w,'Lift curve slope (high AR/straight → low AR/swept)',0.06,0.11,0.005,0.1,x=>(+x).toFixed(3)+' per °');
  const wl=slider(w,'Wing loading',300,800,10,600,x=>x+' kg/m²');
  const svg=svgEl('svg',{viewBox:'0 0 560 170'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  function upd(){svg.innerHTML='';const V=+tas.value*1.6878,u=+gu.value,a=+sl.value,WL=+wl.value;
    const da=Math.atan(u/V)*180/Math.PI;const q=0.5*0.4*(+tas.value*0.5144)**2;// rho ~0.4 at cruise level (TAS)
    const CL1=WL*9.81/q;const dCL=a*da;const n=1+dCL/CL1;const CLmax=Math.max(0.6,1.4-0.0015*(+tas.value-120));
    // triangle
    const x0=60,y0=130,Lh=260,Lv=Lh*u/V*3;svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+Lh,y2:y0,class:'sk sb thick',  'marker-end':'url(#aB)'}));txt(svg,x0+60,y0+18,'aircraft TAS (relative air)','tb',11);
    svg.appendChild(svgEl('line',{x1:x0+Lh,y1:y0,x2:x0+Lh,y2:y0-Lv,class:'sk so thick','marker-end':'url(#aO)'}));txt(svg,x0+Lh+6,y0-Lv/2,'gust ×3 (exaggerated)','to',10);
    svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+Lh,y2:y0-Lv,class:'sk sr','marker-end':'url(#aR)'}));txt(svg,x0+10,y0-Lv/2-14,'Δα = '+da.toFixed(2)+'°','tr',12);
    const stall=CL1+dCL>CLmax;
    out.innerHTML=`Δα ≈ <b>${da.toFixed(2)}°</b> → ΔC<sub>L</sub> = slope × Δα = <b>${dCL.toFixed(3)}</b> on top of the 1g C<sub>L</sub> ${CL1.toFixed(2)} → <b>n ≈ ${n.toFixed(2)} g</b>. `+(stall?'<b style="color:var(--warn)">C<sub>L</sub> needed exceeds C<sub>LMAX</sub>: the wing stalls in the gust (too slow).</b> ':'')+'Slower TAS → bigger Δα (stall risk). Faster → bigger load (each Δα gives more lift). Steeper lift curve or lighter wing loading → more g.';}
  [tas,gu,sl,wl].forEach(x=>x.addEventListener('input',upd));upd();};

/* Microburst approach simulator (Ch 15) */
WIDGETS.microburst=function(w){
  w.append(el('div',{className:'wt'},'⛈️ Fly an approach through a microburst (simplified model)'));
  const I=slider(w,'Microburst strength',0,1.6,0.1,1.2,x=>x<0.05?'none':(+x).toFixed(1)+'× (≈'+Math.round(40*x)+' kt outflow, '+Math.round(2400*x)+' fpm down)');
  const row=el('div',{className:'row'});const bs=el('button',{},'▶ Start approach'),bg=el('button',{},'✈ GO AROUND (max thrust, 15° pitch)');row.append(bs,bg);w.append(row);
  const svg=svgEl('svg',{viewBox:'0 0 560 250'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const g=9.81,Vref=72,xr=8720,xc=5200,R=1500,tg=Math.tan(3*Math.PI/180),Dm=g/8,Tapp=Dm-g*Math.sin(3*Math.PI/180),Tmax=0.3*g;
  let s,raf,last;
  const hw=(x,k)=>{const q=(xc-x)/R;return 20*k*q*Math.exp(0.5*(1-q*q));};
  const wd=(x,k)=>-12*k*Math.exp(-(((x-xc)/(0.8*R))**2));
  const X=x=>20+x/9500*520,Y=h=>215-h/520*190;
  function reset(){s={x:0,h:xr*tg,GS:Vref-hw(0,+I.value),ga:false,t:0,trail:[],end:null,shaker:false,maxIAS:0,minIAS:999};}
  function step(dt){const k=+I.value;const H=hw(s.x,k),W=wd(s.x,k);const V=s.GS+H;
    const alpha=-2+7*(Vref/V)**2;let gam,T;
    if(!s.ga){const hgs=(xr-s.x)*tg;gam=Math.max(-6,Math.min(3,-3+(hgs-s.h)/15))*Math.PI/180;T=Math.max(0.05*g,Math.min(Tmax,Tapp+0.25*(Vref-V)));}
    else{T=Tmax;gam=(alpha<=13?15-alpha:2-3*(alpha-13))*Math.PI/180;}
    s.shaker=alpha>13;const D=Dm*(V/Vref)**2;
    s.GS+=(T-D-g*Math.sin(gam))*dt;s.x+=s.GS*dt;s.h+=(V*Math.sin(gam)+W)*dt;s.t+=dt;
    s.V=V;s.al=alpha;s.vs=(V*Math.sin(gam)+W)*196.85;s.th=gam*180/Math.PI+alpha;
    s.maxIAS=Math.max(s.maxIAS,V);s.minIAS=Math.min(s.minIAS,V);
    if(s.h<=0){s.h=0;s.end=(!s.ga&&s.x>xr-250)?'land':'crash';}
    if(s.ga&&s.h>700)s.end='escaped';if(s.x>9400)s.end=s.ga?'escaped':'land';}
  function draw(){svg.innerHTML='';const k=+I.value;
    svg.appendChild(svgEl('line',{x1:0,y1:Y(0),x2:560,y2:Y(0),class:'sk thick'}));svg.appendChild(svgEl('rect',{x:X(xr-250),y:Y(0)-3,width:X(9400)-X(xr-250),height:6,class:'fr',opacity:.5}));
    svg.appendChild(svgEl('line',{x1:X(0),y1:Y(xr*tg),x2:X(xr),y2:Y(0),class:'sk sg dash'}));txt(svg,X(300),Y(xr*tg)-8,'glide slope','tg',10);
    if(k>0.05){for(let i=-1;i<=1;i++)svg.appendChild(svgEl('line',{x1:X(xc+i*500),y1:20,x2:X(xc+i*500),y2:Y(60),class:'sk so','marker-end':'url(#aO)',opacity:.7}));
      svg.appendChild(svgEl('line',{x1:X(xc-400),y1:Y(25),x2:X(xc-2200),y2:Y(25),class:'sk so','marker-end':'url(#aO)'}));svg.appendChild(svgEl('line',{x1:X(xc+400),y1:Y(25),x2:X(xc+2200),y2:Y(25),class:'sk so','marker-end':'url(#aO)'}));
      txt(svg,X(xc-2300),Y(40),'headwind ↑ IAS','to',10);txt(svg,X(xc)-30,16,'downdraught','to',10);txt(svg,X(xc+1100),Y(40),'tailwind ↓ IAS','to',10);}
    if(s){let p='';s.trail.forEach((q,i)=>p+=(i?' L':'M')+X(q[0])+','+Y(q[1]));if(p)svg.appendChild(svgEl('path',{d:p,class:'nf sk sb thick'}));
      const cx=X(s.x),cy=Y(s.h);const gp=svgEl('g',{transform:`translate(${cx},${cy}) rotate(${-(s.th||0)})`});gp.appendChild(svgEl('path',{d:'M-12,0 L10,0 L14,-2 L10,2 L-12,2 L-14,-6 L-10,-1 Z',class:'fr'}));svg.appendChild(gp);
      if(s.V){const fpm=Math.round(s.vs);txt(svg,330,40,`IAS ${(s.V*1.944).toFixed(0)} kt   ${fpm>=0?'↑':'↓'} ${Math.abs(fpm)} fpm   ${(s.h*3.281).toFixed(0)} ft`,'tb',12);
        txt(svg,330,58,`pitch ${s.th.toFixed(1)}°  α ${s.al.toFixed(1)}°`+(s.shaker?'  STICK SHAKER':''),s.shaker?'tr':'tm',11);}}}
  function loop(now){const dt=Math.min(0.1,(now-last)/1000);last=now;for(let i=0;i<Math.round(dt*6/0.02);i++){if(s.end)break;step(0.02);}
    if(Math.round(s.t*10)%5===0)s.trail.push([s.x,s.h]);draw();
    if(s.end){const msg={crash:'<b style="color:var(--warn)">Ground impact.</b> The downdraught and the change from headwind to tailwind took away more energy than the engines could replace.',land:'Landed. '+(+I.value>0.5?'Lucky: the approach was far from stable. With known microburst activity, never continue.':'Fine in light conditions.'),escaped:'<b style="color:var(--key)">Escaped.</b> Max thrust and a fixed ~15° pitch (easing only for the stick shaker) traded the early speed gain for height.'}[s.end];
      out.innerHTML=msg+` IAS went from ${(s.maxIAS*1.944).toFixed(0)} kt to ${(s.minIAS*1.944).toFixed(0)} kt.`+(s.ga?'':' Try again and press GO AROUND as soon as IAS jumps up (the headwind "energy gain" is the warning sign).');return;}
    out.innerHTML=s.ga?'Going around: hold the pitch, don\'t chase the airspeed.':'On the approach: watch the IAS. A sudden gain means a headwind; a downdraught and tailwind come next.';
    raf=requestAnimationFrame(loop);}
  bs.onclick=()=>{cancelAnimationFrame(raf);reset();last=performance.now();raf=requestAnimationFrame(loop);};
  bg.onclick=()=>{if(s&&!s.end)s.ga=true;};
  I.addEventListener('input',()=>{if(!s||s.end){reset();draw();}});reset();draw();out.innerHTML='Press Start. The approach "pilot" holds the glide slope and V<sub>REF</sub> with the autothrottle until you press GO AROUND.';};

/* Propeller blade element: velocity triangle (Ch 16) */
WIDGETS.prop=function(w){
  w.append(el('div',{className:'wt'},'🌀 Propeller blade: TAS + RPM decide the angle of attack'));
  const row=el('div',{className:'row'});row.innerHTML='<label>Propeller <select><option value="fixed">Fixed pitch</option><option value="csu" selected>Constant speed (CSU)</option></select></label><label>Engine <select><option value="on">Power on</option><option value="off">Failed / throttle closed</option></select></label><button>Feather</button>';w.append(row);
  const [typ,eng]=row.querySelectorAll('select');const fb=row.querySelector('button');let feath=false;
  const tas=slider(w,'TAS',0,250,5,60,x=>x+' kt');
  const rpm=slider(w,'RPM (set by prop lever for CSU)',1500,2700,50,2500,x=>x);
  const ba=slider(w,'Blade angle (fixed pitch only)',10,45,1,20,x=>x+'°');
  const svg=svgEl('svg',{viewBox:'0 0 560 260'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const r=0.75*0.95;// 75% radius of 1.9 m prop
  function upd(){svg.innerHTML='';const V=+tas.value*0.5144;let N=+rpm.value;const fixed=typ.value==='fixed',on=eng.value==='on';
    const U=2*Math.PI*r*N/60;let helix=Math.atan2(V,U)*180/Math.PI;let beta=+ba.value;
    if(!fixed){beta=feath?88:(on?helix+4:Math.max(0,helix-3));}
    if(fixed&&!on)N=N*0.6;
    const Uu=2*Math.PI*r*N/60;helix=Math.atan2(V,Uu)*180/Math.PI;const alpha=beta-helix;
    // draw plane of rotation horizontal, TAS vertical (up = forward)
    const ox=360,oy=210,sc=1.1;const ux=ox-Uu*sc,vy=oy-V*sc*2.2;
    svg.appendChild(svgEl('line',{x1:30,y1:oy,x2:540,y2:oy,class:'sk thin dash'}));txt(svg,440,oy+16,'plane of rotation','tm',10);
    svg.appendChild(svgEl('line',{x1:ox,y1:oy,x2:ux,y2:oy,class:'sk sb thick','marker-end':'url(#aB)'}));txt(svg,(ox+ux)/2-30,oy+16,'rotation (RPM)','tb',11);
    svg.appendChild(svgEl('line',{x1:ux,y1:oy,x2:ux,y2:vy,class:'sk sg thick','marker-end':'url(#aG)'}));txt(svg,ux-60,(oy+vy)/2,'TAS','tg',11);
    svg.appendChild(svgEl('line',{x1:ox,y1:oy,x2:ux,y2:vy,class:'sk so thick','marker-end':'url(#aO)'}));txt(svg,ox-150,vy+20,"blade path through the air (sets relative airflow)","to",11);
    // blade chord at beta through origin (leading edge toward rotation direction = left, tilted forward = up)
    const L=70,b=beta*Math.PI/180;const g=svgEl('g',{transform:`translate(${ox},${oy}) rotate(${beta})`});
    g.appendChild(svgEl('path',{d:`M${-L},0 C${-L+10},-10 ${L-30},-8 ${L},0 C${L-30},5 ${-L+10},6 ${-L},0 Z`,class:'fl sk'}));svg.appendChild(g);
    // blade angle arc
    txt(svg,ox+50,oy-10,'β '+beta.toFixed(0)+'°','t',11);txt(svg,ox-200,40,`helix angle ${helix.toFixed(1)}°   α = β − helix = ${alpha.toFixed(1)}°`,alpha<0?'tr':'tb',13);
    const thrust=alpha>0;let msg;
    if(feath)msg='<b>Feathered:</b> blades turned edge-on (≈ zero-lift α). No torque, the propeller stops, drag is minimum. Better climb on one engine, less yaw, lower V<sub>MC</sub>.';
    else if(!on)msg=(fixed?'Engine failed: ':'Engine failed, CSU fines the pitch to try to hold RPM: ')+`α ≈ ${alpha.toFixed(1)}° (negative). Air hits the <b>front</b> of the blade, so the propeller makes <b>drag</b> and drives the engine: <b>windmilling</b> (very high drag). `+(fixed?'':'Pull the prop lever to fully coarse (single) or feather (twin) to reduce it.');
    else if(fixed)msg=`Fixed pitch: as TAS rises at constant RPM, α falls (${alpha.toFixed(1)}°). `+(alpha<1?'<b>Near zero thrust: efficiency → 0.</b>':alpha>10?'Big α at low TAS: lots of thrust but little thrust power (TAS ≈ 0), so low efficiency.':'Near its one best-efficiency speed.')+' More RPM → more α.';
    else msg=`CSU keeps α ≈ 4° (most efficient) by coarsening the blade as TAS rises (β = ${beta.toFixed(0)}°) and holds RPM at ${N}. Efficiency stays high over a wide speed range.`;
    out.innerHTML=msg+'<br>Efficiency = thrust power (thrust × TAS) ÷ shaft power (torque × RPM).';}
  fb.onclick=()=>{feath=!feath;fb.textContent=feath?'Unfeather':'Feather';if(feath){typ.value='csu';eng.value='off';}upd();};
  [typ,eng,tas,rpm,ba].forEach(x=>x.addEventListener('input',()=>{if(x===eng&&eng.value==='on'){feath=false;fb.textContent='Feather';}upd();}));upd();};

/* Gyroscopic precession of a clockwise propeller (Ch 16) */
WIDGETS.gyro=function(w){
  w.append(el('div',{className:'wt'},'🧭 Gyroscopic precession: clockwise propeller, seen from behind'));
  const row=el('div',{className:'row'});const acts=[['pu','Pitch up'],['pd','Pitch down'],['yl','Yaw left'],['yr','Yaw right']];const bts=acts.map(([k,t])=>{const b=el('button',{},t);b.dataset.k=k;row.append(b);return b;});w.append(row);
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  // force applied (forward) at: pu → bottom, pd → top, yl → right, yr → left; emerges 90° clockwise
  const map={pu:['bottom',90,'right yaw'],pd:['top',270,'left yaw'],yl:['right',0,'pitch up'],yr:['left',180,'pitch down']};
  function draw(k){svg.innerHTML='';const cx=200,cy=115,R=90;
    svg.appendChild(svgEl('circle',{cx,cy,r:R,class:'nf sk thin dash'}));svg.appendChild(svgEl('circle',{cx,cy,r:8,class:'fl sk'}));
    svg.appendChild(svgEl('path',{d:`M${cx+R*0.7},${cy-R*0.7} A${R} ${R} 0 0 1 ${cx+R*0.7},${cy+R*0.7}`,class:'nf sk sb thick','marker-end':'url(#aB)'}));txt(svg,cx+R-10,cy-R+4,'rotation (clockwise)','tb',11);
    txt(svg,cx-14,cy-R-6,'top','tm',10);txt(svg,cx-22,cy+R+16,'bottom','tm',10);txt(svg,cx-R-34,cy+4,'left','tm',10);txt(svg,cx+R+6,cy+4,'right','tm',10);
    if(!k){out.innerHTML='Pick a manoeuvre. Gyroscopic effect only happens <b>while</b> the aircraft is pitching or yawing.';return;}
    const [where,ang,res]=map[k];const P={top:[0,-1],bottom:[0,1],left:[-1,0],right:[1,0]}[where];
    const px=cx+P[0]*R,py=cy+P[1]*R;svg.appendChild(svgEl('circle',{cx:px,cy:py,r:10,class:'fr',opacity:.6}));txt(svg,px-30,py+(P[1]>=0?28:-14),'push forward here','tr',10);
    // emerges 90° clockwise (screen clockwise)
    const Q=[-P[1],P[0]];const qx=cx+Q[0]*R,qy=cy+Q[1]*R;svg.appendChild(svgEl('circle',{cx:qx,cy:qy,r:10,class:'fl sk sg thick'}));txt(svg,qx-30,qy+(Q[1]>=0?28:-14),'acts here','tg',10);
    svg.appendChild(svgEl('path',{d:`M${px},${py} A${R} ${R} 0 0 1 ${qx},${qy}`,class:'nf sk sg','marker-end':'url(#aG)'}));
    txt(svg,330,90,acts.find(a=>a[0]===k)[1]+' →','t',16);txt(svg,330,120,res.toUpperCase(),'tg',20);
    out.innerHTML=`${acts.find(a=>a[0]===k)[1]}: imagine a forward push on the <b>${where}</b> of the disc. Precession moves it <b>90° on in the direction of rotation</b>, so the result is <b>${res}</b>. Contra-rotating propellers cancel this.`;}
  bts.forEach(b=>b.onclick=()=>draw(b.dataset.k));draw(null);};

/* ===== Non-slider interactions ===== */
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
function cssv(el,name,fb){const v=getComputedStyle(el).getPropertyValue(name).trim();return v||fb;}
function onVisible(node,start,stop){new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop())).observe(node);}

/* Live potential flow around a Joukowski aerofoil: drag to change α (Ch 4) */
WIDGETS.flowfield=function(w){
  w.append(el('div',{className:'wt'},'🌬️ Live airflow round a wing: drag up/down on the picture to change angle of attack'));
  const row=el('div',{className:'row'});row.innerHTML='<label><input type="checkbox" checked> Circulation (Kutta condition: air leaves the sharp trailing edge smoothly)</label><button>Fresh particles</button>';w.append(row);
  const kut=row.querySelector('input'),rb=row.querySelector('button');
  const cv=el('canvas');cv.width=1120;cv.height=520;cv.style.cssText='width:100%;height:auto;touch-action:none;cursor:ns-resize;border-radius:8px';w.append(cv);
  const out=el('div',{className:'out'});w.append(out);const ctx=cv.getContext('2d');
  const C=(a,b)=>[a,b],add=(p,q)=>[p[0]+q[0],p[1]+q[1]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]],
    div=(p,q)=>{const d=q[0]*q[0]+q[1]*q[1];return[(p[0]*q[0]+p[1]*q[1])/d,(p[1]*q[0]-p[0]*q[1])/d];},ex=t=>[Math.cos(t),Math.sin(t)],ab=p=>Math.hypot(p[0],p[1]),
    sq=p=>{const r=Math.sqrt(ab(p)),t=Math.atan2(p[1],p[0])/2;return[r*Math.cos(t),r*Math.sin(t)];};
  const eps=0.09,mu=0.09,c=C(-eps,mu),a=Math.hypot(1+eps,mu),beta=Math.atan2(mu,1+eps);
  const J=z=>add(z,div([1,0],z));const zle=sub(c,[a,0]);const chord=J([1,0])[0]-J(zle)[0];
  let al=5,parts=[],raf=null;const S=160,cx=560,cy=260;
  const toScr=Z=>{const r=mul(Z,ex(-al*Math.PI/180));return[cx+r[0]*S,cy-r[1]*S];};
  const fromScr=(x,y)=>mul([(x-cx)/S,(cy-y)/S],ex(al*Math.PI/180));
  const Jinv=Z=>{const r=sq(sub(mul(Z,Z),[4,0]));let z=div(add(Z,r),[2,0]);if(ab(sub(z,c))<a)z=div(sub(Z,r),[2,0]);return z;};
  function vel(z){const A=al*Math.PI/180,zc=sub(z,c),G=kut.checked?4*Math.PI*a*Math.sin(A+beta):0;
    let wv=sub(ex(-A),mul(div([a*a,0],mul(zc,zc)),ex(A)));wv=add(wv,div([0,G/(2*Math.PI)],zc));const Jp=sub([1,0],div([1,0],mul(z,z)));
    const W=div(wv,Jp);const dZ=[W[0],-W[1]];return{dz:div(dZ,Jp),sp:ab(W)};}
  function seed(x){const y=Math.random()*cv.height;return{z:Jinv(fromScr(x===undefined?Math.random()*cv.width:x,y)),sp:1};}
  function reset(){parts=[];for(let i=0;i<700;i++)parts.push(seed());ctx.clearRect(0,0,cv.width,cv.height);}
  function shape(){ctx.beginPath();for(let i=0;i<=120;i++){const p=toScr(J(add(c,mul([a,0],ex(i/120*2*Math.PI)))));i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}
    ctx.closePath();ctx.fillStyle=cssv(w,'--line','#ccc');ctx.fill();ctx.strokeStyle=cssv(w,'--ink','#222');ctx.lineWidth=2;ctx.stroke();}
  function frame(){render();raf=requestAnimationFrame(frame);}
  function render(){ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,0.13)';ctx.fillRect(0,0,cv.width,cv.height);ctx.globalCompositeOperation='source-over';
    for(const p of parts){for(let k=0;k<2;k++){const v=vel(p.z);let d=v.dz;const m=ab(d)*0.012;if(m>0.04)d=[d[0]*0.04/m,d[1]*0.04/m];
        const zn=add(p.z,[d[0]*0.012,d[1]*0.012]);p.z=zn;p.sp=v.sp;}
      const s=toScr(J(p.z));if(!(s[0]<cv.width+5)||s[0]<-50||s[1]<-50||s[1]>cv.height+50||ab(sub(p.z,c))<a*1.002||isNaN(s[0])){Object.assign(p,seed(-5-Math.random()*60));continue;}
      ctx.fillStyle=p.sp>1.12?'#2563eb':p.sp<0.88?'#ea580c':'#64748b';ctx.fillRect(s[0]-1.6,s[1]-1.6,3.2,3.2);}
    shape();const CL=kut.checked?2*4*Math.PI*a*Math.sin(al*Math.PI/180+beta)/chord:0;
    ctx.fillStyle=cssv(w,'--ink','#222');ctx.font='26px system-ui';ctx.fillText(`α = ${al.toFixed(1)}°    C_L ≈ ${CL.toFixed(2)}`,20,40);
    if(kut.checked&&CL>0){ctx.strokeStyle='#16a34a';ctx.lineWidth=6;const L=Math.min(200,CL*110);ctx.beginPath();ctx.moveTo(cx-20,cy-30);ctx.lineTo(cx-20,cy-30-L);ctx.stroke();ctx.fillStyle='#16a34a';ctx.fillText('lift',cx-5,cy-40-L+20);}}
  function msg(){out.innerHTML='<span style="color:#2563eb">■</span> faster than free stream (lower pressure) &nbsp; <span style="color:#ea580c">■</span> slower (higher pressure)<br>'+
    (kut.checked?(al>14?'Note: this ideal-flow model never stalls. A real wing would separate and stall at about 15–16°.':'Watch the upwash ahead of the wing, the fast flow over the top and the downwash behind. More α → more circulation → more lift.'):
    '<b>No circulation:</b> air whips round the sharp trailing edge and the rear stagnation point sits on top of the wing. That gives zero lift, and real air can\'t do it. Viscosity makes the flow leave the trailing edge smoothly (Kutta condition), which creates the circulation that <b>is</b> the lift.');}
  let drag=null;cv.addEventListener('pointerdown',e=>{drag={y:e.clientY,a:al};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!drag)return;al=Math.max(-8,Math.min(20,drag.a+(drag.y-e.clientY)*0.08));ctx.clearRect(0,0,cv.width,cv.height);msg();if(!raf)render();});
  cv.addEventListener('pointerup',()=>{drag=null;});
  kut.addEventListener('change',()=>{reset();msg();if(!raf)render();});rb.onclick=()=>{reset();if(!raf)render();};
  reset();msg();for(let i=0;i<40;i++){for(const p of parts){const v=vel(p.z);let d=v.dz;const m=ab(d)*0.012;if(m>0.04)d=[d[0]*0.04/m,d[1]*0.04/m];p.z=add(p.z,[d[0]*0.012,d[1]*0.012]);}}
  render();raf=null;onVisible(cv,()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);},()=>{cancelAnimationFrame(raf);raf=null;});};

/* Bank the aircraft by dragging a wing (Ch 12) */
WIDGETS.bankdrag=function(w){
  w.append(el('div',{className:'wt'},'✋ Grab a wing and roll the aircraft: watch the lift vector split'));
  w.append(el('div',{className:'hint'},'Level turn at constant height. Drag a wing tip up or down; double-click to level the wings.'));
  const svg=svgEl('svg',{viewBox:'0 0 560 300',style:'touch-action:none'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  let ph=30,drag=null;const cx=280,cy=170;
  function draw(){svg.innerHTML='';const r=ph*Math.PI/180,n=1/Math.cos(r);
    svg.appendChild(svgEl('line',{x1:20,y1:cy,x2:540,y2:cy,class:'sk thin dash'}));txt(svg,24,cy-6,'horizon','tm',10);
    const g=svgEl('g',{transform:`rotate(${ph} ${cx} ${cy})`});g.appendChild(svgEl('rect',{x:cx-200,y:cy-5,width:400,height:10,rx:5,class:'fl sk',style:'cursor:grab'}));
    g.appendChild(svgEl('circle',{cx,cy,r:18,class:'fl sk'}));g.appendChild(svgEl('rect',{x:cx-3,y:cy-48,width:6,height:30,class:'fl sk'}));
    for(const s of[-1,1])g.appendChild(svgEl('circle',{cx:cx+s*200,cy,r:12,class:'fr',opacity:.35,style:'cursor:grab'}));svg.appendChild(g);
    const L=Math.min(150,70*n),lx=cx+L*Math.sin(r),ly=cy-L*Math.cos(r);
    arrow(svg,cx,cy,lx,ly,'sb','aB',4);txt(svg,lx+6,ly-4,`lift = ${n.toFixed(2)} W`,'tb',12);
    if(Math.abs(ph)>1){arrow(svg,cx,cy,cx,cy-70,'sg','aG',2.5);txt(svg,cx-92,cy-62,'L cos φ = W','tg',11);
      arrow(svg,cx,cy,lx,cy,'so','aO',2.5);txt(svg,(cx+lx)/2-40,cy+22,'L sin φ (turns it)','to',11);
      svg.appendChild(svgEl('line',{x1:lx,y1:ly,x2:lx,y2:cy,class:'sk thin dash'}));}
    arrow(svg,cx,cy,cx,cy+70,'sr','aR',3);txt(svg,cx+6,cy+82,'W','tr',12);
    txt(svg,20,24,`bank φ = ${Math.abs(ph).toFixed(0)}° ${ph>0?'right':ph<0?'left':''}`,'t',15);
    const V=150*0.5144,rad=Math.abs(ph)>0.5?V*V/(9.81*Math.tan(Math.abs(r))):Infinity,rate=Math.abs(ph)>0.5?9.81*Math.tan(Math.abs(r))/V*180/Math.PI:0;
    out.innerHTML=`Load factor n = 1/cos φ = <b>${n.toFixed(2)} g</b> · stall speed × √n = <b>×${Math.sqrt(n).toFixed(2)}</b> · at 150 kt TAS: radius <b>${isFinite(rad)?Math.round(rad)+' m':'∞'}</b>, rate <b>${rate.toFixed(1)}°/s</b>`+
      (Math.abs(ph)>=66?' <b style="color:var(--warn)">≥ 66°: past a jet\'s 2.5 g limit!</b>':Math.abs(ph)>=60?' (60° = 2 g)':'')+'<br>The vertical part must still equal weight, so total lift (and α) must grow as you bank.';}
  const ang=e=>{const p=svgPt(svg,e);return Math.atan2(p.y-cy,p.x-cx)*180/Math.PI;};
  svg.addEventListener('pointerdown',e=>{const a=ang(e);drag={a,ph};svg.setPointerCapture(e.pointerId);});
  svg.addEventListener('pointermove',e=>{if(!drag)return;let d=ang(e)-drag.a;if(d>180)d-=360;if(d<-180)d+=360;
    const p=svgPt(svg,e);if(p.x<cx)d=d;ph=Math.max(-75,Math.min(75,drag.ph+d));draw();});
  svg.addEventListener('pointerup',()=>drag=null);svg.addEventListener('dblclick',()=>{ph=0;draw();});draw();};

/* Clickable airspeed indicator with draggable needle (Ch 14) */
WIDGETS.asidial=function(w){
  w.append(el('div',{className:'wt'},'🎯 Airspeed indicator markings: click an arc or line, or drag the needle'));
  const box=el('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:center'});w.append(box);
  const svg=svgEl('svg',{viewBox:'0 0 300 300',style:'max-width:320px;touch-action:none;flex:0 0 300px'});box.append(svg);
  const info=el('div',{className:'out',style:'flex:1;min-width:220px'});box.append(info);
  const cx=150,cy=150,v0=40,v1=220,th=v=>(-150+(v-v0)/(v1-v0)*300)*Math.PI/180,P=(r,v)=>[cx+r*Math.sin(th(v)),cy-r*Math.cos(th(v))];
  const arc=(r,a,b)=>{const p=P(r,a),q=P(r,b);return`M${p[0]},${p[1]} A${r} ${r} 0 ${(b-a)/(v1-v0)*300>180?1:0} 1 ${q[0]},${q[1]}`;};
  const M={white:['White arc: 55–110 kt','Flap operating range. Bottom = <b>V<sub>S0</sub></b> (stall speed, landing configuration, flaps down). Top = <b>V<sub>FE</sub></b> (max speed with flaps extended).'],
    green:['Green arc: 65–150 kt','Normal operating range. Bottom = <b>V<sub>S1</sub></b> (stall speed, clean/specified configuration). Top = <b>V<sub>NO</sub></b> (max structural cruising speed).'],
    yellow:['Yellow arc: 150–190 kt','Caution range, V<sub>NO</sub> to V<sub>NE</sub>. Fly here <b>only in smooth air</b>, and then with caution.'],
    red:['Red radial line: 190 kt','<b>V<sub>NE</sub></b>, never exceed speed = 0.9 V<sub>D</sub>. Above it, flutter, structural failure and control problems become possible.'],
    blue:['Blue radial line: 95 kt','<b>V<sub>YSE</sub></b> (twins): best single-engine rate of climb, the "blue line" speed after an engine failure.'],
    vmc:['Red radial line (low): 80 kt','<b>V<sub>MC</sub></b> (twins): minimum control speed with the critical engine inoperative. Below it, full rudder can\'t stop the yaw.']};
  let needle=120,sel=null;
  function where(v){const z=[];if(v<55)z.push('below V<sub>S0</sub>: <b>stalled</b> in any configuration');else{if(v<=110)z.push('white arc (flaps allowed)');if(v>=65&&v<=150)z.push('green arc (normal)');else if(v<65)z.push('below V<sub>S1</sub>: needs flaps to stay flying');
    if(v>150&&v<=190)z.push('yellow arc (smooth air only)');if(v>190)z.push('<b style="color:var(--warn)">above V<sub>NE</sub>!</b>');if(v>110)z.push('flaps must be up (above V<sub>FE</sub>)');}return z.join('; ');}
  function draw(){svg.innerHTML='';svg.appendChild(svgEl('circle',{cx,cy,r:140,fill:'#1e293b'}));
    const band=(k,r,a,b,col,wd)=>{const pth=svgEl('path',{d:arc(r,a,b),fill:'none',stroke:col,'stroke-width':sel===k?wd+5:wd,style:'cursor:pointer'});pth.onclick=e=>{e.stopPropagation();sel=k;draw();};svg.appendChild(pth);};
    band('white',104,55,110,'#f8fafc',8);band('green',115,65,150,'#22c55e',10);band('yellow',115,150,190,'#facc15',10);
    const radial=(k,v,col)=>{const p=P(96,v),q=P(126,v);const l=svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:col,'stroke-width':sel===k?8:5,style:'cursor:pointer'});l.onclick=e=>{e.stopPropagation();sel=k;draw();};svg.appendChild(l);};
    radial('red',190,'#ef4444');radial('blue',95,'#3b82f6');radial('vmc',80,'#ef4444');
    for(let v=v0;v<=v1;v+=10){const p=P(v%20?128:124,v),q=P(134,v);svg.appendChild(svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#e2e8f0','stroke-width':1.5}));
      if(v%40===0){const t=P(84,v);const tx=txt(svg,t[0],t[1]+4,v,'',12);tx.setAttribute('fill','#e2e8f0');tx.setAttribute('text-anchor','middle');}}
    const k=txt(svg,cx,cy+50,'KNOTS','',10);k.setAttribute('fill','#94a3b8');k.setAttribute('text-anchor','middle');
    const n=P(118,needle);svg.appendChild(svgEl('line',{x1:cx,y1:cy,x2:n[0],y2:n[1],stroke:'#fff','stroke-width':4,'stroke-linecap':'round',style:'cursor:grab'}));svg.appendChild(svgEl('circle',{cx,cy,r:8,fill:'#94a3b8'}));
    info.innerHTML=(sel?`<b>${M[sel][0]}</b><br>${M[sel][1]}<br><br>`:'Click any coloured arc or line.<br><br>')+`Needle <b>${Math.round(needle)} kt</b>: ${where(needle)}.`+'<br><span style="font-size:.8rem;opacity:.7">Example light twin. Large jets use V<sub>MO</sub>/M<sub>MO</sub> (a "barber pole") instead of arcs.</span>';}
  let dr=false;const setN=e=>{const p=svgPt(svg,e);let t=Math.atan2(p.x-cx,cy-p.y)*180/Math.PI;needle=Math.max(v0,Math.min(v1,v0+(t+150)/300*(v1-v0)));draw();};
  svg.addEventListener('pointerdown',e=>{if(e.target.tagName==='path')return;dr=true;svg.setPointerCapture(e.pointerId);setN(e);});
  svg.addEventListener('pointermove',e=>{if(dr)setN(e);});svg.addEventListener('pointerup',()=>dr=false);draw();};

/* Hover over the atmosphere (Ch 2) */
WIDGETS.atmoshover=function(w){
  w.append(el('div',{className:'wt'},'🖱️ Move your mouse (or finger) up and down the chart to read the atmosphere'));
  const svg=svgEl('svg',{viewBox:'0 0 560 320',style:'touch-action:none;cursor:crosshair'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const x0=60,x1=540,y0=290,y1=20,H=50000,Y=h=>y0-h/H*(y0-y1),Xf=f=>x0+f*(x1-x0),XT=t=>x0+(t+70)/90*(x1-x0);
  const base=svgEl('g');svg.appendChild(base);const hov=svgEl('g');svg.appendChild(hov);
  plotAxes(base,x0,y0,x1-x0+10,y0-y1+10,'','altitude');
  for(let h=0;h<=H;h+=10000){txt(base,8,Y(h)+4,(h/1000)+'k ft','tm',10);base.appendChild(svgEl('line',{x1:x0,y1:Y(h),x2:x1,y2:Y(h),class:'sk thin',opacity:.2}));}
  txt(base,x0,y0+22,'0','tm',10);txt(base,x1-50,y0+22,'100% of sea level','tm',10);txt(base,x0+140,y0+22,'pressure / density as % of sea level','tm',10);
  const curve=(f,cls)=>{let d='';for(let h=0;h<=H;h+=500)d+=(d?' L':'M')+f(h)+','+Y(h);base.appendChild(svgEl('path',{d,class:'nf sk thick '+cls}));};
  curve(h=>Xf(isa(h).p/101325),'sg');curve(h=>Xf(isa(h).sigma),'sb');curve(h=>XT(isa(h).T-273.15),'sr');
  base.appendChild(svgEl('line',{x1:x0,y1:Y(36089),x2:x1,y2:Y(36089),class:'sk so dash'}));txt(base,x1-150,Y(36089)-6,'tropopause 36 089 ft','to',11);
  for(const t of[-60,-40,-20,0,20])txt(base,XT(t)-8,y1-6,t+'°C','tr',10);txt(base,XT(10)-20,Y(3000),'temperature','tr',11);txt(base,Xf(0.62),Y(13000),'pressure','tg',11);txt(base,Xf(0.36),Y(22000),'density','tb',11);
  function show(h){hov.innerHTML='';const s=isa(h);hov.appendChild(svgEl('line',{x1:x0,y1:Y(h),x2:x1,y2:Y(h),class:'sk'}));
    for(const[x,cls]of[[Xf(s.p/101325),'fr'],[Xf(s.sigma),'fr'],[XT(s.T-273.15),'fr']])hov.appendChild(svgEl('circle',{cx:x,cy:Y(h),r:5,class:cls}));
    out.innerHTML=`<b>${Math.round(h).toLocaleString()} ft</b>: temperature <b>${(s.T-273.15).toFixed(1)} °C</b> · pressure <b>${(s.p/100).toFixed(0)} hPa</b> (${(s.p/1013.25).toFixed(0)}%) · density <b>${s.rho.toFixed(3)} kg/m³</b> (${(s.sigma*100).toFixed(0)}%) · speed of sound <b>${s.a.toFixed(0)} kt</b>`+
      (h>36089?'<br>Above the tropopause: temperature constant at −56.5 °C, pressure and density keep falling.':h>17000&&h<19500?'<br>Around 18 000 ft pressure is about half its sea-level value.':h>21000&&h<23500?'<br>Around 22 000 ft density is about half.':'<br>Below the tropopause temperature falls about 2 °C per 1000 ft.');}
  const mv=e=>{const p=svgPt(svg,e);show(Math.max(0,Math.min(H,(y0-p.y)/(y0-y1)*H)));};
  svg.addEventListener('pointermove',mv);svg.addEventListener('pointerdown',mv);show(10000);};

/* Click-to-learn aerofoil parts (Ch 4) */
WIDGETS.aerofoilparts=function(w){
  w.append(el('div',{className:'wt'},'🔍 Aerofoil words: click a name, or click on the drawing'));
  const chips=el('div',{className:'row chips'});w.append(chips);
  const svg=svgEl('svg',{viewBox:'0 0 560 230'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  const x0=90,y0=120,c=380,al=7,R=al*Math.PI/180;const pt=(x,y)=>[x0+x*c*Math.cos(R)+y*c*Math.sin(R),y0+x*c*Math.sin(R)-y*c*Math.cos(R)];
  const P=AF;let iLE=0;P.forEach((q,i)=>{if(q[0]<P[iLE][0])iLE=i;});const up=P.slice(0,iLE+1).slice().reverse(),lo=P.slice(iLE);
  const interp=(arr,x)=>{for(let i=1;i<arr.length;i++)if(arr[i][0]>=x){const[a0,b0]=arr[i-1],[a1,b1]=arr[i];return b0+(b1-b0)*(x-a0)/((a1-a0)||1);}return arr[arr.length-1][1];};
  let tmax=0,xt=0,cmax=0,xc=0;const cam=[];for(let x=0;x<=1.0001;x+=0.02){const u=interp(up,x),l=interp(lo,x);cam.push([x,(u+l)/2]);if(u-l>tmax){tmax=u-l;xt=x;}if((u+l)/2>cmax){cmax=(u+l)/2;xc=x;}}
  const path=pts=>'M'+pts.map(q=>pt(q[0],q[1]).map(v=>v.toFixed(1)).join(',')).join(' L');
  const D={le:['Leading edge','The front of the aerofoil, where the air first meets it.'],te:['Trailing edge','The sharp back edge, where the upper and lower flows meet again.'],
    chord:['Chord line','Straight line from the leading edge to the trailing edge. Its length is the <b>chord</b>.'],
    camber:['Mean camber line','Line drawn halfway between the upper and lower surfaces. If it lies above the chord line the aerofoil is <b>cambered</b>; if it equals the chord line it is <b>symmetrical</b>.'],
    thick:['Maximum thickness','Biggest distance between upper and lower surfaces. Thickness ÷ chord = <b>t/c ratio</b> (here about '+(tmax*100).toFixed(0)+'%, at '+(xt*100).toFixed(0)+'% chord).'],
    mcam:['Maximum camber','Biggest distance between the camber line and the chord line (here about '+(cmax*100).toFixed(1)+'% of chord, at '+(xc*100).toFixed(0)+'%).'],
    upper:['Upper surface','The top surface. The air speeds up most here, giving the lower pressure.'],lower:['Lower surface','The bottom surface.'],
    raf:['Relative airflow','Air approaching the wing, parallel to and opposite the flight path, undisturbed by the wing.'],
    aoa:['Angle of attack (α)','Angle between the <b>chord line</b> and the <b>relative airflow</b>. Here '+al+'°.'],
    inc:['Angle of incidence','Fixed angle between the wing\'s chord line and the aircraft\'s longitudinal axis (set when the aircraft is built). Here '+(al-3)+'°. Not the same as α.']};
  let sel='aoa';const btn={};Object.keys(D).forEach(k=>{const b=el('button',{},D[k][0]);b.onclick=()=>{sel=k;draw();};btn[k]=b;chips.append(b);});
  function draw(){svg.innerHTML='';const hi=k=>sel===k;
    const add=(k,node,cls)=>{node.setAttribute('class',(hi(k)?'sk sr thick ':'sk ')+(cls||''));node.style.cursor='pointer';node.addEventListener('click',()=>{sel=k;draw();});svg.appendChild(node);
      const hit=node.cloneNode();hit.setAttribute('class','');hit.setAttribute('stroke','transparent');hit.setAttribute('stroke-width','14');hit.setAttribute('fill','none');hit.removeAttribute('marker-end');hit.style.cursor='pointer';hit.addEventListener('click',()=>{sel=k;draw();});svg.appendChild(hit);};
    svg.appendChild(svgEl('path',{d:afPath(x0,y0,c,al),class:'fl'}));
    add('upper',svgEl('path',{d:path(up),fill:'none'}),'nf');add('lower',svgEl('path',{d:path(lo),fill:'none'}),'nf');
    const A=pt(0,0),B=pt(1,0);add('chord',svgEl('line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1]}),'dash');
    add('camber',svgEl('path',{d:path(cam),fill:'none'}),'nf dash');
    const t1=pt(xt,interp(up,xt)),t2=pt(xt,interp(lo,xt));add('thick',svgEl('line',{x1:t1[0],y1:t1[1],x2:t2[0],y2:t2[1]}),'thick');
    const m1=pt(xc,cmax),m2=pt(xc,0);add('mcam',svgEl('line',{x1:m1[0],y1:m1[1],x2:m2[0],y2:m2[1]}),'thick');
    add('le',svgEl('circle',{cx:A[0],cy:A[1],r:hi('le')?9:6,fill:'none'}));add('te',svgEl('circle',{cx:B[0],cy:B[1],r:hi('te')?9:6,fill:'none'}));
    add('raf',svgEl('line',{x1:10,y1:y0,x2:x0-10,y2:y0,'marker-end':'url(#aK)'}));svg.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0+c+40,y2:y0,class:'sk thin dash',opacity:.5}));
    const ex=pt(1.12,0);svg.appendChild(svgEl('line',{x1:B[0],y1:B[1],x2:ex[0],y2:ex[1],class:'sk thin dash'}));
    const ra=80;add('aoa',svgEl('path',{d:`M${x0+ra},${y0} A${ra} ${ra} 0 0 1 ${x0+ra*Math.cos(R)},${y0+ra*Math.sin(R)}`,fill:'none'}),'nf');txt(svg,x0+ra+4,y0+12,'α','t',13);
    const R2=3*Math.PI/180,ax=pt(0,0);svg.appendChild(svgEl('line',{x1:ax[0]-20,y1:ax[1]-20*Math.tan(R2),x2:ax[0]+460*Math.cos(R2),y2:ax[1]+460*Math.sin(R2),class:'sk sg thin dash'}));txt(svg,x0+300,y0+38,'longitudinal axis','tg',10);
    const ri=130;add('inc',svgEl('path',{d:`M${x0+ri*Math.cos(R2)},${y0+ri*Math.sin(R2)} A${ri} ${ri} 0 0 1 ${x0+ri*Math.cos(R)},${y0+ri*Math.sin(R)}`,fill:'none'}),'nf sg');
    txt(svg,14,y0-8,'relative airflow','tm',10);
    Object.entries(btn).forEach(([k,b])=>{b.style.background=k===sel?'var(--acc)':'';b.style.color=k===sel?'#fff':'';});
    out.innerHTML=`<b>${D[sel][0]}</b>: ${D[sel][1]}`;}
  draw();};

/* Nudge the nose and let go: static stability (Ch 10) */
WIDGETS.pitchflick=function(w){
  w.append(el('div',{className:'wt'},'👆 Drag the nose up or down, then let go'));
  const chips=el('div',{className:'row'});const opts=[['fwd','CG ahead of neutral point (stable)'],['np','CG at neutral point (neutral)'],['aft','CG behind neutral point (unstable)']];
  let mode='fwd';const bs=opts.map(([k,t])=>{const b=el('button',{},t);b.onclick=()=>{mode=k;th=0;om=0;hist=[];paint();};chips.append(b);return b;});w.append(chips);
  const svg=svgEl('svg',{viewBox:'0 0 560 260',style:'touch-action:none'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  let th=0,om=0,hist=[],drag=false,raf=null,dead=false;const cx=200,cy=120;
  function paint(){bs.forEach((b,i)=>{const on=opts[i][0]===mode;b.style.background=on?'var(--acc)':'';b.style.color=on?'#fff':'';});
    svg.innerHTML='';svg.appendChild(svgEl('line',{x1:20,y1:cy,x2:380,y2:cy,class:'sk thin dash'}));
    const g=svgEl('g',{transform:`rotate(${-th} ${cx} ${cy})`,style:'cursor:grab'});
    g.appendChild(svgEl('path',{d:`M${cx-150},${cy-4} L${cx+120},${cy-8} Q${cx+160},${cy} ${cx+120},${cy+8} L${cx-150},${cy+4} Z`,class:'fl sk'}));
    g.appendChild(svgEl('path',{d:`M${cx-150},${cy-4} L${cx-165},${cy-40} L${cx-135},${cy-40} L${cx-115},${cy-5} Z`,class:'fl sk'}));
    g.appendChild(svgEl('circle',{cx:cx+150,cy,r:16,class:'fr',opacity:.3}));
    const cgx={fwd:cx+25,np:cx,aft:cx-30}[mode];g.appendChild(svgEl('circle',{cx:cgx,cy,r:6,class:'fr'}));txt(g,cgx-10,cy+24,'CG','tr',10);
    g.appendChild(svgEl('line',{x1:cx,y1:cy-14,x2:cx,y2:cy+14,class:'sk sb'}));txt(g,cx-8,cy-18,'NP','tb',10);svg.appendChild(g);
    txt(svg,20,24,`pitch ${th.toFixed(1)}°`,'t',14);
    // trace
    const tx=400,ty=120;svg.appendChild(svgEl('rect',{x:tx,y:30,width:150,height:180,class:'nf sk thin'}));svg.appendChild(svgEl('line',{x1:tx,y1:ty,x2:tx+150,y2:ty,class:'sk thin dash'}));txt(svg,tx+4,26,'pitch vs time','tm',10);
    if(hist.length>1){let d='';hist.forEach((v,i)=>d+=(i?' L':'M')+(tx+i*150/300)+','+Math.max(30,Math.min(210,ty-v*2.5)));svg.appendChild(svgEl('path',{d,class:'nf sk sr'}));}}
  const K={fwd:6,np:0,aft:-2.5}[mode];
  function step(){const k={fwd:6,np:0,aft:-2.2}[mode];const dt=1/60;const acc=-k*th-1.1*om;om+=acc*dt;th+=om*dt;if(mode==='np')om*=0.97;
    hist.push(th);if(hist.length>300)hist.shift();
    if(Math.abs(th)>35){th=Math.sign(th)*35;dead=true;}paint();
    const settled=Math.abs(th)<0.05&&Math.abs(om)<0.05;
    out.innerHTML=mode==='fwd'?'<b>Positive static stability:</b> the tail\'s restoring moment pushes the nose back. (With damping it settles: dynamically stable too.)':mode==='np'?'<b>Neutral:</b> no restoring moment. The nose just stays wherever it ends up.':'<b>Unstable:</b> the disturbance makes a moment that increases it. The pitch keeps diverging.'+(dead?' <b style="color:var(--warn)">Departed!</b>':'');
    if(dead||(settled&&mode!=='aft')||(mode==='np'&&Math.abs(om)<0.01)){raf=null;return;}raf=requestAnimationFrame(step);}
  const ang=e=>{const p=svgPt(svg,e);return -Math.atan2(p.y-cy,p.x-cx)*180/Math.PI;};
  svg.addEventListener('pointerdown',e=>{drag=true;dead=false;cancelAnimationFrame(raf);svg.setPointerCapture(e.pointerId);hist=[];});
  svg.addEventListener('pointermove',e=>{if(!drag)return;let a=ang(e);if(Math.abs(a)>90)a=Math.sign(a)*(180-Math.abs(a));th=Math.max(-20,Math.min(20,a));om=0;paint();out.innerHTML='Let go to see what the aircraft does.';});
  svg.addEventListener('pointerup',()=>{if(!drag)return;drag=false;raf=requestAnimationFrame(step);});
  paint();out.innerHTML='Pick a CG position, then grab the aircraft and tilt it (a "disturbance"). Release to watch.';};

/* Flutter animation (Ch 14) */
WIDGETS.flutter=function(w){
  w.append(el('div',{className:'wt'},'📳 Aileron flutter: play the animation'));
  const row=el('div',{className:'row'});row.innerHTML='<button>▶ Play</button><button>💨 Gust kick</button><label><input type="checkbox"> Mass balance (aileron CG moved onto the hinge)</label><label><input type="checkbox" checked> Flying above the flutter speed</label>';w.append(row);
  const [bp,bk]=row.querySelectorAll('button');const [mb,fast]=row.querySelectorAll('input');
  const svg=svgEl('svg',{viewBox:'0 0 560 240'});w.append(svg);const out=el('div',{className:'out'});w.append(out);
  let t=0,A=0.15,run=false,raf=null,last=0,hist=[],broke=false;
  function draw(){svg.innerHTML='';const wt=2*Math.PI*1.2*t;const h=-A*45*Math.sin(wt),tw=A*14*Math.sin(wt+Math.PI/2),lag=mb.checked?0:Math.PI*0.5,dl=A*(mb.checked?6:28)*Math.sin(wt-lag+Math.PI/2);
    const cx=200,cy=110+h;const g=svgEl('g',{transform:`rotate(${-tw} ${cx} ${cy})`});
    g.appendChild(svgEl('path',{d:`M${cx-130},${cy} C${cx-130},${cy-22} ${cx-40},${cy-24} ${cx+60},${cy-10} L${cx+60},${cy+8} C${cx-40},${cy+14} ${cx-130},${cy+18} ${cx-130},${cy} Z`,class:'fl sk'}));
    const ag=svgEl('g',{transform:`rotate(${dl} ${cx+62} ${cy})`});ag.appendChild(svgEl('path',{d:`M${cx+62},${cy-9} L${cx+130},${cy} L${cx+62},${cy+8} Z`,class:'fr',opacity:.8}));
    ag.appendChild(svgEl('circle',{cx:mb.checked?cx+62:cx+90,cy,r:4,class:'fl sk'}));if(mb.checked){ag.appendChild(svgEl('circle',{cx:cx+52,cy,r:7,fill:'#475569'}));}g.appendChild(ag);
    g.appendChild(svgEl('circle',{cx:cx+62,cy,r:3,class:'sk'}));g.appendChild(svgEl('line',{x1:cx-40,y1:cy-30,x2:cx-40,y2:cy+30,class:'sk sg thin dash'}));svg.appendChild(g);
    txt(svg,20,22,'wing section (side view) + aileron','tm',11);txt(svg,140,232,'flexural / torsional axis (green)','tg',10);
    const tx=380;svg.appendChild(svgEl('rect',{x:tx,y:30,width:170,height:160,class:'nf sk thin'}));txt(svg,tx+4,26,'amplitude','tm',10);
    if(hist.length>1){let d='';hist.forEach((v,i)=>d+=(i?' L':'M')+(tx+i*170/400)+','+(190-Math.min(158,v*100)));svg.appendChild(svgEl('path',{d,class:'nf sk sr'}));}
    if(broke){txt(svg,60,200,'💥 STRUCTURAL FAILURE','tr',18);}}
  function tick(now){const dt=Math.min(0.05,(now-last)/1000);last=now;t+=dt;const grow=!mb.checked&&fast.checked?0.55:-0.6;A*=Math.exp(grow*dt);hist.push(A);if(hist.length>400)hist.shift();
    if(A>1.4){broke=true;run=false;bp.textContent='▶ Play';}draw();
    out.innerHTML=broke?'Each cycle was bigger than the last: in a second or two the wing was bent beyond its limit. Slowing down is too slow to save it in practice. <b>Prevention</b>: mass balance, stiffness, no free play.':
      (!mb.checked&&fast.checked?'Aileron CG is <b>behind the hinge</b>, so it <b>lags</b> the wing\'s twist and bounce. Its air load then pushes the wing the wrong way at the wrong moment, feeding energy in. The oscillation grows.':
      mb.checked?'With <b>mass balance</b> the aileron moves <b>with</b> the wing instead of lagging. No energy is fed in, so oscillations die away.':'Below the flutter speed the structure\'s damping wins: oscillations die away.');
    if(run)raf=requestAnimationFrame(tick);}
  bp.onclick=()=>{if(broke){broke=false;A=0.15;hist=[];}run=!run;bp.textContent=run?'⏸ Pause':'▶ Play';if(run){last=performance.now();raf=requestAnimationFrame(tick);}};
  bk.onclick=()=>{if(broke){broke=false;hist=[];}A=Math.max(A,0.3);if(!run){run=true;bp.textContent='⏸ Pause';last=performance.now();raf=requestAnimationFrame(tick);}};
  [mb,fast].forEach(x=>x.addEventListener('change',()=>{if(broke){broke=false;A=0.15;hist=[];}draw();}));
  draw();out.innerHTML='Press Play or Gust kick. Then try ticking mass balance.';onVisible(svg,()=>{},()=>{run=false;bp.textContent='▶ Play';cancelAnimationFrame(raf);});};

/* ===== 3D aircraft map: which chapter explains which part ===== */
WIDGETS.plane3d=function(w){
  const HI=document.documentElement.lang==='hi';
  const P={
   fuselage:[['Fuselage','The body: carries crew, passengers and cargo. Its shape causes form and interference drag; at high speed the "area rule" shapes it.'],['Fuselage','Body: crew, passengers, cargo le jaata hai. Iska shape form aur interference drag deta hai; high speed pe "area rule" isko shape karta hai.'],['ch1-parts','ch6-form','ch6-interference','ch13-delay']],
   pitot:[['Pitot tube & static port','Measure total and static pressure → airspeed indicator (IAS), altimeter, Machmeter.'],['Pitot tube aur static port','Total aur static pressure naapte hain → airspeed indicator (IAS), altimeter, Machmeter.'],['ch2-static','ch2-q','ch2-asi','ch2-speeds','ch13-sound']],
   wing:[['Wing','Makes the lift. Its aerofoil section, angle of attack, planform and sweep decide lift, drag, stall behaviour and high-speed limits. It also bends and twists (aeroelasticity).'],['Wing','Lift banati hai. Aerofoil section, angle of attack, planform aur sweep tay karte hain lift, drag, stall aur high-speed limits. Yeh mudti aur ainthti bhi hai (aeroelasticity).'],['ch3-aerofoil','ch4-terms','ch4-relative','ch4-cp','ch5-equation','ch5-curve','ch6-types','ch7-cause','ch7-planform','ch13-mcrit','ch13-sweepfacts','ch14-aeroelastic']],
   wingtip:[['Wing tip / winglet','High-pressure air spills round the tip into vortices → induced drag and wake turbulence. Winglets reduce it. Ground effect weakens the vortices.'],['Wing tip / winglet','Neeche ki high-pressure hawa tip ke around vortices banati hai → induced drag aur wake turbulence. Winglets kam karte hain. Ground effect vortices kamzor karta hai.'],['ch5-vortices','ch5-wake','ch6-induced','ch6-reduce','ch5-ground']],
   slat:[['Leading edge & slats','Slats and leading-edge flaps let the wing reach a higher angle of attack before it stalls. The leading edge is also where ice and contamination hurt most.'],['Leading edge aur slats','Slats aur leading-edge flaps wing ko stall se pehle zyada α tak jaane dete hain. Ice aur contamination ka sabse bura asar bhi leading edge pe.'],['ch8-le','ch8-combined','ch9-types','ch9-effects','ch7-icing']],
   flap:[['Trailing-edge flaps','Add camber (and area) → higher C_LMAX, lower stall speed, more drag. Limited by V_FE; limit load drops to 2 g.'],['Trailing-edge flaps','Camber (aur area) badhate hain → zyada C_LMAX, kam stall speed, zyada drag. V_FE tak; limit load 2 g.'],['ch8-why','ch8-te','ch8-effects','ch8-manage','ch14-gearflap']],
   aileron:[['Aileron','Roll control. Causes adverse yaw; at high speed it can reverse by twisting the wing; mass-balanced against flutter.'],['Aileron','Roll control. Adverse yaw deta hai; high speed pe wing ko ainthkar reverse ho sakta hai; flutter se bachne ke liye mass balance.'],['ch11-roll','ch11-hinge','ch10-lateral','ch14-reversal','ch14-aeroelastic']],
   spoiler:[['Spoilers / speed brakes','Panels on top of the wing that kill lift and add drag: roll control, emergency descent, after landing.'],['Spoilers / speed brakes','Wing ke upar panels jo lift khatam aur drag badhate hain: roll control, emergency descent, landing ke baad.'],['ch11-roll','ch11-speedbrakes','ch12-descent']],
   htail:[['Tailplane (horizontal stabiliser)','Gives pitch stability by balancing the wing\'s moments (usually with a down-load). A high tail can be blanked in a deep stall.'],['Tailplane (horizontal stabiliser)','Wing ke moments balance karke pitch stability deta hai (aksar down-load). High tail deep stall mein dhak sakti hai.'],['ch10-long','ch10-trim','ch10-longcontrol','ch7-deep','ch12-level']],
   elevator:[['Elevator','Pitch control: changes the tail\'s lift to change angle of attack. Sets stick forces and how much g you can pull (V-n diagram).'],['Elevator','Pitch control: tail ki lift badalkar α badalta hai. Stick forces aur kitna g kheench sakte ho (V-n diagram).'],['ch11-pitch','ch10-stickforce','ch10-manoeuvre','ch14-vn']],
   tab:[['Trim tab','A small tab on the elevator: trims the stick force to zero, or helps move the control (balance and servo tabs).'],['Trim tab','Elevator pe chhota tab: stick force zero karta hai, ya control hilane mein madad (balance, servo tabs).'],['ch11-tabs','ch11-trim','ch10-trim']],
   fin:[['Fin (vertical stabiliser)','Directional (yaw) stability, like a weathercock. Works against dihedral in Dutch roll and spiral stability.'],['Fin (vertical stabiliser)','Directional (yaw) stability, weathercock jaisa. Dihedral ke saath Dutch roll aur spiral stability tay karta hai.'],['ch10-directional','ch10-latdyn','ch12-asym']],
   rudder:[['Rudder','Yaw control: balances turns ("step on the ball") and holds the aircraft straight after an engine failure (V_MC).'],['Rudder','Yaw control: turns coordinate karta hai ("step on the ball") aur engine failure ke baad aircraft seedha rakhta hai (V_MC).'],['ch11-yaw','ch12-turn','ch12-asym','ch12-vmc']],
   engine:[['Engine','Thrust. Excess thrust sets the climb; losing one on a twin gives a yawing moment (asymmetric thrust).'],['Engine','Thrust. Excess thrust climb tay karta hai; twin pe ek band ho toh yawing moment (asymmetric thrust).'],['ch12-climb','ch12-asym','ch12-oei','ch6-power']],
   propeller:[['Propeller','A rotating wing: blade angle, RPM and TAS set its angle of attack. Constant-speed unit, feathering, torque, P-factor, gyroscopic effect.'],['Propeller','Ghoomti wing: blade angle, RPM aur TAS iska α tay karte hain. Constant-speed unit, feathering, torque, P-factor, gyroscopic effect.'],['ch16-defs','ch16-aoa','ch16-types','ch16-windmill','ch16-moments','ch12-asym']],
   gear:[['Landing gear','Large parasite drag when down. Speed limits V_LO and V_LE. Close to the ground: ground effect.'],['Landing gear','Neeche ho toh bada parasite drag. Speed limits V_LO aur V_LE. Zameen ke paas: ground effect.'],['ch14-gearflap','ch5-ground','ch6-form']],
   cg:[['Whole aircraft & CG','The four forces act on the whole aircraft: level flight, climb, glide, turns, load factor, gusts, limits, windshear.'],['Poora aircraft aur CG','Chaar forces poore aircraft pe: level flight, climb, glide, turns, load factor, gusts, limits, windshear.'],['ch1-forces','ch1-newton','ch10-long','ch12-level','ch12-turn','ch14-vn','ch14-gust','ch15-microburst','ch15-recovery']],
   air:[['The air around it','Atmosphere, pressure and density, how air flows round the aircraft, speed of sound and shock waves, windshear.'],['Aas-paas ki hawa','Atmosphere, pressure aur density, hawa aircraft ke around kaise behti hai, speed of sound aur shock waves, windshear.'],['ch2-isa','ch2-rho','ch3-continuity','ch3-bernoulli','ch4-2d','ch13-waves','ch13-shocktypes','ch15-what']]};
  const chOf=t=>+t.match(/^ch(\d+)/)[1];
  w.append(el('div',{className:'wt'},HI?'🛩️ 3D map: plane ka kaunsa part kis chapter mein? (drag karke ghumao, part pe click karo)':'🛩️ 3D map: which chapter explains which part? (drag to rotate, click a part)'));
  const bar=el('div',{className:'row chips'});w.append(bar);
  const mkB=(t,f)=>{const b=el('button',{},t);b.onclick=f;bar.append(b);return b;};
  let mode='jet',yaw=35,pit=22,spin=true,sel='wing',selCh=null,labels=false,hover=null;
  const bJet=mkB('✈ Jet',()=>{mode='jet';build();}),bProp=mkB('🛩 Propeller twin',()=>{mode='prop';if(sel==='engine')sel='propeller';build();});
  mkB('3/4',()=>{yaw=35;pit=22;draw();});mkB(HI?'Saamne':'Front',()=>{yaw=0;pit=5;draw();});mkB(HI?'Side':'Side',()=>{yaw=90;pit=0;draw();});mkB(HI?'Upar se':'Top',()=>{yaw=90;pit=89;draw();});
  const bSpin=mkB('⟳',()=>{spin=!spin;if(spin)loop();});const bLab=mkB(HI?'Labels':'Labels',()=>{labels=!labels;draw();});
  const box=el('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'});w.append(box);
  const svg=svgEl('svg',{viewBox:'0 0 600 380',style:'flex:1 1 420px;min-width:300px;touch-action:none;cursor:grab;max-height:420px'});box.append(svg);
  const info=el('div',{className:'out',style:'flex:1 1 230px;min-width:220px;font-family:inherit;font-size:.9rem'});box.append(info);
  const chRow=el('div',{className:'row chips',style:'margin-top:6px'});w.append(chRow);chRow.append(el('span',{style:'font-size:.85rem;color:var(--muted)'},HI?'Chapter chuno:':'Highlight a chapter:'));
  const chBtn=[];for(let n=1;n<=16;n++){const b=el('button',{},n);b.onclick=()=>{selCh=selCh===n?null:n;if(selCh)sel=null;else sel='wing';draw();};chRow.append(b);chBtn.push(b);}
  const partChips=el('div',{className:'row chips',style:'margin-top:4px'});w.append(partChips);
  const pBtn={};
  let polys=[],anchors={};
  const rad=d=>d*Math.PI/180;
  // ---- geometry ----
  function quad(part,a,b,c,d){polys.push({part,pts:[a,b,c,d]});}
  function surf(part,F,u0,u1,v0,v1,nu,nv){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const ua=u0+(u1-u0)*i/nu,ub=u0+(u1-u0)*(i+1)/nu,va=v0+(v1-v0)*j/nv,vb=v0+(v1-v0)*(j+1)/nv;quad(part,F(ua,va),F(ub,va),F(ub,vb),F(ua,vb));}}
  function build(){polys=[];anchors={};const jet=mode==='jet';
    // fuselage loft
    const st=[[20,0.15,-0.4],[19,0.9,-0.3],[17.5,1.6,-0.15],[15,2,0],[12,2.05,0],[-8,2.05,0],[-12,1.8,0.2],[-15,1.3,0.55],[-18,0.8,0.95],[-20,0.35,1.25]];const N=14;
    for(let i=0;i<st.length-1;i++)for(let k=0;k<N;k++){const a=rad(k*360/N),b=rad((k+1)*360/N),p=(s,t)=>[s[0],s[1]*Math.cos(t),s[2]+s[1]*Math.sin(t)];quad('fuselage',p(st[i],a),p(st[i],b),p(st[i+1],b),p(st[i+1],a));}
    anchors.fuselage=[-4,0,2.1];anchors.cg=[0,0,0];
    // pitot
    quad('pitot',[16,-1.75,0.4],[17.8,-1.75,0.4],[17.8,-1.75,0.65],[16,-1.75,0.65]);quad('pitot',[16,-1.6,0.52],[17.8,-1.6,0.52],[17.8,-2.0,0.52],[16,-2.0,0.52]);anchors.pitot=[17.8,-1.8,0.5];
    // wings
    const sw=jet?25:3,span=jet?15:13,cr=jet?9:6,ct=jet?3:3.2,dih=jet?5:4,xr=jet?5:3;
    for(const s of[-1,1]){const F=(u,v)=>{const xl=xr-v*span*Math.tan(rad(sw)),c=cr-(cr-ct)*v;return[xl-u*c,s*(2+v*span),-1+v*span*Math.tan(rad(dih))];};
      surf('slat',F,0,0.12,0.12,0.94,1,5);surf('wing',F,0,0.12,0,0.12,1,1);
      surf('wing',F,0.12,0.75,0,0.94,4,6);surf('flap',F,0.75,1,0,0.56,1,4);surf('wing',F,0.75,1,0.56,0.62,1,1);surf('aileron',F,0.75,1,0.62,0.94,1,3);
      surf('wingtip',F,0,1,0.94,1,3,1);
      const Fs=(u,v)=>{const p=F(u,v);return[p[0],p[1],p[2]+0.12];};surf('spoiler',Fs,0.5,0.72,0.3,0.55,2,3);
      if(jet){const a=F(0.05,1),b=F(1,1);const up=(p,h,o)=>[p[0]-o,p[1]+s*0.6*h/2.2,p[2]+h];quad('wingtip',a,b,up(b,2.2,1.5),up(a,2.2,2.6));}
      if(s>0){anchors.wing=F(0.4,0.45);anchors.slat=F(0.02,0.75);anchors.flap=F(0.9,0.3);anchors.aileron=F(0.9,0.8);anchors.wingtip=F(0.4,1.02);anchors.spoiler=Fs(0.6,0.42);}
      // engines
      const ey=jet?7:6.2,ev=(ey-2)/span,le=F(0,ev);const R=jet?1.25:1,x0=jet?le[0]-3.5:le[0]-5,x1=jet?le[0]+3.2:le[0]+1.6,zc=jet?le[2]-2.4:le[2]-0.1;
      for(let k=0;k<12;k++){const a=rad(k*30),b=rad(k*30+30),p=(x,t,r)=>[x,s*ey+r*Math.cos(t),zc+r*Math.sin(t)];quad('engine',p(x0,a,R*0.7),p(x0,b,R*0.7),p(x1,b,R),p(x1,a,R));
        if(jet)polys.push({part:'engine',pts:[[x1,s*ey,zc],p(x1,a,R*0.95),p(x1,b,R*0.95)],dark:true});}
      if(jet)quad('engine',[le[0]+0.5,s*ey,zc+R],[le[0]-3,s*ey,zc+R],[le[0]-4,s*ey,le[2]],[le[0]-0.5,s*ey,le[2]]);
      if(!jet){const px=x1+0.4,pr=3.4;const disc=[];for(let k=0;k<24;k++){const t=rad(k*15);disc.push([px,s*ey+pr*Math.cos(t),zc+pr*Math.sin(t)]);}polys.push({part:'propeller',pts:disc,alpha:0.25});
        for(let k=0;k<3;k++){const t=rad(k*120+(s>0?20:50)),c=Math.cos(t),d=Math.sin(t),q=0.22;quad('propeller',[px,s*ey-q*d,zc+q*c],[px,s*ey+pr*c-q*d,zc+pr*d+q*c],[px,s*ey+pr*c+q*d,zc+pr*d-q*c],[px,s*ey+q*d,zc-q*c]);}
        if(s>0)anchors.propeller=[px,s*ey+pr*0.7,zc+pr*0.7];}
      if(s>0)anchors.engine=[x1-1,s*ey,zc-R];
      // main gear
      const gx=jet?-1:-0.5,gy=s*(jet?4:ey);quad('gear',[gx-0.2,gy,-1.3],[gx+0.2,gy,-1.3],[gx+0.2,gy,-4],[gx-0.2,gy,-4]);
      const wh=[];for(let k=0;k<12;k++){const t=rad(k*30);wh.push([gx+0.9*Math.cos(t),gy+s*0.35,-4.2+0.9*Math.sin(t)]);}polys.push({part:'gear',pts:wh,dark:true});
      if(s>0)anchors.gear=[gx,gy,-4.6];
      // tailplane
      const tsw=jet?30:10,ts=jet?7:6,tcr=jet?4.5:3.6,tct=jet?2:2.2,txr=jet?-14.2:-15;
      const T=(u,v)=>{const xl=txr-v*ts*Math.tan(rad(tsw)),c=tcr-(tcr-tct)*v;return[xl-u*c,s*(0.8+v*ts),0.9+v*ts*Math.tan(rad(jet?4:2))];};
      surf('htail',T,0,0.62,0,1,2,3);surf('elevator',T,0.62,1,0.28,1,1,3);surf('elevator',T,0.62,0.85,0,0.28,1,1);surf('tab',T,0.85,1,0,0.28,1,1);
      if(s>0){anchors.htail=T(0.3,0.6);anchors.elevator=T(0.85,0.75);anchors.tab=T(0.95,0.1);}}
    const nose=[[14,0,-1.6],[14,0,-3.6]];quad('gear',[14-0.15,0,-1.6],[14+0.15,0,-1.6],[14+0.15,0,-3.6],[14-0.15,0,-3.6]);const nw=[];for(let k=0;k<12;k++){const t=rad(k*30);nw.push([14+0.6*Math.cos(t),0.01,-3.8+0.6*Math.sin(t)]);}polys.push({part:'gear',pts:nw,dark:true});
    // fin
    const fs=jet?35:30,fh=jet?7.5:6.5;const Fn=(u,v)=>{const xl=-11.8-v*fh*Math.tan(rad(fs)),c=6.8-3.6*v;return[xl-u*c,0,1.4+v*fh];};
    surf('fin',Fn,0,0.64,0,1,2,4);surf('rudder',Fn,0.64,1,0.04,0.96,1,4);surf('fin',Fn,0.64,1,0,0.04,1,1);surf('fin',Fn,0.64,1,0.96,1,1,1);
    anchors.fin=Fn(0.3,0.7);anchors.rudder=Fn(0.85,0.5);
    Object.keys(pBtn).forEach(k=>pBtn[k].style.display=(k==='engine'&&!jet)||(k==='propeller'&&jet)?'none':'');
    [bJet,bProp].forEach((b,i)=>{const on=(i===0)===jet;b.style.background=on?'var(--acc)':'';b.style.color=on?'#fff':'';});
    draw();}
  Object.keys(P).forEach(k=>{const b=el('button',{},(HI?P[k][1]:P[k][0])[0]);b.onclick=()=>{sel=k;selCh=null;draw();};partChips.append(b);pBtn[k]=b;});
  // ---- rendering ----
  const BASE={fuselage:[215,15,82],pitot:[0,70,50],wing:[210,25,78],wingtip:[260,40,70],slat:[190,45,65],flap:[150,40,60],aileron:[45,75,55],spoiler:[330,45,62],htail:[210,25,72],elevator:[280,40,62],tab:[10,70,55],fin:[210,25,74],rudder:[170,45,55],engine:[220,10,55],propeller:[30,10,40],gear:[220,8,40]};
  function proj(p){const y=rad(yaw),t=rad(pit);const x1=p[0]*Math.cos(y)-p[1]*Math.sin(y),y1=p[0]*Math.sin(y)+p[1]*Math.cos(y),z1=p[2];
    const d=x1*Math.cos(t)+z1*Math.sin(t),up=-x1*Math.sin(t)+z1*Math.cos(t),f=140/(140-d);return{x:300+y1*11.5*f,y:195-up*11.5*f,d,r:[d,y1,up]};}
  const hit=k=>{if(selCh)return P[k]&&P[k][2].some(t=>chOf(t)===selCh)||(k==='engine'&&mode==='prop'&&P.propeller[2].some(t=>chOf(t)===selCh));return k===sel;};
  function draw(){svg.innerHTML='';const L=[0.55,-0.35,0.75],ln=Math.hypot(...L);
    const items=polys.map(q=>{const pr=q.pts.map(proj);const d=pr.reduce((s,p)=>s+p.d,0)/pr.length;return{q,pr,d};}).sort((a,b)=>a.d-b.d);
    for(const {q,pr} of items){const a=pr[0].r,b=pr[1].r,c=pr[2].r,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],nl=Math.hypot(...n)||1;const sh=0.5+0.5*Math.abs((n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/nl/ln);
      const on=hit(q.part),hv=hover===q.part;let [h,s,l]=on?[22,92,58]:BASE[q.part];if(q.dark&&!on){l=18;}
      const fill=`hsl(${h},${s}%,${Math.min(92,l*(0.62+0.5*sh)+(hv&&!on?8:0))}%)`;
      const path=svgEl('path',{d:'M'+pr.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join('L')+'Z',fill,stroke:on?'#9a3412':'rgba(30,41,59,.35)','stroke-width':on?0.8:0.5,'stroke-linejoin':'round'});
      if(q.alpha)path.setAttribute('fill-opacity',on?0.55:q.alpha);path.dataset.part=q.part;path.style.cursor='pointer';svg.appendChild(path);}
    const c=proj([0,0,0]);const cgOn=hit('cg');
    if(cgOn){const ar=(v,col,lab)=>{const e=proj(v);svg.appendChild(svgEl('line',{x1:c.x,y1:c.y,x2:e.x,y2:e.y,stroke:col,'stroke-width':3.5}));svg.appendChild(svgEl('circle',{cx:e.x,cy:e.y,r:4,fill:col}));const t=txt(svg,e.x+5,e.y-4,lab,'',12);t.setAttribute('fill',col);t.setAttribute('font-weight','700');};
      ar([0,0,11],'#2563eb',HI?'Lift':'Lift');ar([0,0,-11],'#dc2626','Weight');ar([14,0,0],'#16a34a','Thrust');ar([-14,0,0],'#ea580c','Drag');}
    const cg=svgEl('g',{style:'cursor:pointer'});cg.appendChild(svgEl('circle',{cx:c.x,cy:c.y,r:7,fill:cgOn?'#ea580c':'#fff',stroke:'#111','stroke-width':1.5}));cg.appendChild(svgEl('path',{d:`M${c.x-7},${c.y}A7 7 0 0 1 ${c.x},${c.y-7}L${c.x},${c.y}Z M${c.x+7},${c.y}A7 7 0 0 1 ${c.x},${c.y+7}L${c.x},${c.y}Z`,fill:'#111'}));
    cg.querySelectorAll('*').forEach(n=>n.dataset.part='cg');svg.appendChild(cg);
    if(true){const shown=Object.keys(anchors).filter(k=>k!=='cg'&&(labels||hit(k)||k===hover));for(const k of shown){if(!P[k])continue;const a=proj(anchors[k]);const on=hit(k);
      const t=txt(svg,a.x+6,a.y-6,(HI?P[k][1]:P[k][0])[0].split(' (')[0].split(' / ')[0],'',on?12:10);t.setAttribute('fill',on?'#c2410c':'currentColor');t.setAttribute('font-weight',on?'700':'500');t.setAttribute('paint-order','stroke');t.setAttribute('stroke',cssv(w,'--card','#fff'));t.setAttribute('stroke-width','3');t.style.pointerEvents='none';
      svg.appendChild(svgEl('circle',{cx:a.x,cy:a.y,r:2.2,fill:on?'#c2410c':'currentColor'}));}}
    if(hover&&P[hover]){const t=txt(svg,10,372,'👆 '+(HI?P[hover][1]:P[hover][0])[0],'',13);t.setAttribute('fill','currentColor');}
    chBtn.forEach((b,i)=>{const on=selCh===i+1;b.style.background=on?'var(--acc)':'';b.style.color=on?'#fff':'';});
    Object.entries(pBtn).forEach(([k,b])=>{const on=!selCh&&sel===k;b.style.background=on?'var(--acc)':'';b.style.color=on?'#fff':'';});
    bSpin.textContent=spin?'⏸ '+(HI?'Rok':'Stop'):'⟳ '+(HI?'Ghumao':'Spin');bLab.style.background=labels?'var(--acc)':'';bLab.style.color=labels?'#fff':'';bLab.textContent=(HI?'Saare labels':'All labels');
    panel();}
  const tLink=t=>{const e=document.getElementById(t);const h=e&&e.querySelector('h3');const ch=chOf(t);const sec=document.getElementById('ch'+ch);const ct=sec&&sec.querySelector('h2');
    return `<li><a href="#${t}"><b>Ch ${ch}</b>${ct?' '+ct.textContent:''}${h?' → '+h.textContent:''}</a></li>`;};
  function panel(){if(selCh){const parts=Object.keys(P).filter(k=>P[k][2].some(t=>chOf(t)===selCh)&&!(k==='engine'&&mode==='prop')&&!(k==='propeller'&&mode==='jet'));
      const sec=document.getElementById('ch'+selCh),ct=sec&&sec.querySelector('h2');
      info.innerHTML=`<b style="font-size:1.05rem">Chapter ${selCh}${ct?': '+ct.textContent:''}</b><br>${HI?'Is chapter mein yeh parts (orange):':'Parts covered (orange):'}<ul>${parts.map(k=>`<li>${(HI?P[k][1]:P[k][0])[0]}</li>`).join('')}</ul><a href="#ch${selCh}">${HI?'Chapter pe jao →':'Go to the chapter →'}</a>`;return;}
    if(!sel){info.innerHTML='';return;}const [name,desc]=HI?P[sel][1]:P[sel][0];
    info.innerHTML=`<b style="font-size:1.05rem">${name}</b><p style="margin:.4em 0">${desc}</p><b>${HI?'Kahan padhein:':'Where to read about it:'}</b><ul style="margin:.3em 0;padding-left:1.1em">${P[sel][2].map(tLink).join('')}</ul>`;}
  // ---- interaction ----
  let drag=null,raf=null;
  svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pit,moved:false,t:e.target};spin=false;svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing';});
  svg.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;if(drag.moved){yaw=drag.yaw-dx*0.5;pit=Math.max(-89,Math.min(89,drag.pit+dy*0.4));draw();}return;}
    const k=e.target.dataset&&e.target.dataset.part||null;if(k!==hover){hover=k;draw();}});
  svg.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const el2=document.elementFromPoint(e.clientX,e.clientY);const k=(el2&&el2.dataset&&el2.dataset.part)||(drag.t.dataset&&drag.t.dataset.part);if(k){sel=k;selCh=null;draw();}}drag=null;svg.style.cursor='grab';});
  svg.addEventListener('pointerleave',()=>{if(hover){hover=null;draw();}});
  function loop(){if(!spin)return;yaw+=0.25;draw();raf=requestAnimationFrame(loop);}
  build();onVisible(svg,()=>{if(spin){cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}},()=>cancelAnimationFrame(raf));};

/* Chapter MCQ quiz (correct answer is stored first; options are shuffled on screen) */
WIDGETS.quiz=function(w){
  const HI=document.documentElement.lang==='hi',ch=w.dataset.ch,Q=(typeof QUIZ!=='undefined'&&QUIZ[ch])||[];if(!Q.length)return;
  const KEY='pof_quiz_'+document.documentElement.lang+'_'+ch;w.classList.add('quiz');
  const T=HI?{t:'📝 Quick check: Chapter '+ch,s:'Score',best:'Best',again:'↻ Dobara try karo',done:['Bahut badhiya! Sab sahi. 🎉','Achha hai. Galat waale explanations padh lo.','Chapter ek baar aur dekh lo, phir try karo.'],hint:'Option pe click karo. Turant pata chalega sahi ya galat, aur kyun.'}
    :{t:'📝 Quick check: Chapter '+ch,s:'Score',best:'Best',again:'↻ Try again',done:['Excellent, all correct! 🎉','Good. Read the explanations for the ones you missed.','Have another look at the chapter, then try again.'],hint:'Click an option: you\'ll see straight away if it\'s right, and why.'};
  function render(){w.innerHTML='';w.append(el('div',{className:'wt'},T.t+' ('+Q.length+(HI?' sawaal':' questions')+')'));w.append(el('div',{className:'hint'},T.hint));
    let score=0,answered=0;const sc=el('div',{className:'qscore'});
    Q.forEach((q,i)=>{const card=el('div',{className:'qcard'});card.append(el('div',{className:'qq'},`<b>${i+1}.</b> ${q.q}`));
      const order=[0,1,2,3].sort(()=>Math.random()-0.5);const exp=el('div',{className:'qexp'});const btns=[];
      order.forEach((k,j)=>{const b=el('button',{className:'opt'},`<span class="ol">${'ABCD'[j]}</span> ${q.o[k]}`);b.onclick=()=>{if(card.dataset.done)return;card.dataset.done=1;answered++;
          const ok=k===0;if(ok)score++;b.classList.add(ok?'ok':'bad');btns.forEach((bb,jj)=>{if(order[jj]===0)bb.classList.add('ok');bb.disabled=true;});
          exp.innerHTML=(ok?'✅ <b>'+(HI?'Sahi!':'Correct!')+'</b> ':'❌ <b>'+(HI?'Galat.':'Not quite.')+'</b> ')+q.e;exp.style.display='block';upd();};btns.push(b);card.append(b);});
      card.append(exp);w.append(card);});
    const again=el('button',{},T.again);again.onclick=render;const foot=el('div',{className:'row'});foot.append(sc,again);w.append(foot);
    function upd(){const best=+(localStorage.getItem(KEY)||0);let msg=`${T.s}: <b>${score} / ${Q.length}</b>`;
      if(answered===Q.length){if(score>best)localStorage.setItem(KEY,score);msg+=' — '+(score===Q.length?T.done[0]:score>=Q.length*0.6?T.done[1]:T.done[2]);}
      msg+=` <span style="color:var(--muted)">(${T.best}: ${Math.max(best,answered===Q.length?score:0)} / ${Q.length})</span>`;sc.innerHTML=msg;}
    upd();}
  render();};
