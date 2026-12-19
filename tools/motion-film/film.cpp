// Devtrel. Frame-accurate edit at 24 fps / 120 bpm.
// Reuse the studio type and device renderers.
#include "../agency-reel/film.cpp"
constexpr int GOLD=0xffca0a, CARBON=0x0a0a09, SNOW=0xf6f5f1;
struct Stills {
   Image pilot{"../tools/motion-film/stills/onyx.webp"}, jacket{"../tools/motion-film/stills/driver.webp"}, runner{"motion/sprint.webp"},
      road{"motion/road.webp"}, studio{"motion/studio.webp"}, detail{"motion/detail.webp"};
};
void stage(int rgb){rect(0,0,W,H,rgb);}
// The same two contours as public/motion/symbol.svg, centered on the title safe area.
void shape(double x,double y,double w,int col){
  cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,w/100.,w/100.);
  cairo_matrix_t m;cairo_matrix_init(&m,1,0,-.08749,1,0,0);cairo_transform(c,&m);
  cairo_translate(c,-47.38,-30);
  cairo_move_to(c,36,0);cairo_line_to(c,50,0);cairo_line_to(c,50,45);
  cairo_line_to(c,36,60);cairo_line_to(c,0,60);cairo_line_to(c,0,31);
  cairo_line_to(c,14,17);cairo_line_to(c,36,17);cairo_close_path(c);
  cairo_rectangle(c,14,31,22,15);
  cairo_move_to(c,56,0);cairo_line_to(c,70,0);cairo_line_to(c,70,17);
  cairo_line_to(c,95,17);cairo_line_to(c,82,31);cairo_line_to(c,70,31);
  cairo_line_to(c,70,46);cairo_line_to(c,100,46);cairo_line_to(c,86,60);
  cairo_line_to(c,56,60);cairo_close_path(c);
  cairo_set_fill_rule(c,CAIRO_FILL_RULE_EVEN_ODD);color(col);cairo_fill(c);cairo_restore(c);
}
void type(string str,double x,double y,double w,int col,int wt=3,double ls=-.076,double align=.5){
  double base=word(str,0,0,200,0,wt,ls,0,0,0);
  double px=200*w/base;
  word(str,x,y+px*.353,px,col,wt,ls,align);
}
// Crop around a point expressed in normalized source space.
void shot(Image& img,double w,double u,double v,double x=W*.5,double y=H*.5){
  img.draw(x+(.5-u)*w,y+(.5-v)*w*img.h/img.w,w,0,false);
}
void sprint(Stills& p,double t){
  const double w=2070-430*move(t)+47*t;
  shot(p.runner,w,.794-.047*move(t),.31+.084*move(t),833,264);
}
void road(Stills& p,double t){
  const double w=1970-450*move(t)+106*t;
  shot(p.road,w,.738,.512,870+110*t,362+58*t);
}
void studio(Stills& p,double t){
  shot(p.studio,1580-t*228,.42+.06*t,.514,607,366);
}
void hand(Stills& p,double t){
  shot(p.detail,1708-224*move(t),.601,.645,662+78*t,416-69*t);
}
void turn(double t){
  stage(SNOW);
  obj(1+50*bound(t),625+135*t,363,1470-705*move(t),-.18+.42*t);
}
void hero(Stills& p,double t){
  stage(GOLD);
  // A continuous end-to-start pan. t=0 is the first poster frame.
  double w=895+82*t+188*pow(max(0.,t),4);
  p.pilot.draw(637+21*t,20-77*t+92*min(0.,t)+w/2.,w,0,false);
}
void teaser(int i,Stills& p){
  if(i<24)hero(p,i/24.);
  else if(i<42)sprint(p,(i-24)/18.);
  else if(i<57)turn(.1+.57*(i-42)/15.);
  else if(i<73)hand(p,(i-57)/16.);
  else if(i<90)road(p,(i-73)/17.);
  else if(i<104){stage(SNOW);shot(p.jacket,1715-195*(i-90)/14.,.558,.394);}
  else hero(p,(i-120)/24.);
}
void edit(int i,Stills& p);
int main(int argc,char**argv){
  palette="gold";ACCENT=GOLD;INK=CARBON;
  FT_Init_FreeType(&lib);font(0,455);font(1,548);font(2,660);font(3,805);
  Stills stills;
  auto surface=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);c=cairo_create(surface);
  auto opts=cairo_font_options_create();cairo_font_options_set_hint_metrics(opts,CAIRO_HINT_METRICS_OFF);cairo_font_options_set_hint_style(opts,CAIRO_HINT_STYLE_NONE);cairo_font_options_set_antialias(opts,CAIRO_ANTIALIAS_GRAY);cairo_set_font_options(c,opts);
  cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);
  bool preview=argc>1&&string(argv[1])=="teaser";
  int stride=(argc>2)?atoi(argv[2]):1;int first=(argc>3)?atoi(argv[3]):0;
  for(int i=first;i<(preview?5:24)*24;i+=stride){
    cairo_save(c);stage(CARBON);
    if(preview)teaser(i,stills);else edit(i,stills);
    cairo_restore(c);cairo_surface_flush(surface);
    if(fwrite(cairo_image_surface_get_data(surface),1,W*H*4,stdout)!=W*H*4)return 1;
  }
  return 0;
}
void stripe(double x,double y,double size,int rgb){
  cairo_save(c);cairo_translate(c,x,y);
  cairo_move_to(c,-size*.45,size*.5);cairo_line_to(c,-size*.13,-size*.5);
  cairo_line_to(c,size*.45,-size*.5);cairo_line_to(c,size*.13,size*.5);
  cairo_close_path(c);color(rgb);cairo_fill(c);cairo_restore(c);
}
void rotor(Stills& p,double t){
  stage(GOLD);shot(p.pilot,2835-490*t,.394-.024*t,.274-.018*t);
}
void cover(double t){
  stage(GOLD);
  double q=move((t+.12)/.67);
  for(int j=-1;j<=1;j++){
    double y=360+j*(231+225*(1-q));
    devtrel(640+j*147*(1-q),y,899,BLACK);
  }
}
void apps(Stills& p,double t){
  // A runner carries through from the preceding shot. The vertical split
  // then becomes the gold backdrop of the actual interface.
  double bar=815-127*move((t+.04)/.72)+610*push((t-1.24)/.37);
  stage(GOLD);
  cairo_save(c);clip(bar,0,W,H);shot(p.runner,1520+72*t,.788,.394,936+15*t,270);cairo_restore(c);
  slide("Mobile",33,342,190,(t+.14)/.57,CARBON,3,-.079);
  slide("apps",33,511,190,(t+.02)/.57,CARBON,3,-.079);
  if(t>1.2){
    cairo_save(c);
    const double a=1.-move((t-1.18)/.56);cairo_translate(c,593*a+9*t,0);
    phone(.21+(t-1.18)*.95);cairo_restore(c);
  }
}
void closephone(double t){
  stage(GOLD);
  cairo_save(c);cairo_translate(c,650,352+172*t);
  double zoom=3.68-.68*move(t);cairo_scale(c,zoom,zoom);
  cairo_rotate(c,-.094+.123*t);cairo_translate(c,-926,-277);
  phone(1.32+t);cairo_restore(c);
}
void route(double t){
  stage(SNOW);
  slide("Web",32,327,201,(t+.13)/.55,CARBON,3,-.078);
  slide("development",36,454,100,(t+.01)/.55,CARBON,3,-.065);
  cairo_save(c);cairo_translate(c,0,0);mapCard(.205+t*1.23);cairo_restore(c);
}
void closemap(double t){
  stage(SNOW);
  cairo_save(c);cairo_translate(c,635,350);double z=2.07+.38*t;
  cairo_scale(c,z,z);cairo_translate(c,-1095-133*t,-360+31*t);mapCard(1.02+1.08*t);cairo_restore(c);
}
void ai(double t){
  // Reframe the original nodes independently, with a new type column.
  stage(BLACK);
  double phase=t+.165;
  slide("AI workflow",41,336,103,(phase+.07)/.62,SNOW,3,-.06);
  slide("automation",41,438,103,(phase-.04)/.62,GOLD,3,-.06);
  cairo_save(c);clip(648,0,632,H);
  cairo_translate(c,14,0);automate(phase);cairo_restore(c);
}
void seo(Stills& p,double t){
  stage(CARBON);
  // A single circular aperture enlarges the lettering as it tracks across it.
  type("SEO",640,352,1180,SNOW,3,-.082);
  double x=114+957*ease(t*.5),y=358+88*sin(2.9*t);
  double r=224+19*cos(t*4.8);
  cairo_save(c);cairo_arc(c,x,y,r,0,2*pi);cairo_clip(c);
  stage(GOLD);cairo_translate(c,x,y);cairo_scale(c,1.25,1.25);cairo_translate(c,-x,-y);
  type("SEO",640,352,1180,CARBON,3,-.082);
  cairo_restore(c);
}
void safety(Stills& p,double t){
  stage(GOLD);
  double a=move((t+.1)/.72);
  cairo_save(c);
  clip(0,0,W,513);
  shot(p.jacket,1187-429*a+49*t,.536,.394,700-54*a,267);
  cairo_restore(c);
  rect(0,481,W,239,GOLD);
  slide("Cybersecurity",33,640,188,(t+.18)/.64,CARBON,3,-.067);
  // The identification stripes converge at the edges of the helmet.
  for(int j=0;j<3;j++){
    double z=move((t+.045-j*.07)/.78);
    stripe(-184+251*z+j*80,256,112,CARBON);
    stripe(1280+184-251*z-j*80,256,112,CARBON);
  }
}
void endmark(double t){
  stage(GOLD);double z=move((t+.055)/.64);
  shape(640,360,298+1085*(1.-z),CARBON);
}
void edit(int i,Stills& p){
  // The cue runs at two beats/sec. Subcuts land on the individual drum notes.
  if(i<18)hero(p,i/21.);
  else if(i<30)rotor(p,(i-18)/12.);
  else if(i<48)cover((i-30)/24.);
  else if(i<66)hand(p,(i-48)/18.);
  else if(i<78)studio(p,(i-66)/12.);
  else if(i<96)sprint(p,(i-78)/18.);
  else if(i<156)apps(p,(i-96)/24.);
  else if(i<174)closephone((i-156)/18.);
  else if(i<198)road(p,(i-174)/24.);
  else if(i<234)route((i-198)/24.);
  else if(i<258)closemap((i-234)/24.);
  else if(i<270)turn((i-258)/24.);
  else if(i<330)ai((i-270)/24.);
  else if(i<348)turn(.48+(i-330)/36.);
  else if(i<396)seo(p,(i-348)/24.);
  else if(i<414){stage(SNOW);shot(p.jacket,1995-249*(i-396)/18.,.527,.334);}
  else if(i<468)safety(p,(i-414)/24.);
  else if(i<486)studio(p,(i-468)/18.);
  else if(i<495)hand(p,(i-486)/9.);
  else if(i<504)sprint(p,(i-495)/9.);
  else if(i<516)rotor(p,(i-504)/12.);
  else if(i<528)hero(p,1.-(i-516)/12.);
  else endmark((i-528)/24.);
}
