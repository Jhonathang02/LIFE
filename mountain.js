/* Serra desenhada em código. pts: [[x 0..1, altura 0..1], ...] vira a linha do cume. */
(function(){
function hash(x,y){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
function ridged(x,y,o){let s=0,a=.5,p=1;for(let k=0;k<o;k++){let n=1-Math.abs(2*noise(x,y)-1);n*=n;s+=n*a*p;p=Math.min(1,n*1.6);a*=.5;
 const t=x*1.62-y*1.18;y=x*1.18+y*1.62;x=t+7.3}return s}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* devolve {canvas, top(x)} ; w,h em px de CSS */
window.drawRange=function(cv,w,h,pts,o={}){
 const q=Math.min(o.q||2,2),W=Math.round(w*q),H=Math.round(h*q);cv.width=W;cv.height=H;cv.style.width=w+'px';cv.style.height=h+'px';
 const c=cv.getContext('2d'),im=c.createImageData(W,H),d=im.data,seed=o.seed||3;
 const base=o.base??.9,amp=o.amp??.74,rough=o.rough??.09;
 const at=x=>{let i=0;while(i<pts.length-2&&pts[i+1][0]<x)i++;const a=pts[i],b=pts[i+1];const t=Math.max(0,Math.min(1,(x-a[0])/((b[0]-a[0])||1)));
  const s=t<.5?Math.pow(t*2,1.25)/2:1-Math.pow((1-t)*2,1.25)/2;return a[1]+(b[1]-a[1])*s};
 const R=new Float32Array(W);
 for(let x=0;x<W;x++){const u=x/W,v=at(u);let n=0,a=1,f=9*(w/390);for(let k=0;k<6;k++){n+=(noise(u*f+seed*9,k*13.7+seed)-.5)*a;a*=.52;f*=2.1}
  let near=1;for(const p of pts){const dd=Math.abs(p[0]-u);if(dd<.03)near=Math.min(near,dd/.03)}
  R[x]=H*(base-amp*Math.max(0,v+n*rough*(.45+v)*near))}
 const far=new Float32Array(W);for(let x=0;x<W;x++){const u=x/W;far[x]=H*(base-amp*(.3+.34*ridged(u*2.1+seed*3,4.2,4)+.05*noise(u*40,2)))}
 const lit=hex('#f0672a'),hot=hex('#ffb27a'),sh=hex('#1b3441'),dk=hex('#0c1519'),fr=hex('#143440'),bg=hex('#101112');
 const sc=1/(q*(w/390)),B=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=R[x];if(y<r-2)continue;const dy=(y-r)*sc,X=x*sc;
  const wob=(noise(X*.012+5,y*sc*.012)-.5)*46;B[y*W+x]=ridged((X+wob+dy*.42)*.0135+seed,(y*sc-dy*.12)*.0088+seed*2,5)*62+noise(X*.35,y*sc*.35)*1.1}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,r=R[x];
  if(y<r){const f=far[x];if(y>f){const t=Math.min(1,(y-f)/(H*.3));for(let k=0;k<3;k++)d[i+k]=fr[k]*(1-t)*.9+bg[k]*t;d[i+3]=255*Math.min(1,(y-f)/2)}
   const g=y-(r-1);if(g>0){d[i]=d[i]*(1-g)+dk[0]*g;d[i+1]=d[i+1]*(1-g)+dk[1]*g;d[i+2]=d[i+2]*(1-g)+dk[2]*g;d[i+3]=Math.max(d[i+3],255*g)}continue}
  const p=y*W+x,s=Math.max(1,Math.round(q)),bx=(B[y*W+Math.min(W-1,x+s)]-B[y*W+Math.max(0,x-s)])/(2*s*sc),by=y+s<H&&y-s>r?(B[p+s*W]-B[p-s*W])/(2*s*sc):0;
  const slope=(R[Math.min(W-1,x+6)]-R[Math.max(0,x-6)])/12,near=Math.exp(-(y-r)*sc/60);
  let nx=-bx*.9+slope*.75*near,ny=-by*.55,nz=1,l=Math.hypot(nx,ny,nz);const sun=((nx*.86)+(ny*-.32)+nz*.12)/l;
  const depth=(y-r)*sc,fall=Math.exp(-depth/((o.glow||105)));let L=Math.max(0,sun)*1.55*fall;L=L*L*(3-2*Math.min(1,L));L=Math.min(1.25,L);
  const amb=.42+.58*Math.max(0,Math.min(1,.5-nx*.5+ -ny*.2)),fade=Math.min(1,Math.max(0,(y/H-(o.fade0??.55))/((o.fade1??.98)-(o.fade0??.55))));
  for(let k=0;k<3;k++){let v=(dk[k]*(1-amb)+sh[k]*amb)*(.55+.6*fall);v=v*(1-Math.min(1,L))+lit[k]*Math.min(1,L);if(L>.8)v+=(hot[k]-v)*Math.min(1,(L-.8)*1.7);
   d[i+k]=v*(1-fade)+bg[k]*fade}d[i+3]=255}
 c.putImageData(im,0,0);
 return{top:u=>R[Math.max(0,Math.min(W-1,Math.round(u*W)))]/q}}
})();
