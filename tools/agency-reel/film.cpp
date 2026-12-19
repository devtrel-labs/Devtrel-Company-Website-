#include <cairo.h>
#include <cairo-ft.h>
#include <ft2build.h>
#include FT_FREETYPE_H
#include FT_MULTIPLE_MASTERS_H
#include <webp/decode.h>
#include <turbojpeg.h>
#include <string>
#include <cmath>
#include <fstream>
#include <vector>
#include <algorithm>
#include <iostream>
using namespace std;
const int W=1280,H=720,BONE=0xf7f6f4,WHITE=0xffffff,BLACK=0x101010;
string palette;int ACCENT,INK;const double pi=M_PI;
cairo_t *c;
FT_Library lib;
cairo_font_face_t *fonts[4];
double bound(double x){return min(max(x,0.),1.);}
double ease(double x){x=bound(x);return x*x*(3.-2.*x);}
double move(double x){x=bound(x);return 1.-pow(1.-x,4);}
double push(double x){x=bound(x);return (x<.5)?4*x*x*x:1.-pow(-2.*x+2.,3)/2;}
void color(int rgb,double a=1){ cairo_set_source_rgba(c,(rgb>>16)/255.,((rgb>>8)&255)/255.,(rgb&255)/255.,a);}
#include "wordmark.h"
void rect(double x,double y,double w,double h,int rgb,double a=1){color(rgb,a);cairo_rectangle(c,x,y,w,h);cairo_fill(c);}
void dot(double x,double y,double r,int rgb,double a=1){color(rgb,a);cairo_arc(c,x,y,r,0,pi*2);cairo_fill(c);}
void clip(double x,double y,double w,double h){cairo_rectangle(c,x,y,w,h); cairo_clip(c);}
void roundrect(double x,double y,double w,double h,double r){
 cairo_new_sub_path(c);cairo_arc(c,x+w-r,y+r,r,-pi/2.,0);cairo_arc(c,x+w-r,y+h-r,r,0,pi/2.);
 cairo_arc(c,x+r,y+h-r,r,pi/2.,pi);cairo_arc(c,x+r,y+r,r,pi,3.*pi/2.);cairo_close_path(c);
}
void roundfill(double x,double y,double w,double h,double r,int rgb,double a=1){color(rgb,a);roundrect(x,y,w,h,r);cairo_fill(c);}
void font(int idx,int wt){
 FT_Face face; if(FT_New_Face(lib,"../tools/agency-reel/Inter.woff2",0,&face))abort();
 FT_MM_Var* var; if(FT_Get_MM_Var(face,&var)==0){
 vector<FT_Fixed> axes(var->num_axis);
 for(int k=0;k<var->num_axis;k++){auto axis=var->axis[k];axes[k]=(axis.tag==FT_MAKE_TAG('w','g','h','t'))?wt*65536:axis.def;}
 FT_Set_Var_Design_Coordinates(face,var->num_axis,axes.data());FT_Done_MM_Var(lib,var);}
 fonts[idx]=cairo_ft_font_face_create_for_ft_face(face,FT_LOAD_NO_HINTING);
}
double word(string s,double x,double y,double size,int rgb,int wt=2,double tracking=-.065,double align=0,double shear=0,double a=1){
 cairo_save(c);cairo_set_font_face(c,fonts[wt]);cairo_set_font_size(c,size);
 const double space=tracking*size;double width=-space;vector<double>adv;
 for(auto ch:s){cairo_text_extents_t e;cairo_text_extents(c,string(1,ch).c_str(),&e);adv.push_back(e.x_advance+space);width+=adv.back();}
 cairo_translate(c,x-width*align,y);cairo_matrix_t mat;cairo_matrix_init(&mat,1,0,-shear,1,0,0);cairo_transform(c,&mat);
 color(rgb,a); double dx=0;for(int j=0;j<s.size();j++){cairo_move_to(c,dx,0);cairo_show_text(c,string(1,s[j]).c_str());dx+=adv[j];}cairo_restore(c);return width;
}
struct Image{
 int w,h; vector<unsigned char> buf; cairo_surface_t* surf;
 Image(string path){
 ifstream input(path,ios::binary|ios::ate); auto len=input.tellg();if(len<=0){cerr<<path;abort();}
 vector<unsigned char> bytes(len);input.seekg(0); input.read((char*)bytes.data(),len);
 if(path.find("webp")!=string::npos){
 if(!WebPGetInfo(bytes.data(),len,&w,&h))abort();buf.resize(w*h*4);
 WebPDecodeBGRAInto(bytes.data(),len,buf.data(),buf.size(),w*4);
 for(int i=0;i<w*h*4;i+=4){auto p=buf.data()+i; if(p[3]<255)for(int j=0;j<3;j++)p[j]=(int(p[j])*p[3]+127)/255;}
 }else{
 auto tj=tjInitDecompress(); int ss,cs;tjDecompressHeader3(tj,bytes.data(),len,&w,&h,&ss,&cs);
 buf.resize(w*h*4); if(tjDecompress2(tj,bytes.data(),len,buf.data(),w,0,h,TJPF_BGRA,TJFLAG_FASTDCT))abort();tjDestroy(tj);
 }
 surf=cairo_image_surface_create_for_data(buf.data(),CAIRO_FORMAT_ARGB32,w,h,w*4);
 }
 ~Image(){cairo_surface_destroy(surf);}
 void draw(double cx,double cy,double width,double angle=0,bool edge=true){
 cairo_save(c);cairo_translate(c,cx,cy);cairo_rotate(c,angle);cairo_scale(c,width/w,width/w);
 cairo_set_source_surface(c,surf,-w*.5,-h*.5);auto p=cairo_get_source(c);cairo_pattern_set_filter(p,CAIRO_FILTER_BILINEAR);
 if(edge)cairo_pattern_set_extend(p,CAIRO_EXTEND_PAD);cairo_paint(c);cairo_restore(c);
 }
};
void obj(double f,double x,double y,double scale,double angle=0){
 char path[60]; snprintf(path,60,"%s/frames/%03d.webp",palette.c_str(),(int)round(f));Image im(path);im.draw(x,y,scale,angle,false);
}
void slide(string text,double x,double y,double size,double u,int rgb=WHITE,int wt=2,double tracking=-.065){
 cairo_save(c);clip(0,y-.85*size,W,1.12*size);word(text,x,y+(1.-move(u))*1.13*size,size,rgb,wt,tracking);cairo_restore(c);
}
void phone(double s){
 double d=1.-move(s/.70);
 cairo_save(c);cairo_translate(c,926+507*d,360+106*d); cairo_rotate(c,.13-.18*d-.04*s);cairo_scale(c,1.06+s*.024,1.06+s*.024);cairo_translate(c,-142,-281);
 for(int j=28;j>=1;--j)roundfill(21-j,28-j,284+j*2,562+j*2,48+j,0,.012);
 roundfill(0,0,284,562,46,0x737375);roundfill(2,2,280,558,44,0x131313);roundfill(8,8,268,546,39,WHITE);
 roundfill(103,16,78,20,10,0x101010);word("9:41",34,31,11,BLACK,2,-.035); 
 for(int k=0;k<4;k++)roundfill(210+k*3,29-3-2*k,2.1,3+k*2,1,BLACK);
 roundfill(227,21,17,8,2,BLACK);rect(244,23,1.5,4,BLACK);
 double w=word("split",31,84,38,BLACK,3,-.046,0,.21);dot(31+w+5,80,4.2,ACCENT);
 for(int i=0;i<2;i++)rect(225,68+6*i,18,2,BLACK); 
 rect(32,104,215,1,0xe5e5e5);word("Morning run",31,135,17,BLACK,1,-.04);
 w=word("5.00",27,207,78,BLACK,2,-.078);word("km",33+w,207,21,BLACK,2,-.055);
 word("Time",32,245,12,0x595959,0,-.018);word("Avg. pace",146,245,12,0x595959,0,-.018);
 word("24:35",30,272,26,BLACK,2,-.055);w=word("4:55",145,272,26,BLACK,2,-.055);word("/km",146+w,272,14,BLACK,1,-.035);
 rect(32,297,215,1,0xe5e5e5);word("Splits",31,333,21,BLACK,2,-.055);word("Pace",245,332,12,0x555555,0,-.018,1);
 const char* pace[]={"5:10","5:02","4:52","4:49","4:42"};double bars[]={87,104,125,132,146};
 for(int i=0;i<5;i++){
 double y=364+i*33;word(to_string(i+1),31,y,14,BLACK,1,-.03);
 roundfill(54,y-10,146,9,2,0xeeeeee);double q=move((s-.38-.09*i)/.6);if(q>0)roundfill(54,y-10,bars[i]*q,9,2,ACCENT);
 word(pace[i],246,y,14,BLACK,1,-.035,1);}
 roundfill(97,541,90,4,2,BLACK);cairo_restore(c);
}
void line(double w,int rgb,double a=1){
  cairo_set_line_width(c,w);color(rgb,a);cairo_stroke(c);
}
void segment(double x,double y,double ex,double ey,double w,int rgb,double a=1){
  cairo_move_to(c,x,y);cairo_line_to(c,ex,ey);line(w,rgb,a);
}
void ring(double x,double y,double r,double w,int rgb,double a=1,double start=0,double end=pi*2){
  cairo_arc(c,x,y,r,start,end);line(w,rgb,a);
}
void tick(double x,double y,double size,double u,int ink){
  cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,size,size);
  cairo_move_to(c,-.41,.02);
  double a=bound(u*3.2),b=bound((u-.3125)/.6875);
  cairo_line_to(c,-.41+a*.275,.02+a*.26);if(b>0)cairo_line_to(c,-.135+.56*b,.28-.58*b);line(.113,ink);cairo_restore(c);
}
void caption(string a,string b,double s,double px,int ink,int dotColor){
  double y=327,gap=px*.945;
  if(b.empty())y=360+px*.35;
  slide(a,54,y,px,(s+.065)/.6,ink,2,-.046);
  if(!b.empty())slide(b,54,y+gap,px,(s-.105)/.62,ink,2,-.046);
  double dx=word(b.empty()?a:b,0,0,px,ink,2,-.046,0,0,0);
  dot(54+dx+px*.102,y+(b.empty()?0:gap)-px*.076,px*.082*move((s-.41)/.44),dotColor);
}
void swish(double u,int rgb){
  if(u<=0)return;
  double x=W-(W+240)*push(u);
  cairo_move_to(c,x,H);cairo_line_to(c,x+240,0);cairo_line_to(c,W,0);cairo_line_to(c,W,H);cairo_close_path(c);color(rgb);cairo_fill(c);
}
void title(double t){
  rect(0,0,W,H,BONE);
  const double s=move((t-.07)/2.04);
  obj(4+36*ease(t/4.2),530+401*s,442-78*s,1780-1030*s-.9*t,-.43+.54*s+.035*t);
  const char* lines[]={"Build","Grow","Protect"};
  for(int i=0;i<3;i++){
    double q=(t-.51-.5*i)/.69,y=242+i*144;
    slide(lines[i],59,y,152,q,BLACK,2,-.058);
    double dx=word(lines[i],0,0,152,BLACK,2,-.058,0,0,0);
    dot(59+dx+15,y-12,12*move((q-.36)/.74),ACCENT);
  }
  swish((t-3.6)/.4,ACCENT);
}
void mobile(double t){
  rect(0,0,W,H,ACCENT);
  cairo_save(c);cairo_translate(c,950,360);cairo_rotate(c,-.26*t);
  double r=435*move((t+.02)/1.03);
  if(r>0){
    for(int j=0;j<120;j++){
      double a=j*2*pi/120.;
      double q=bound((t+.02)/1.2)*2*pi;
      double end=r*(j%5?.954:.84);
      if(a<=q)segment(r*cos(a),r*sin(a),end*cos(a),end*sin(a),j%5?1.4:2.3,INK,.48);
    }
    ring(0,0,r*.775,2,INK,.52,-pi/2,-pi/2+move(t/1.25)*2*pi);
  }
  cairo_restore(c);
  caption("Mobile","apps",t,140,INK,INK);
  phone(t-.02);
  swish((t-2.65)/.35,BONE);
}
void mapCard(double t){
  cairo_save(c);
  double s=move((t+.04)/.85);
  cairo_translate(c,1079+590*(1-s)-t*23,362+78*(1-s));
  cairo_rotate(c,-.126+.019*t-.16*(1-s));
  cairo_translate(c,-355,-250);
  for(int j=30;j>0;j--) roundfill(-j,12-j,755+j*2,502+j*2,34+j,0,.008);
  roundfill(0,0,755,502,34,BLACK);
  roundrect(9,9,737,484,26);cairo_clip(c);
  rect(9,9,737,484,WHITE);
  for(int i=0;i<3;i++)dot(47+20*i,41,5,0xd9d9d7);
  roundfill(193,23,365,36,18,0xf4f4f2);
  word("Dispatch",375,47,17,0x5f5f5f,1,-.022,.5);
  rect(9,77,737,1,0xdadad9);
  word("Routecraft",33,128,28,BLACK,2,-.055);
  word("Shipments",34,192,21,BLACK,1,-.036);
  for(int j=0;j<3;j++){
    double y=216+84*j;rect(0,y,252,1,0xe9e9e7);
    if(j==0){rect(9,y,237,84,ACCENT,.11);rect(9,y,6,84,ACCENT);}
    string city[]={"Williamsburg","Dumbo","Fort Greene"};
    string num[]={"4827","4706","4619"};
    word("RC "+num[j],36,y+32,15,0x696969,1,-.025);
    word(city[j],35,y+59,19,BLACK,2,-.03);
  }
  clip(243,78,504,427);
  rect(243,78,504,427,0xe7e6e2);
  cairo_save(c);cairo_translate(c,474,310);cairo_rotate(c,-.49);
  for(int j=-26;j<27;j++)segment(-650,j*19,650,j*19,j%6?2:5,WHITE);
  for(int j=-15;j<16;j++)segment(j*40,-500,j*40,500,j%5?2:5,WHITE);
  rect(-100,-52,52,86,0xd9dfd5);
  rect(110,-178,49,72,0xd9dfd5);
  cairo_restore(c);
  cairo_move_to(c,498,68);cairo_curve_to(c,673,321,410,307,551,528);line(74,0xc4cdcf);
  segment(459,293,612,223,12,WHITE);
  segment(455,299,616,229,2,0xdfdfda);
  double P[][2]={{306,371},{363,341},{345,306},{394,280},{410,311},{447,291},{461,317},{493,300},{489,285},{595,237},{614,275},{674,244},{641,177}};
  double p=12*ease((t-.23)/1.91);
  auto path=[&](double pct,int rgb,double w){
    double x=P[0][0],y=P[0][1];cairo_move_to(c,x,y);
    for(int i=1;i<=12;i++){double f=bound(pct-i+1);x+=f*(P[i][0]-x);y+=f*(P[i][1]-y);cairo_line_to(c,x,y);}
    line(w,rgb);return pair<double,double>{x,y};
  };
  path(12,WHITE,10);path(12,0xababac,4);auto pt=path(p,ACCENT,7);
  dot(306,371,12,WHITE);dot(306,371,7,BLACK);
  dot(641,177,14,BLACK);dot(641,177,7,ACCENT);
  dot(pt.first,pt.second,27,ACCENT,.28);dot(pt.first,pt.second,16,WHITE);dot(pt.first,pt.second,12,ACCENT);
  cairo_restore(c);
}
void web(double t){
  rect(0,0,W,H,BONE);
  caption("Web","development",t,96,BLACK,ACCENT);
  mapCard(t);
  swish((t-2.65)/.35,BLACK);
}
void automate(double t){
  rect(0,0,W,H,BLACK);
  caption("AI","automation",t,103,WHITE,ACCENT);
  cairo_save(c);cairo_translate(c,930,358);cairo_scale(c,.94,.94);
  for(int row=0;row<3;row++){
    const double x=-254,y=(row-1)*202;
    const double prog=move((t-.085*row)/.5);
    double q=bound((t-.3-.14*row)/1.23);
    double xa=x,ya=y;
    for(int j=1;j<=100;j++){
      const double u=j/100.,xx=x+260*u;
      const double yy=y*(1-ease(u));
      segment(xa,ya,xx,yy,2,(u<q)?ACCENT:0x383838);
      xa=xx;ya=yy;
    }
    dot(x+260*q,y*(1-ease(q)),6,ACCENT);
    if(prog>.01){
      cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,prog,prog);
      roundfill(-48,-48,96,96,25,WHITE);
      if(!row){
        roundrect(-24,-17,48,34,5);line(3.8,BLACK);
        cairo_move_to(c,-21,-14);cairo_line_to(c,0,1);cairo_line_to(c,21,-14);line(3.8,BLACK);
      }else if(row==1){
        roundrect(-22,-21,44,37,10);line(4,BLACK);
        for(int i=-1;i<=1;i++)dot(i*10,-2,2.7,BLACK);
        segment(-7,16,-14,23,4,BLACK);
      }else{
        roundrect(-18,-23,36,46,5);line(4,BLACK);
        for(int i=-1;i<=1;i++)segment(-9,i*10,9-(i==1?8:0),i*10,3,BLACK);
      }
      cairo_restore(c);
    }
  }
  double q=ease((t-1.58)/.53);
  segment(0,0,250,0,2,0x444444);segment(0,0,250*q,0,2,ACCENT);dot(250*q,0,6,ACCENT);
  double rr=move(t/.6);
  dot(0,0,89*rr,ACCENT);ring(0,0,(105+fmod(t*42,36))*rr,1.15,ACCENT,.56-.55*fmod(t*42,36)/36);
  if(rr>.1){cairo_save(c);cairo_scale(c,rr,rr);cairo_rotate(c,1.4*ease(t/2.7));for(int j=0;j<12;j++){cairo_rotate(c,pi/6);segment(0,14,0,48,6,INK);}cairo_restore(c);}
  dot(250,0,50,0x303030);dot(250,0,50*move((t-1.8)/.4),WHITE);
  tick(250,0,54,ease((t-1.93)/.39),BLACK);
  cairo_restore(c);
  swish((t-2.68)/.32,BONE);
}
void search(double t){
  rect(0,0,W,H,BONE);
  caption("SEO","",t,196,BLACK,ACCENT);
  cairo_save(c);cairo_translate(c,928,362);
  double q=move((t+.02)/.65);
  for(int i=0;i<8;i++){
    double y=-292+85*i,p=move((t-.025*i)/.65);
    double l=390+112*cos(i*2.7);
    roundfill(-225+(1-p)*710,y,l,18,9,0xdddcd8);
    roundfill(-225+(1-p)*710,y+32,l*.56,10,5,0xe2e1de);
  }
  double x=-55+72*sin(t*2.5),y=78*cos(t*2.17);
  cairo_translate(c,x,y);cairo_scale(c,.1+q*.9,.1+q*.9);
  segment(114,114,218,218,50,BLACK);dot(0,0,169,BLACK);
  dot(0,0,150,ACCENT);
  double a=move((t-.25)/.7);
  roundfill(-109,-44,217*a,26,min(13.,a*106.),INK);
  roundfill(-109,3,185*a,12,min(6.,a*90.),INK,.82);
  roundfill(-109,30,119*a,12,min(6.,a*55.),INK,.82);
  cairo_restore(c);
  swish((t-2.64)/.36,BLACK);
}
void secure(double t){
  rect(0,0,W,H,BLACK);
  caption("Cybersecurity","",t,98,WHITE,ACCENT);
  cairo_save(c);cairo_translate(c,980,362);
  for(int i=0;i<23;i++){
    double u=i/22.,a=move((t-.022*i)/.81);
    if(!a)continue;
    cairo_save(c);cairo_rotate(c,.88*(1-a));
    double zz=(1.11-.87*u)*a*(1+.017*sin(u*5-3*t));
    cairo_scale(c,zz,zz);
    cairo_move_to(c,0,-222);
    cairo_curve_to(c,39,-188,112,-157,189,-151);
    cairo_line_to(c,189,-7);
    cairo_curve_to(c,189,100,75,205,0,246);
    cairo_curve_to(c,-75,205,-189,100,-189,-7);
    cairo_line_to(c,-189,-151);
    cairo_curve_to(c,-112,-157,-39,-188,0,-222);
    cairo_close_path(c);
    line(((i==0)?6.:2.7)/zz,ACCENT,.4+.6*pow(.5+.5*sin(6*t+u*11),2));
    cairo_restore(c);
  }
  dot(0,0,109*move((t-.98)/.7),BLACK);
  dot(0,0,93*move((t-1.05)/.65),ACCENT);
  tick(0,0,105,ease((t-1.3)/.58),INK);
  cairo_restore(c);
}
