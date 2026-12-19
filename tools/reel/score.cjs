'use strict';
// Devtrel / Studio reel. Original 12-bar studio cue at 120 BPM.
// All voices, room treatments, and transients generated directly in this file.
const fs=require('node:fs');
const SR=48000,N=SR*24,TAU=2*Math.PI, stereo=()=>[new Float32Array(N),new Float32Array(N)];
const main=stereo(),drums=stereo(),room=stereo(),duck=new Float32Array(N);
let seed=32005172;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),noise=()=>rnd()*2-1;
const hz=k=>440*2**((k-69)/12), {exp,sin,cos,tanh,sqrt,abs,max,min,pow}=Math;
const S=x=>Math.floor(x*SR), sat=x=>min(1,max(0,x)), eased=x=>sat(x)**2*(3-2*sat(x));
function layer(start,duration,amp,pan,send,fn,bus=main){
 const off=S(start),n=min(N-off,S(duration));
 const l=amp*sqrt(.5-.5*pan),r=amp*sqrt(.5+.5*pan);
 for(let i=max(0,-off);i<n;i++){
  const t=i/SR,idx=off+i, v=fn(t,i)*sat((n-i)/128);
  bus[0][idx]+=l*v;bus[1][idx]+=r*v;
  if(send){room[0][idx]+=l*v*send;room[1][idx]+=r*v*send}
 }
}
function kick(start,vel=1){
 layer(start,.43,.87*vel,0,.018,t=>{
   const phase=TAU*(47*t+1.43*(1-exp(-t*54))+.17*(1-exp(-t*410)));
   return (.86*tanh(1.62*sin(phase))+.055*noise()*exp(-230*t))*sat(t/.00135)*exp(-11.5*t);
 },drums);
 for(let i=0;i<S(.34)&&i+S(start)<N;i++){
   const t=i/SR;duck[S(start)+i]=max(duck[S(start)+i],.4*vel*(1-exp(-t*460))*exp(-13*t))
 }
}
function bass(start,k,vel=1,hold=.35){
 const u=TAU*hz(k);
 layer(start,hold+.19,.66*vel,0,.018,t=>{
   const q=u*t+.12*(1-exp(-36*t));
   return sat(t/.006)*exp(-t*2.05-max(0,t-hold)*38)*
    tanh(1.24*(.76*sin(q)+.29*sin(2*q+.18)*exp(-4.1*t)+.175*sin(3*q)*exp(-7*t)+.14*sin(4*q+.12)*exp(-13*t)+.06*sin(q*7)*exp(-26*t)+.09*sin(q*.5)));
 });
}
function keys(start,k,vel,pan=0,hold=1.15){
 const p=hz(k)*TAU*(1+(rnd()-.5)*.001), b=rnd()*.5;
 layer(start,hold+1.7,.238*vel,pan,.37,t=>{
   const q=p*t;
   const amp=(1-exp(-t*160))*exp(-t*1.55-max(0,t-hold)*3.5);
   return amp*(.75*sin(q+.33*sin(2.002*q+b)*exp(-t*8))+.18*sin(q*1.998+.26)*exp(-2.3*t)+.15*sin(q*3.003)*exp(-2.8*t)+.115*sin(4.012*q+.052)*exp(-t*8)+.05*sin(7.015*q)*exp(-10*t));
 });
}
function wood(start,k=50,v=1,p=.1){
 const u=hz(k)*TAU,phase=rnd()*2;
 let z1=0,z2=0;
 layer(start,.16,.25*v,p,.19,t=>{
   z1+=(noise()-z1)*.64;z2+=(z1-z2)*.18;
   return (1-exp(-t*2400))*(sin(3.12*u*t+phase)*exp(-t*85)*.59+sin(6.32*u*t)*exp(-t*158)*.38+sin(1.02*u*t+.42)*exp(-t*57)*.56+(z1-z2)*exp(-100*t));
 },drums);
}
function brsh(start,vel,pan,tail=.054){
 let l=0,m=0,h=0;
 layer(start,tail*4,.205*vel,pan,.19,t=>{
   let raw=noise();h+=(raw-h)*.74;m+=(h-m)*.52;l+=(m-l)*.4;
   return (h-l)*exp(-t/tail)*sat(t/.002);
 },drums);
}
function clap(t,v){
 wood(t,50,v*.81,-.02);
 brsh(t+.001,v*.86,.14,.031);brsh(t+.011,v*.85,-.12,.049);
}
function air(t,d,vol,pan,direction=1){
 let a=0,b=0,c=0;
 layer(t,d,vol,pan,.31,s=>{
   const x=direction>0?s/d:1-s/d;
   const k=.023+.26*x*x;
   a+=(noise()-a)*k;b+=(a-b)*k;c+=(b-c)*.022;
   return (b-c)*sin(Math.PI*(x**2))*x;
 });
}
function pad(t,k,vel,pan,len){
 const u=hz(k)*TAU,ph=TAU*rnd();
 layer(t,len+1.2,.088*vel,pan,.71,s=>{
  const a=eased(s/.36)*(1-eased((s-len)/1.18));
  return a*(sin(u*s+ph)+.45*sin(u*s*1.003-.5)+.42*sin(u*s*1.997+.121)+.22*sin(u*s*3.0008-.11));
 });
}
// Bottom voice and independent inversions keep the high notes travelling by steps.
const changes=[
 [38,[53,57,60,64]],[34,[50,57,60,65]],[31,[50,53,58,65]],
 [38,[53,57,60,64]],[29,[48,57,60,64]],[34,[50,53,57,60]],
 [31,[50,53,58,62]],[36,[52,55,62,67]],[33,[52,55,59,62]],
 [38,[53,57,60,64]],[36,[52,55,62,67]],[38,[50,57,60,64,69]]
];
for(let bar=0;bar<12;bar++){
 const [root,ch]=changes[bar],t=bar*2,fast=(bar>=3&&bar<7)||bar===9||bar===10;
 const chord=(dt,v,hold,skip=0)=>ch.forEach((k,i)=>{if(i>=skip)keys(t+dt+.008*i+rnd()*.006,k,v*(.9+rnd()*.15),[-.31,.27,-.05,.41,-.24][i],hold)});
 chord(0,fast?.78:1.02,fast?.51:bar===11?1.64:1.24);
 if(bar!==2)ch.slice(0,4).forEach((k,i)=>pad(t-.045+i*.012,k,fast?.62:.87,[.48,-.55,.3,-.43][i],bar===11?.9:1.28));
 if(fast){
  chord(.755,.49,.26,1);chord(1.505,.51,.31,1);
  const variant=bar===4||bar===6||bar===10;
  kick(t,.96);kick(t+.753,.72);kick(t+1,.82);
  if(!variant)kick(t+1.628,.58);
  bass(t+.012,root,.92,.43);bass(t+.635,root,.72,.165);
  bass(t+1.015,root,.74,.25);
  if(variant)bass(t+1.377,root+7,.54,.138);
  if(bar!==10&&bar!==6)bass(t+1.758,root+12,.53,.1);
  for(let j=0;j<16;j++){
    if((bar===6||bar===10)&&j>=13)break;
    if(j%4===2)brsh(t+j*.125,.74,.33,.043);
    else if(j%2&&rnd()<.66)brsh(t+j*.125+.012,.31+rnd()*.12,-.35,.022);
  }
  clap(t+.499,.86);clap(t+1.5,.91);
  wood(t+.385,58,.62,-.41);wood(t+1.246,52,.52,.37);
  if(!variant)wood(t+1.873,53,.35,-.51);
 }else if(bar===2){
  kick(t);bass(t,root,.92,.59);wood(t+.774,53,.72,-.39);kick(t+1,.85);bass(t+1.012,root,.68,.31);
  chord(1,.73,.21);wood(t+1.25,50,.71,.38);wood(t+1.5,50,.71,-.2);brsh(t+1.626,.66,-.19,.033);
 }else if(bar===11){
  kick(t,.95);bass(t+.01,root,1.03,1.1);wood(t+.021,50,.6,.11);
 }else{
  kick(t,bar===7?.58:.85);bass(t+.02,root,.83,.76);
  if(bar===1||bar===8){kick(t+1.26,.59);bass(t+1.269,root+7,.55,.29)}
  wood(t+.754,49,.68,.17);brsh(t+.25,.56,.13,.062);brsh(t+1.248,.53,-.26,.032);
  if(bar!==7){clap(t+1.5,.64);wood(t+1.756,58,.4,-.44)}
 }
}
for(let [t,n,v,p] of [[.5,69,.7,.4],[1.249,64,.66,-.32],[1.749,67,.51,.23],[2.5,69,.65,.4],[3.26,65,.72,-.3],[4.501,62,.57,.16],[5,65,.64,-.4],[6.25,69,.75,.42],[6.623,72,.66,-.14],[7.255,76,.58,.3],[7.755,72,.5,-.36],[8.25,69,.7,.45],[9.252,64,.64,-.27],[9.506,67,.53,.2],[10.249,69,.78,.27],[10.635,72,.62,-.28],[11.255,65,.72,.3],[12.25,62,.78,.38],[12.638,65,.59,-.3],[13.255,67,.6,.37],[14.55,64,.57,-.33],[15.29,67,.66,.24],[16.275,69,.65,.36],[17.01,67,.77,-.37],[17.51,64,.65,.35],[18.25,69,.8,.3],[18.638,72,.66,-.28],[19.24,76,.57,.23],[19.75,72,.62,-.29],[20.25,67,.84,.35],[20.63,64,.61,-.4],[21.251,62,.66,.22],[22.004,74,.7,.09]])keys(t,n,v,p,.45);
for(let t of [0,4,6,10,12,14,18,22]){
 const v=t===6||t===18?.38:.26;
 if(t>0){air(t-.52,.59,v,.68);air(t-.474,.534,v,-.66)}
 air(t,.83,v*.82,-.45,-1);air(t,.945,v*.79,.49,-1)
}
// Short tape echoes ping across the stereo field and feed a damped room.
for(let i=S(.375);i<N;i++){
 for(let c=0;c<2;c++){
  const s=room[1-c][i-S(.375)]*.37;
  room[c][i]+=s;main[c][i]+=s;
 }
}
for(let c=0;c<2;c++)for(let [a,j] of [.0297,.0371,.0423,.0517,.0623,.0789,.0931].entries()){
 const d=S(j*(c===1?1.084:1)),ring=new Float32Array(d);
 const gain=.63-j*1.67;
 let lp=0;
 for(let i=0;i<N;i++){
   let index=i%d;let val=ring[index];
   lp+=.244*(val-lp);
   main[c][i]+=lp*.13;
   ring[index]=room[c][i]+gain*lp;
 }
}
const wave=Buffer.alloc(44+4*N);
wave.write("RIFF",0);wave.writeUInt32LE(wave.length-8,4);wave.write("WAVEfmt ",8);
wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(2,22);wave.writeUInt32LE(SR,24);wave.writeUInt32LE(4*SR,28);wave.writeUInt16LE(4,32);wave.writeUInt16LE(16,34);wave.write("data",36);wave.writeUInt32LE(N*4,40);
for(let c=0;c<2;c++){
 let dc=0;
 for(let i=0;i<N;i++){
  const t=i/SR;let v=main[c][i]*(1-duck[i])+drums[c][i];
  dc+=.002*(v-dc);v-=dc;
  v=.85*tanh(v*1.3)*sat(t/.003)*(1-eased((t-23.14)/.835));
  wave.writeInt16LE(Math.round(v*32767),44+i*4+c*2);
 }
}
fs.writeFileSync(process.argv[2]||"/tmp/dev-score.wav",wave);
