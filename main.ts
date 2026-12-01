import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const IE=v=>v&&typeof v==='object';
const V={e:'#VALUE!'},D={e:'#DIV/0!'},U={e:'#NUM!'},R={e:'#REF!'},A={e:'#N/A'},G={e:'#NAME?'},Y={e:'#CIRC!'};
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
 const ts=[];let m,i=0;TK.lastIndex=0;
 while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q];}
  if(t[4]){const w=t[4].toUpperCase();
   if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];
   const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
  const e=cmp();i++;return e;
 };
 const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
 let cmp=pct;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cmp=bin(cmp,o);
 return cmp();
}
const EP=Date.UTC(1899,11,30);
function wb(text){
 const C=new Map(),ord=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r};
  if(s[0]==='='){x.a=parse(s.slice(1));ord.push(ref);}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  C.set(r*32+c,x);
 }
 const F=[...C.values()].filter(x=>x.a);
 const walk=(n,Q)=>{const k=n[0],c=k==='b'?[n[2],n[3]]:k==='n'?[n[2]]:k==='p'?[n[1]]:k==='f'?n[2]:[];
  if(k==='g')Q.push(n[1]);else for(const x of c)walk(x,Q);};
 const dep=new Map();
 for(const f of F){const Q=[];walk(f.a,Q);const d=new Set();
  for(const g of F)if(Q.some(q=>g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]))d.add(g);
  dep.set(f,d);}
 const circ=new Set();
 for(const f of F){const seen=new Set(),st=[f];let c=0;
  while(st.length){const w=st.pop();if(w===f&&seen.size){c=1;break;}if(seen.has(w))continue;seen.add(w);st.push(...dep.get(w));}
  if(c)circ.add(f);}
 const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
 const fin=x=>Number.isFinite(x)?x:U;
 const N=w=>{if(typeof w==='number')return w;if(w===null)return 0;if(IE(w))return w;if(typeof w==='boolean')return+w;const m=NR.exec(w);return m?+m[1]/(m[2]?100:1):V;};
 const T=w=>{if(typeof w==='string')return w;if(w===null)return'';if(IE(w))return w;if(typeof w==='boolean')return w?'TRUE':'FALSE';return w===0?'0':''+ +w.toPrecision(15);};
 const B=w=>{if(typeof w==='boolean')return w;if(IE(w))return w;if(w===null)return false;if(typeof w==='number')return w!==0;const u=w.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V;};
 const j=w=>typeof w==='number'?0:typeof w==='string'?1:2;
 const z=(x,y)=>x===null?(typeof y==='number'?0:typeof y==='string'?'':false):x;
 const o=(a,b)=>{a=z(a,b);b=z(b,a);const x=j(a),y=j(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
 const w=x=>IE(x)?x:Math.trunc(x);
 const gv=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return Y;if(x.v===undefined)x.v=ev(x.a)??0;return x.v;};
 const rc=n=>n[0]==='g'?n[1]:null;
 const e=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(gv(c,r));return o;};
 const u=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const x of e(q)){if(x.e)return x;if(typeof x==='number')o.push(x);}}else{const x=N(ev(n));if(x.e)return x;o.push(x);}}return o;};
 const t=(x,l,s)=>{let f=-1;const z=j(x);for(let k=0;k<l.length;k++){const y=l[k];if(y===null||IE(y)||j(y)!==z)continue;const n=o(y,x);if(s===0){if(n===0)return k;}else if(s===1?n<=0:n>=0)f=k;else break;}return f;};
 const k=(a,l,h)=>a.length>=l&&a.length<=h;
 const F2={
  SUM:a=>{const x=u(a);if(x.e)return x;let s=0;for(const v of x)s+=v;return fin(s);},
  AVERAGE:a=>{const x=u(a);if(x.e)return x;if(!x.length)return D;let s=0;for(const v of x)s+=v;return fin(s/x.length);},
  MIN:a=>{const x=u(a);if(x.e)return x;return x.length?Math.min(...x):0;},
  MAX:a=>{const x=u(a);if(x.e)return x;return x.length?Math.max(...x):0;},
  COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){n+=e(q).filter(v=>typeof v==='number').length;continue;}const v=ev(x);if(typeof v==='number')n++;else if(v===true||v===false||typeof v==='string'&&!IE(N(v)))n++;}return n;},
  IF:a=>{if(!k(a,2,3))return V;const c=B(ev(a[0]));if(IE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
  VLOOKUP:a=>{if(!k(a,3,4))return V;const v=ev(a[0]);if(IE(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;const c=w(N(ev(a[2])));if(IE(c))return c;const p=a.length===4?B(ev(a[3])):true;if(IE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const n=t(v,e([q[0],q[1],q[0],q[3]]),p?1:0);return n<0?A:gv(q[0]+c-1,q[1]+n);},
  INDEX:a=>{if(!k(a,2,3))return V;const q=rc(a[0]);if(!q)return V;let r=w(N(ev(a[1])));if(IE(r))return r;let c=1;if(a.length===3){c=w(N(ev(a[2])));if(IE(c))return c;}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return gv(q[0]+c-1,q[1]+r-1);},
  MATCH:a=>{if(!k(a,2,3))return V;const v=ev(a[0]);if(IE(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;let s=1;if(a.length===3){s=w(N(ev(a[2])));if(IE(s))return s;s=Math.sign(s);}if(q[1]!==q[3]&&q[0]!==q[2])return A;const n=t(v,e(q),s);return n<0?A:n+1;},
  CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?e(q):[ev(x)]){const z=T(v);if(IE(z))return z;s+=z;}}return s;},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(!k(a,1,1))return V;const z=T(ev(a[0]));return IE(z)?z:z.length;},
  DATE:a=>{if(!k(a,3,3))return V;const p=[];for(const x of a){const v=w(N(ev(x)));if(IE(v))return v;p.push(v);}const[y,m,d]=p;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,1)-EP)/864e5+d-1;return s<61||s>2958465?U:s;},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 function side(a,l){if(!k(a,1,2))return V;const z=T(ev(a[0]));if(IE(z))return z;const n=a.length===2?w(N(ev(a[1]))):1;if(IE(n))return n;if(n<0)return V;return l?z.slice(0,n):n===0?'':z.slice(-n);}
 function part(a,h){if(!k(a,1,1))return V;let n=N(ev(a[0]));if(IE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const z=new Date(EP+n*864e5);return[z.getUTCFullYear(),z.getUTCMonth()+1,z.getUTCDate()][h];}
 function ev(n){
  const l=n[0];
  if(l==='l')return n[1];
  if(l==='g')return n[2]?gv(n[1][0],n[1][1]):V;
  if(l==='m')return G;
  if(l==='n'){const x=ev(n[2]);if(n[1]==='+')return x;const z=N(x);return IE(z)?z:-z||0;}
  if(l==='p'){const x=N(ev(n[1]));return IE(x)?x:x/100;}
  if(l==='f'){const f=F2[n[1]];return f?f(n[2]):G;}
  return bn(n[1],ev(n[2]),ev(n[3]));
 }
 function bn(q,a,b){
  if(q==='&'){const s=T(a);if(IE(s))return s;const z=T(b);return IE(z)?z:s+z;}
  if('<=>'.includes(q[0])){if(IE(a))return a;if(IE(b))return b;const x=o(a,b);return{'=':x===0,'<>':x!==0,'<':x<0,'>':x>0,'<=':x<=0,'>=':x>=0}[q];}
  const x=N(a);if(x.e)return x;const y=N(b);if(IE(y))return y;
  if(q==='+')return fin(x+y);
  if(q==='-')return fin(x-y);
  if(q==='*')return fin(x*y);
  if(q==='/')return y===0?D:fin(x/y);
  if(x===0&&y===0)return U;
  if(x===0&&y<0)return D;
  const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p);
 }
 const fmt=z=>IE(z)?z.e:typeof z==='string'?JSON.stringify(z):typeof z==='boolean'?z?'TRUE':'FALSE':''+(z===0?0:z);
 return ord.map(ref=>{const[c,r]=at(ref);return ref+'\t'+fmt(gv(c,r))+'\n';}).join('');
}
for(const id of fs.readdirSync(I)){const p=O+'/'+id;fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
