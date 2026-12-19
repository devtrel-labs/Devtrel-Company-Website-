#include <cmath>
#include <vector>
#include <cstdio>
#include <cstdint>
#include <algorithm>
#include <webp/encode.h>
using namespace std;
struct V {float x,y,z;
 V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};} V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}
 V operator*(float a)const{return{x*a,y*a,z*a};} V operator*(V a)const{return{x*a.x,y*a.y,z*a.z};}
 float dot(V a)const{return x*a.x+y*a.y+z*a.z;} float len()const{return sqrtf(dot(*this));} V unit()const{return *this*(1.f/len());} V cross(V a)const{return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 V rx(float a)const{return{x,y*cosf(a)-z*sinf(a),z*cosf(a)+y*sinf(a)};} V ry(float a)const{return{x*cosf(a)+z*sinf(a),y,z*cosf(a)-x*sinf(a)};} V rz(float a)const{return{x*cosf(a)-y*sinf(a),y*cosf(a)+x*sinf(a),z};}
 float operator[](int i)const{return (&x)[i];}
};
const float PI=M_PI;
float ab(float x){return fabsf(x);}
float sq(float x){return x*x;}
float lim(float a,float l=0,float h=1){return fmaxf(l,fminf(h,a));}
float sm(float a,float b,float x){x=lim((x-a)/(b-a));return x*x*(3-2*x);}
V lo(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}V hi(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
V abs3(V a){return{ab(a.x),ab(a.y),ab(a.z)};}
V mx(V a,V b,float f){return a*(1-f)+b*f;}
struct Ray{V p,d,inv;Ray(V o,V k):p(o),d(k),inv({1/k.x,1/k.y,1/k.z}){}};
struct Box{V p,X,Y,Z,H,A,B; float rad;};
struct Node{V a,b; int l,r,i,n;};
vector<Box> boxes;vector<Node> tree;
int node(int i,int n){
 V a={100,100,100},b=a*-1,na=a,nb=b; for(int k=i;k<i+n;k++){auto &d=boxes[k];a=lo(a,d.A);b=hi(b,d.B);na=lo(na,d.p);nb=hi(nb,d.p);}
 int j=tree.size();tree.push_back({a,b,0,0,i,n});if(n<=3)return j;
 V s=nb-na;int ax=(s.x>s.y&&s.x>s.z)?0:s.y>s.z?1:2;
 nth_element(boxes.begin()+i,boxes.begin()+i+n/2,boxes.begin()+i+n,[ax](const Box&a,const Box&b){return a.p[ax]<b.p[ax];});
 int l=node(i,n/2),r=node(i+n/2,n-n/2);tree[j].l=l;tree[j].r=r;return j;
}
bool intersects(const Ray&r,const Node&n,float t){
 V a=(n.a-r.p)*r.inv,b=(n.b-r.p)*r.inv,c=lo(a,b),d=hi(a,b);
 return max(0.f,max(c.x,max(c.y,c.z)))<=min(t,min(d.x,min(d.y,d.z)));
}
struct Hit{float t;V N;int i;float edge;};
bool trace(Ray r,Hit& h,bool shadow=false,int ignore=-1){
 int list[64]={0},n=1;bool found=false;
 while(n){const Node&node=tree[list[--n]];if(!intersects(r,node,h.t))continue;
 if(node.l){list[n++]=node.l;list[n++]=node.r;continue;}
 for(int k=node.i;k<node.i+node.n;k++){if(k==ignore)continue;const Box&b=boxes[k];V q=r.p-b.p;V o={q.dot(b.X),q.dot(b.Y),q.dot(b.Z)},d={r.d.dot(b.X),r.d.dot(b.Y),r.d.dot(b.Z)};V u={1.f/d.x,1.f/d.y,1.f/d.z};
 V a=(b.H-o)*u,c=(b.H+o)*(u*-1);V mn=lo(a,c),ma=hi(a,c);float t=max(mn.x,max(mn.y,mn.z));float end=min(h.t,min(ma.x,min(ma.y,ma.z)));
 if(t>end||t<0.00001f)continue;
 float R=b.rad,bevel=.010f;V pt,nn;float ed;
 for(int iter=0;iter<12;iter++){
 pt=o+d*t;float dx=ab(pt.x)-b.H.x+R,dy=ab(pt.y)-b.H.y+R,dz=ab(pt.z)-b.H.z+bevel;
 float px=max(dx,0.f),py=max(dy,0.f),dd=sqrtf(px*px+py*py);
 float sd=dd+min(0.f,max(dx,dy))-R+bevel;
 float sx=max(0.f,sd),sz=max(0.f,dz),l=sqrtf(sx*sx+sz*sz);float dist=l+min(0.f,max(sd,dz))-bevel;
 if(dist<.00004f||iter==11){
 if(dist>.0003f){t=100;break;}
 if(shadow)return true;
 if(dd<.000001f){px=dx>dy;py=1-px;dd=1;}
 if(l<.00001f){sx=sd>dz;sz=1-sx;l=1;}
 nn=V{copysignf(px/dd*sx/l,pt.x),copysignf(py/dd*sx/l,pt.y),copysignf(sz/l,pt.z)};
 ed=sm(-.14,0,sd);break;}
 t+=dist; if(t>end)break;
 }
 if(t>end)continue;
 found=true;h.t=t;h.N=b.X*nn.x+b.Y*nn.y+b.Z*nn.z;h.i=k;h.edge=ed;
 }
 }return found;
}
static inline uint32_t hashInt(uint32_t a){a^=a>>16;a*=0x7feb352du;a^=a>>15;a*=0x846ca68bu;a^=a>>16;return a;}
float randf(uint32_t&seed){seed=hashInt(seed);return (seed>>8)*(1.f/16777216);}
float strip(V rd,V d,float width,float length){V u=d.cross({0,1,0}).unit(),v=u.cross(d);return sm(width,width*.52f,ab(rd.dot(u)))*sm(length,length*.56f,ab(rd.dot(v)))*sm(.1,.7,rd.dot(d));}
V shade(Ray r,Hit h,uint32_t&seed,int rays){
 const Box&b=boxes[h.i];V p=r.p+r.d*h.t,N=h.N,eye=r.d*-1;float f=max(0.f,N.dot(eye));V refl=N*(2*f)-eye;
 V key=V{-.7f,.91f,1.12f}.unit(),side=V{.85f,.5f,-.62f}.unit();
 float ao=0,k=0,s=0;
 for(int j=0;j<rays;j++){
 float z=randf(seed)*2-1,t=randf(seed)*2*PI,w=sqrtf(1-z*z);V rd={cosf(t)*w,sinf(t)*w,z};V hemi=(rd+N).unit();Hit occ={.45f};
 if(!trace({p,hemi},occ,true,h.i))ao+=1;
 V e=(key+rd*.45f).unit();Hit oc={6};
 if(e.dot(N)>0&&!trace({p,e},oc,true,h.i))k+=e.dot(N);
 V g=(side+rd*.27f).unit();
 if(g.dot(N)>0&&!trace({p,g},oc,true,h.i))s+=g.dot(N);
 }
 ao/=rays;k/=rays;s/=rays;
 float l=.015f+ao*.36f+k*.72f+s*.53f;
 float fres=powf(1-f,3.f);
 float soft=strip(refl,V{-.2f,.8f,.55f}.unit(),.8f,.48f)*.45f+strip(refl,V{-.65f,.48f,-.5f}.unit(),.33f,.64f)*.55f+strip(refl,V{.75f,.35f,.56f}.unit(),.23f,.87f)*.44f;
 float narrow=strip(refl,V{-.84f,.21f,.5f}.unit(),.13f,.9f)*.54f+strip(refl,V{.62f,.68f,-.4f}.unit(),.25f,.75f)*.72f;
 // A satin gold enamel under a clear, highly polished outer layer.
 float spec=(soft+narrow)*(.56f+.89f*fres)*(.14f+.86f*ao);
 float val=powf(l,.56f);
 float oc=sm(.01f,.86f,l);
 V base={1.19f*val,.828f*val*(.7f+.3f*oc),.006f+.069f*oc*oc};
 base=base+V{.15f,.109f,.039f}*(ao*fres);
 V col=base+V{.78f,.69f,.70f}*spec;
 return col;
}
float tim;int type=0;float zoom;int N;
V path(float a){
 if(type==1)return {1.09f*cosf(a),.91f*sinf(a),.45f*sinf(2*a+.5f)};
 if(type==2)return {1.14f*cosf(a),.69f*sinf(2*a),.79f*sinf(a)};
 if(type==3)return {1.01f*cosf(a),.97f*sinf(a),.4f*sinf(3*a+.3f)};
 return {(sinf(a)+2*sinf(2*a))*.45f,(cosf(a)-2*cosf(2*a))*.45f,-sinf(3*a)*.47f};
}
void build(float p){
 float t=sm(-.08,.72,min(.345f,p));for(int i=0;i<N;i++){
 float a=2*PI*i/N+.25f*t;
 V v=path(a),z=(path(a+.001f)-path(a-.001f)).unit(),L=z.cross({0,0,1}).unit(),T=z.cross(L);
 float angle=a*(type==0?1.5f:1.f)+.4f+1.65f*t;
 V x=L*cosf(angle)+T*sinf(angle),y=z.cross(x);
 float width=type==0?.375f:.605f; V H={width,.249f,type==0?.026f:.018f};
 if(type==2)H={.445f,.26f,.023f};
 float rotation=.69f+t*1.3f;auto rot=[&](V pt){return pt.rx(-.42f+.91f*t).ry(-.31f+.62f*t).rz(rotation);};
 float spread=sm(.1,.72,min(.36f,p));v=v*(1+spread*.46f)+z*(sinf(4*a+.72f)*.58f*spread)+x*(.39f*spread);
 float twist=spread*(.7f+.62f*cosf(a*5));V xx=x*cosf(twist)+z*sinf(twist);z=y.cross(xx)*-1;x=xx;
 v=rot(v);x=rot(x);y=rot(y);z=rot(z);
 float phase=.5f+.5f*sinf(a*3+.18f),amt=sm(.265f+.12f*phase,.86f+.135f*phase,p);
 float ang=atan2f(x.y,x.x),az=asinf(lim(x.z,-1,1)),tilt=atan2f(y.z,z.z);
 V e={1,0,0},f={0,1,0},g={0,0,1};
 // Each fin becomes a single horizontal slice of the studio monogram.
 float w=0,cx=0,cy=0;float step=.044f*.8f;
 if(i<45){int j=i;cy=(22-j)*step;
 float right=-.092f-max(0,j-33)*.0344f;
 float left=j<13?-.49f:-1.56f+max(0,23-j)*.0352f;
 if(j>=23&&j<35)left=-.49f;
 w=(right-left)/2;cx=left+w;}
 else if(i<57){int j=i-45;cy=(-1.f-j)*step;cx=-1.365f;w=.195f;}
 else if(i<102){int j=i-57;cy=(22.f-j)*step;float left=.085f;float right=j<13?.485f:(j<23?1.16f-.0352f*(j-13):(j<35?.485f:1.40f-.0352f*(j-35)));w=(right-left)/2;cx=left+w;}
 else {int j=i-82;cy=(12.5f-j)*step;cx=.47;w=.14;}
 V dest={cx,cy,-.06f};
 float kick=sinf(amt*PI);
 v=mx(v,dest,amt)+V{0.38f*cosf(a*3),.195f*sinf(a*2),.52f*sinf(a*4)}*kick;
 V xx2=V{1,0,0}.ry(-az*(1-amt)).rz(ang*(1-amt));
 V yy2=V{0,1,0}.rx(tilt*(1-amt)).ry(-az*(1-amt)).rz(ang*(1-amt));
 V zz2=xx2.cross(yy2);
 float orient=sm(0,.45f,amt);
 // Roll the faces into the picture plane.
 float roll=amt*PI*.5f;
 x=xx2;y=yy2*cosf(roll)+zz2*sinf(roll);z=xx2.cross(y);
 float bridge=sm(.08f,.9f,amt);
 H=mx(H,V{w,.19f,.0169f},bridge);
 v=v.ry(-.48f*sm(.46,.9,p)+.53f*sm(.8,1,p)).rz(-.095f*kick);
 x=x.ry(-.48f*sm(.46,.9,p)+.53f*sm(.8,1,p)).rz(-.095f*kick);
 y=y.ry(-.48f*sm(.46,.9,p)+.53f*sm(.8,1,p)).rz(-.095f*kick);
 z=z.ry(-.48f*sm(.46,.9,p)+.53f*sm(.8,1,p)).rz(-.095f*kick);
 V ext=abs3(x)*H.x+abs3(y)*H.y+abs3(z)*H.z;
 boxes.push_back({v,x,y,z,H,v-ext,v+ext,.063f-.052f*bridge});
 }node(0,N);
}
int main(int argc,char**argv){
 int size=atoi(argv[1]),samp=atoi(argv[2]),rays=atoi(argv[3]);type=atoi(argv[4]);tim=atof(argv[5]);N=atoi(argv[6]);zoom=atof(argv[7])+.52f*sm(.03,.34,tim)*(1-sm(.4,.86,tim));build(tim);
 vector<unsigned char> pic(size*size*4);float cam=7.6f;V pos={0.f,0.f,cam};
 for(int y=0;y<size;y++)for(int x=0;x<size;x++){
 uint32_t seed=1+y*size+x;V sum={};int cover=0;
 for(int j=0;j<samp;j++){
 float dx=(x+(j+.5f)/samp)/size-.5f,dy=.5f-(y+((j*17)%samp+.5f)/samp)/size;
 Ray r(pos,V{dx*zoom,dy*zoom,-cam}.unit());Hit h={100.f};
 if(trace(r,h)){sum=sum+shade(r,h,seed,rays);cover++;}}
 auto o=&pic[(y*size+x)*4];if(cover){for(int i=0;i<3;i++)o[i]=roundf(lim(sum[i]/cover)*255);o[3]=255*cover/samp;}
 }
 uint8_t *data;size_t sz=WebPEncodeRGBA(pic.data(),size,size,4*size,atof(argv[8]),&data);
 FILE*f=fopen(argv[9],"wb");fwrite(data,1,sz,f);fclose(f);WebPFree(data);
}
