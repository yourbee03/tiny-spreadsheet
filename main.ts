import fs from'node:fs';
import{join}from'node:path';
const DIV='#DIV/0!',VAL='#VALUE!',REF='#REF!',NA='#N/A',NUM='#NUM!',NAM='#NAME?',CIR='#CIRC!',M=Math,
isE=v=>typeof v=='string'&&/^#(DIV\/0!|VALUE!|REF!|NAME\?|N\/A|NUM!|CIRC!)$/.test(v),
PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},
fin=v=>Number.isFinite(v)?v:NUM,
AO={'+':(x,y)=>fin(x+y),'-':(x,y)=>fin(x-y),'*':(x,y)=>fin(x*y),'/':(x,y)=>y==0?DIV:fin(x/y)},
CR=x=>[x.charCodeAt(0)-64,+x.slice(1)];
let G,C0,C1;
function parse(s){
C0=[];C1=[];
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const ts=[];let m;
while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))ts.push(m);
let i=0;
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const sp=t[3].replaceAll('$','').split(':'),a=CR(sp[0]),b=sp[1]===undefined?a:CR(sp[1]),n=['g',M.min(a[0],b[0]),M.min(a[1],b[1]),M.max(a[0],b[0]),M.max(a[1],b[1])];
if(sp[1]===undefined){n[5]=1;C0.push(n)}else C1.push(n);
return n}
if(t[4]){const w=t[4].toUpperCase(),as=[];
if(ts[i]?.[5]!='(')return['l',w=='TRUE'?true:w=='FALSE'?false:NAM];
for(i++;ts[i]?.[5]!=')';(ts[i]?.[5]==',')&&i++)as.push(expr(1));
i++;return['f',w,as]}
const e=expr(1);i++;return e};
const expr=mn=>{
let l;const t=ts[i],u=t?.[5];
if(u=='-'||u=='+'){i++;l=['u',u,expr(6)]}
else{l=prim();while(ts[i]&&ts[i][5]=='%'){i++;l=['p',l]}}
for(;;){const o=ts[i],w=o?.[5];if(!o||!(w in PR)||PR[w]<mn)return l;i++;l=['b',w,l,expr(PR[w]+1)]}};
return expr(1)}
function run(text){
G=new Map();
for(const line of text.split('\n')){if(!line)continue;
const[rf,s]=line.split('\t'),[c,r]=CR(rf),k=r*32+c;
if(s[0]=='='){const ast=parse(s.slice(1));G.set(k,{f:1,c,r,ast,c0:C0,c1:C1})}else G.set(k,{v:s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s[0]=="'"?s.slice(1):s})}
const fm=[...G.values()].filter(x=>x.f);
for(const x of fm){const out=[];
for(const n of x.c0){const kk=n[2]*32+n[1],g=G.get(kk);if(g&&g.f)out.push(kk)}
for(const q of x.c1)for(const g of fm)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])out.push(g.r*32+g.c);
x.d=out}
for(const x of fm){const k0=x.r*32+x.c,sn=new Set(),st=[...x.d];
while(st.length){const j=st.pop();if(j==k0){x.k=1;break}if(!sn.has(j)){sn.add(j);for(const d of G.get(j).d)st.push(d)}}}
let out='';
for(const x of G.values())if(x.f)out+=String.fromCharCode(64+x.c)+x.r+'\t'+fmt(val(x.c,x.r))+'\n';
return out}
const val=(c,r)=>{const x=G.get(r*32+c);return!x?null:!x.f?x.v:x.k?CIR:(x.v===undefined&&(x.v=ev(x.ast)??0),x.v)},
NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
TN=v=>v===null?0:typeof v=='number'?v:isE(v)?v:typeof v=='boolean'?v?1:0:(m=>m?(m[2]?+m[1]/100:+m[1]):VAL)(NR.exec(v)),
TT=v=>v===null?'':typeof v=='string'?v:typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15))),
TB=v=>v===null?false:typeof v=='boolean'?v:typeof v=='number'?v!=0:isE(v)?v:(u=>u=='TRUE'?true:u=='FALSE'?false:VAL)(v.toUpperCase()),
rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
ord=(a,b)=>{if(a===null)a=[0,'',false][rk(b)];if(b===null)b=[0,'',false][rk(a)];const ra=rk(a),rb=rk(b);if(ra!=rb)return ra<rb?-1:1;if(ra==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0},
rect=n=>n[0]=='g'?n:null,
cs=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(val(c,r));return o},
AG=(a,f)=>{
const o=[];
for(const x of a){const q=rect(x);
if(q){for(const v of cs(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}}
else{const v=TN(ev(x));if(isE(v))return v;o.push(v)}}
return f(o)},
look=(v,vs,t)=>{
let f=-1;
for(let k=0;k<vs.length;k++){const x=vs[k];
if(x===null||isE(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t==0){if(o==0)return k}
else if(t==1?o<=0:o>=0)f=k;
else break}
return f},
C=(a,m,x)=>a.length>=m&&a.length<=x,
W=v=>isE(v)?v:M.trunc(v),
side=(a,l)=>{
if(!C(a,1,2))return VAL;
const s=TT(ev(a[0]));if(isE(s))return s;
const n=a.length==2?W(TN(ev(a[1]))):1;
return isE(n)?n:n<0?VAL:l?s.slice(0,n):n==0?'':s.slice(-n)},
part=(a,k)=>{
if(!C(a,1,1))return VAL;
const s=TN(ev(a[0]));if(isE(s))return s;
const f=M.floor(s);if(f<61||f>2958465)return NUM;
const d=new Date((f-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={
IF:a=>{if(!C(a,2,3))return VAL;const c=TB(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false},
SUM:a=>AG(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>AG(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):DIV),
MIN:a=>AG(a,x=>x.length?M.min(...x):0),
MAX:a=>AG(a,x=>x.length?M.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q)n+=cs(q).filter(v=>typeof v=='number').length;else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&!isE(TN(v))))n++}}return n},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);const vs=q?cs(q):[ev(x)];for(const v of vs){if(isE(v))return v;s+=TT(v)}}return s},
LEN:a=>{if(!C(a,1,1))return VAL;const v=TT(ev(a[0]));return isE(v)?v:v.length},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
VLOOKUP:a=>{if(!C(a,3,4))return VAL;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rect(a[1]);if(q===null)return VAL;const col=W(TN(ev(a[2])));if(isE(col))return col;const ap=a.length==4?TB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return VAL;if(col>q[3]-q[1]+1)return REF;const k=look(v,cs(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:val(q[1]+col-1,q[2]+k)},
INDEX:a=>{if(!C(a,2,3))return VAL;const q=rect(a[0]);if(q===null)return VAL;let rw=W(TN(ev(a[1])));if(isE(rw))return rw;let cl=1;if(a.length==3){cl=W(TN(ev(a[2])));if(isE(cl))return cl}else if(q[2]==q[4]&&q[3]>q[1]){cl=rw;rw=1}if(rw<1||cl<1)return VAL;if(rw>q[4]-q[2]+1||cl>q[3]-q[1]+1)return REF;return val(q[1]+cl-1,q[2]+rw-1)},
MATCH:a=>{if(!C(a,2,3))return VAL;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rect(a[1]);if(q===null)return VAL;let t=1;if(a.length==3){t=W(TN(ev(a[2])));if(isE(t))return t;t=M.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return NA;const k=look(v,cs(q),t);return k<0?NA:k+1},
DATE:a=>{if(!C(a,3,3))return VAL;const p=a.map(x=>W(TN(ev(x))));const w=p.find(isE);if(w)return w;if(p[0]<1900||p[0]>9999)return NUM;const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s!=s||s<61||s>2958465?NUM:s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
function ev(n){
switch(n[0]){
case'l':return n[1];
case'g':return n[5]?val(n[1],n[2]):VAL;
case'u':{if(n[1]=='+')return ev(n[2]);const v=TN(ev(n[2]));return isE(v)?v:v===0?0:-v}
case'p':{const v=TN(ev(n[1]));return isE(v)?v:v/100}
case'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):NAM}const o=n[1],L=ev(n[2]);
if(isE(L))return L;
const R=ev(n[3]);
if(isE(R))return R;
if(o=='&')return TT(L)+TT(R);
if(PR[o]==1){const d=ord(L,R);return({'=':d==0,'<>':d!=0,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0})[o]}
const x=TN(L);if(isE(x))return x;
const y=TN(R);if(isE(y))return y;
if(AO[o])return AO[o](x,y);
const p=M.pow(x,y);
return x==0&&y==0?NUM:x==0&&y<0?DIV:isNaN(p)?NUM:fin(p)}
const fmt=v=>isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v||0),
I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const d of fs.readdirSync(I)){fs.mkdirSync(join(O,d),{recursive:true});fs.writeFileSync(join(O,d,'values.txt'),run(fs.readFileSync(join(I,d,'workbook.txt'),'utf8')))}
