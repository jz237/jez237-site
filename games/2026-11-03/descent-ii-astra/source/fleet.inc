/* Native D2 object poses drive Overload render batches. Simulation still uses the D2 POF. */
#include "polyobj.h"
#include "robot.h"
#include "astra_fleet_types.inc"
typedef struct {unsigned mat,joint,count,part;float *v;} astra_batch;
typedef struct {int tried,count;astra_batch *group;unsigned char *bytes;unsigned size;GLuint buffer;astra_batch *shadow;unsigned char *shadow_bytes;int shadow_count;unsigned shadow_size;} astra_chassis;
static astra_chassis af_models[32];
static GLuint af_maps[64][2],fleet_program;
static int af_enabled=-1,fleet_failed,af_draws,af_uploads;
int astra_robot_id=-1;
static GLint af_room_cinema=-1,af_light_on,af_lpos,af_lcolor,af_ldir,af_shadow_on,af_shadow_center,af_shadow_lamp,af_shadow_right,af_shadow_up,af_shadow_normal,af_shadow_size,af_shadow_depth;
static GLint af_basis,af_origin,af_energy,af_flash,af_clock,af_charge,af_wreck_heat,af_wreck_part;
static GLint af_actor_rim=-1,af_shots=-1,af_shot_color=-1,af_shot_mix=-1;
static void af_program_init(void){
    const char *vs="varying mediump vec2 uv;varying highp vec3 p,n,t,q,up;varying mediump float hand;"
        "uniform mat3 axis;uniform vec3 origin;"
        "void main(){q=gl_Vertex.xyz;p=axis*q+origin;gl_Position=gl_ProjectionMatrix*vec4(p,1.);"
        "mat3 rot=mat3(normalize(axis[0]),normalize(axis[1]),normalize(axis[2]));"
        "n=normalize(rot*(gl_Color.xyz*2.-1.));hand=gl_Color.a*2.-1.;uv=gl_MultiTexCoord0.xy;"
        "vec2 e=gl_MultiTexCoord0.zw*2.-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));"
        "if(v.z<0.)v.xy=(1.-abs(v.yx))*sign(v.xy+vec2(.000001));t=normalize(rot*v);up=rot[1];}";
    const char *fs="precision highp float;varying mediump vec2 uv;varying highp vec3 p,n,t,q,up;varying mediump float hand;"
        "uniform sampler2D paint,detail;uniform vec3 energy;uniform vec4 flash;uniform float clock,charge,wreckHeat,wreckPart;"
        "uniform float lightOn,shadowOn,shadowDepth,roomCinema,actorRim,shotMix;uniform vec4 lamps[4],lampColor[4],lampDir[4],shots[4],shotColor[4];"
        "uniform sampler2D machineryShadow;uniform vec3 shadowCenter,shadowLamp,shadowRight,shadowUp,shadowNormal;uniform vec2 shadowSize;"
        "void main(){vec4 a=texture2D(paint,uv),m=texture2D(detail,uv);vec3 N=normalize(n),T=normalize(t-N*dot(t,N));"
        "vec2 xy=(m.xy*2.-1.)*.82;N=normalize(T*xy.x+cross(N,T)*hand*xy.y+N*sqrt(max(.06,1.-dot(xy,xy))));"
        "vec3 V=normalize(-p),K=normalize(vec3(-.63,.80,.82)),R=normalize(vec3(.72,.28,-.68));"
        "float key=max(dot(N,K),0.),rim=pow(1.-max(dot(N,V),0.),2.6),rough=m.a,metal=m.b;"
        "float coat=pow(max(dot(N,normalize(K+V)),0.),mix(100.,12.,rough));"
        "vec3 base=pow(max(a.rgb,vec3(.014)),vec3(.79));"
        "vec3 color=base*(mix(.30,.17,roomCinema)+key*mix(1.18,.50,roomCinema)+max(dot(N,R),0.)*.24)*energy;"
        "color+=coat*mix(vec3(.65,.75,.86),max(base,vec3(.24)),metal)*(.44+.65*metal);"
        "color+=vec3(.09,.38,.46)*rim*(.35+max(dot(N,R),0.))*(1.-.6*actorRim*roomCinema);"
        "if(lightOn>.5)color*=mix(.60,1.12,dot(N,normalize(up))*.5+.5);"
        "vec3 F=flash.xyz-p;float fd=length(F);color+=(1.-shotMix)*vec3(1.,.40,.13)*flash.w/(1.+fd*fd*.01)*max(0.,dot(N,F/max(.1,fd)))*base;"
        /* pyre114: with Cinematic lighting, up to four nearby shots light Overload rooms and robots in their own colours. */
        "if(shotMix>0.){for(int i=0;i<4;i++){if(shotColor[i].w<=0.)continue;vec3 d=shots[i].xyz-p;float sl=length(d);vec3 L=d/max(.01,sl);float sf=pow(max(0.,1.-sl/max(1.,shots[i].w)),2.);"
        "color+=shotColor[i].rgb*sf*(base*(.10+1.3*max(0.,dot(N,L)))+pow(max(0.,dot(N,normalize(L+V))),mix(70.,10.,rough))*mix(vec3(.22),base,metal)*.8);}}"
        "vec3 emission=mix(vec3(.20,.79,1.),max(base,vec3(.15)),smoothstep(.08,.42,max(base.r,base.g)-base.b));"
        "color+=emission*pow(a.a,.77)*(1.32+.075*sin(clock*3.));"
        "if(lightOn>.5){vec3 local=vec3(0.);for(int i=0;i<4;i++){vec3 d=lamps[i].xyz-p;if(lampColor[i].w<0.&&lampDir[i].w>0.)d+=lampDir[i].xyz*clamp(dot(-d,lampDir[i].xyz),-lampDir[i].w,lampDir[i].w);float dist=length(d),radius=max(1.,lamps[i].w)*(1.+.2*roomCinema);vec3 L=d/max(.01,dist);"
        "float fall=pow(max(0.,1.-dist/radius),2.);float cone=lampColor[i].w<0.?1.:smoothstep(lampColor[i].w,min(.999,lampColor[i].w+.09),dot(-L,lampDir[i].xyz));"
        "float diffuse=max(0.,dot(N,L));float spec=pow(max(0.,dot(N,normalize(L+V))),mix(80.,8.,rough));local+=lampColor[i].rgb*fall*cone*(base*(.14+diffuse*1.8)+step(1.5,lightOn)*(.22*base+.08*metal)*rim*diffuse+spec*mix(vec3(.18),base,metal)*.7+actorRim*roomCinema*rim*smoothstep(-.15,.65,-dot(L,V))*mix(vec3(.5),base,.3));}"
        "float shade=1.;if(shadowOn>.5){vec3 D=p-shadowLamp;float denom=dot(D,shadowNormal);float z=dot(p-shadowCenter,shadowNormal);"
        "if(denom<-.001&&z<shadowDepth){vec3 H=shadowLamp+D*(dot(shadowCenter-shadowLamp,shadowNormal)/denom)-shadowCenter;vec2 st=vec2(dot(H,shadowRight),dot(H,shadowUp))/shadowSize+.5;"
        "if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){float mask=texture2D(machineryShadow,st).r;shade=1.-.75*mask;}}}"
        "color+=local*shade*(1.+.6*roomCinema*(1.-actorRim));color*=.90+.10*shade;}"
        "color+=vec3(1.,.26,.035)*charge*(pow(a.a,.5)*1.3+rim*.45);"
        "if(wreckHeat>0.){vec3 Q=q*vec3(.85,.86,.91);float edge=abs(Q.x+.43);if(wreckPart>1.5)edge=abs(Q.x-.43);if(wreckPart>2.5)edge=abs(Q.y+.43);if(wreckPart>3.5)edge=abs(Q.y-.48);if(wreckPart>4.5)edge=abs(Q.z+.52);if(wreckPart>5.5)edge=abs(Q.z-.59);if(wreckPart<.5)edge=min(min(abs(abs(Q.x)-.43),abs(Q.y+.43)),abs(Q.z-.59));float jagged=.018*sin(q.x*31.+q.y*27.+q.z*43.);float cut=exp(-abs(edge+jagged)*30.);vec3 hot=mix(vec3(1.,.045,.003),vec3(1.8,.65,.08),wreckHeat);color+=hot*cut*wreckHeat*3.2;}"
        "if(lightOn>.5){float hz=min(.22,1.-exp(-max(0.,-p.z-14.)*.0017));color=mix(color,vec3(.11,.16,.18),hz);}"
        "gl_FragColor=vec4(color/(1.+.23*color),1.);}";
    GLuint v=astra_compile(GL_VERTEX_SHADER,vs),f=astra_compile(GL_FRAGMENT_SHADER,fs);
    if(!v||!f){fleet_failed=1;return;}
    fleet_program=glCreateProgram();glAttachShader(fleet_program,v);glAttachShader(fleet_program,f);glLinkProgram(fleet_program);
    glDeleteShader(v);glDeleteShader(f);GLint ok;glGetProgramiv(fleet_program,GL_LINK_STATUS,&ok);
    if(!ok){char log[512]={0};glGetProgramInfoLog(fleet_program,sizeof log,NULL,log);fprintf(stderr,"Astra fleet: %s\n",log);fleet_failed=1;return;}
    glUseProgram(fleet_program);glUniform1i(glGetUniformLocation(fleet_program,"paint"),0);glUniform1i(glGetUniformLocation(fleet_program,"detail"),1);
    af_basis=glGetUniformLocation(fleet_program,"axis");af_origin=glGetUniformLocation(fleet_program,"origin");
    af_energy=glGetUniformLocation(fleet_program,"energy");af_flash=glGetUniformLocation(fleet_program,"flash");af_clock=glGetUniformLocation(fleet_program,"clock");
    af_light_on=glGetUniformLocation(fleet_program,"lightOn");af_room_cinema=glGetUniformLocation(fleet_program,"roomCinema");af_lpos=glGetUniformLocation(fleet_program,"lamps[0]");af_lcolor=glGetUniformLocation(fleet_program,"lampColor[0]");af_ldir=glGetUniformLocation(fleet_program,"lampDir[0]");
    af_shadow_on=glGetUniformLocation(fleet_program,"shadowOn");af_shadow_center=glGetUniformLocation(fleet_program,"shadowCenter");af_shadow_lamp=glGetUniformLocation(fleet_program,"shadowLamp");af_shadow_right=glGetUniformLocation(fleet_program,"shadowRight");af_shadow_up=glGetUniformLocation(fleet_program,"shadowUp");af_shadow_normal=glGetUniformLocation(fleet_program,"shadowNormal");af_shadow_size=glGetUniformLocation(fleet_program,"shadowSize");af_shadow_depth=glGetUniformLocation(fleet_program,"shadowDepth");glUniform1i(glGetUniformLocation(fleet_program,"machineryShadow"),2);
    af_charge=glGetUniformLocation(fleet_program,"charge");
    af_actor_rim=glGetUniformLocation(fleet_program,"actorRim");af_shots=glGetUniformLocation(fleet_program,"shots[0]");af_shot_color=glGetUniformLocation(fleet_program,"shotColor[0]");af_shot_mix=glGetUniformLocation(fleet_program,"shotMix");
    af_wreck_heat=glGetUniformLocation(fleet_program,"wreckHeat");af_wreck_part=glGetUniformLocation(fleet_program,"wreckPart");
    glUseProgram(0);
}
/* pyre114: the frame's shot lights (astra_frame_lights), for Overload rooms and robots. */
static void af_shot_uniforms(void){
    float live=astra_shots_live();glUniform1f(af_shot_mix,live);
    if(live>0){glUniform4fv(af_shots,4,&astra_shot_pos[0][0]);glUniform4fv(af_shot_color,4,&astra_shot_col[0][0]);}
}
/* Split once at load time, by hull section. Draws reuse these exact triangles and maps for the intact ship,
 * its missing sections and its detached fragments. */
static void af_split(const astra_batch *g,unsigned batches,unsigned bytes,unsigned char **out_bytes,astra_batch **out_group,int *out_count,unsigned *out_size){
    *out_bytes=NULL;*out_group=NULL;*out_count=0;*out_size=0;
    astra_batch *split=calloc(batches*AC_PARTS,sizeof(*split));unsigned char *sorted=malloc(bytes?bytes:1);
    if(!split||!sorted){free(split);free(sorted);return;}
    unsigned used=0,offset=0;
    for(unsigned b=0;b<batches;b++)for(int part=0;part<AC_PARTS;part++){
        astra_batch next={g[b].mat,g[b].joint,0,part,(float*)(sorted+offset)};
        for(unsigned j=0;j+2<g[b].count;j+=3){float *v=g[b].v+j*11;
            int region=ac_region((v[0]+v[11]+v[22])*.85f/3,(v[1]+v[12]+v[23])*.86f/3,(v[2]+v[13]+v[24])*.91f/3);
            if(region!=part)continue;memcpy(sorted+offset,v,132);offset+=132;next.count+=3;
        }
        if(next.count)split[used++]=next;
    }
    *out_bytes=sorted;*out_group=split;*out_count=used;*out_size=offset;
}
static int af_load_mesh(int id){
    astra_chassis *ch=&af_models[id];if(ch->tried)return ch->count;
    ch->tried=1;char name[32];snprintf(name,sizeof name,"fleet%d.mesh",id);
    PHYSFS_File *file=PHYSFS_openRead(name);if(!file)return 0;
    int length=PHYSFS_fileLength(file);if(length<16||length>32*1024*1024){PHYSFS_close(file);return 0;}
    unsigned char *data=malloc(length);int ok=data&&PHYSFS_readBytes(file,data,length)==length;PHYSFS_close(file);
    if(!ok){free(data);return 0;}
    unsigned batches=*(unsigned*)data,at=4;
    if(batches<1||batches>128){free(data);return 0;}
    astra_batch *g=calloc(batches,sizeof(*g));
    for(unsigned i=0;ok&&i<batches;i++){
        if(at+12>(unsigned)length){ok=0;break;}
        unsigned *h=(unsigned*)(data+at);at+=12;
        if(h[0]>=64||h[1]>2||h[2]>(length-at)/44){ok=0;break;}
        g[i]=(astra_batch){h[0],h[1],h[2],0,(float*)(data+at)};at+=h[2]*44;
    }
    if(!ok||at!=length){free(data);free(g);return 0;}
    /* The original triangles are kept for the moving shadows, drawn several times a frame. */
    af_split(g,batches,length,&ch->shadow_bytes,&ch->shadow,&ch->shadow_count,&ch->shadow_size);
    /* pyre117: finer triangles for drawing (astra_tessellate.inc). */
    unsigned triangles=0;for(unsigned b=0;b<batches;b++)triangles+=g[b].count/3;
    int level=astra_tessellation_level(triangles);
    astra_batch *fine=calloc(batches,sizeof(*fine));float **made=calloc(batches,sizeof(float*));unsigned total=0;
    if(fine&&made)for(unsigned b=0;b<batches;b++){
        fine[b]=g[b];int n=0;
        if(level>1&&(made[b]=astra_tessellate(g[b].v,g[b].count,(at_format){11,3,1,9,0},level,.0002f,&n))){fine[b].v=made[b];fine[b].count=n;}
        total+=fine[b].count*44;
    }
    if(fine&&made)af_split(fine,batches,total,&ch->bytes,&ch->group,&ch->count,&ch->size);
    if(!ch->bytes)af_split(g,batches,length,&ch->bytes,&ch->group,&ch->count,&ch->size);
    if(made)for(unsigned b=0;b<batches;b++)free(made[b]);
    free(made);free(fine);free(data);free(g);return ch->count;
}
static int ac_model(const object *robot){
    int model=Robot_info[robot->id].model_num;
    return model<(int)sizeof(astra_fleet_type)?astra_fleet_type[model]:(Robot_info[robot->id].boss_flag?6:(robot->id*7+3)%12);
}
static unsigned ac_available(const object *robot){
    int id=ac_model(robot);if(!af_load_mesh(id))return 0;unsigned mask=0;
    for(int i=0;i<af_models[id].count;i++)mask|=1u<<af_models[id].group[i].part;
    return mask;
}
static int af_bind(unsigned id){
    for(int unit=0;unit<2;unit++){
        glActiveTexture(unit?GL_TEXTURE1:GL_TEXTURE0);
        if(!af_maps[id][unit]){
            char name[32];png_data im;snprintf(name,sizeof name,unit?"relief%d.png":"coat%d.png",id);
            if(!read_png(name,&im)){glActiveTexture(GL_TEXTURE0);return 0;}
            glGenTextures(1,&af_maps[id][unit]);glBindTexture(GL_TEXTURE_2D,af_maps[id][unit]);
            GLenum fmt=im.channels==4?GL_RGBA:GL_RGB;
            glTexImage2D(GL_TEXTURE_2D,0,fmt,im.width,im.height,0,fmt,GL_UNSIGNED_BYTE,im.data);free(im.data);
            glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
            glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);glGenerateMipmap(GL_TEXTURE_2D);
        }else glBindTexture(GL_TEXTURE_2D,af_maps[id][unit]);
    }
    glActiveTexture(GL_TEXTURE0);return 1;
}
static int af_gun_joint(polymodel *pm,robot_info *ri,int side){
    int selected=0;fix best=0;
    for(int g=0;g<ri->n_guns&&g<MAX_GUNS;g++){
        int j=ri->gun_submodels[g];if(j<=0||j>=pm->n_models)continue;
        fix x=ri->gun_points[g].x;
        for(int k=j,n=0;k>0&&k<pm->n_models&&n++<MAX_SUBMODELS;k=pm->submodel_parents[k])x+=pm->submodel_offsets[k].x;
        fix score=side==1?-x:x;if(!selected||score>best){selected=j;best=score;}
    }
    return selected;
}
static void af_d2_lighting(object *o){
    glUniform1f(af_shadow_on,0);glUniform1f(af_charge,0);glUniform1f(af_light_on,0);glUniform1f(af_room_cinema,0);glUniform1f(af_actor_rim,0);af_shot_uniforms();
    if(!o||o->type!=OBJ_ROBOT||o->segnum<0||o->segnum>Highest_segment_index)return;
    extern int astra_ov_enabled(void);if(astra_ov_enabled())return;
    float lamps[4][4]={{0}},colors[4][4]={{0}},directions[4][4]={{0}};
    int previous_room=aw_room;afx_instance=o;astra_fixture_lights(o->segnum);afx_instance=NULL;aw_room=previous_room;
    for(int i=0;i<3;i++){memcpy(lamps[i],afx_lamps[i],sizeof lamps[i]);memcpy(colors[i],afx_colors[i],sizeof colors[i]);colors[i][3]=-1;if(astra_material_pass)memcpy(directions[i],afx_axes[i],sizeof directions[i]);}
    glUniform4fv(af_lpos,4,&lamps[0][0]);glUniform4fv(af_lcolor,4,&colors[0][0]);glUniform4fv(af_ldir,4,&directions[0][0]);glUniform1f(af_light_on,astra_material_pass?2:1);
    /* pyre114: lit like the room around it at the Cinematic lighting strength, with a lamp-coloured edge against lamps behind it. */
    glUniform1f(af_room_cinema,astra_cinema());glUniform1f(af_actor_rim,1);
    extern float astra_d2_telegraph(object*);glUniform1f(af_charge,astra_d2_telegraph(o));
}
int astra_draw_robot(int model,polymodel *pm,vms_angvec *angles,g3s_lrgb light){
    if(af_enabled<0)af_enabled=EM_ASM_INT(return !!Module.astra);
    if(!af_enabled||fleet_failed||astra_robot_id<0||astra_robot_id>=N_robot_types||Robot_info[astra_robot_id].model_num!=model||model<0)return 0;
    int id=model<sizeof(astra_fleet_type)?astra_fleet_type[model]:(Robot_info[astra_robot_id].boss_flag?6:(astra_robot_id*7+3)%12);if(!af_load_mesh(id))return 0;
    if(!fleet_program)af_program_init();if(fleet_failed)return 0;
    vms_vector extent={(pm->maxs.x-pm->mins.x)/2,(pm->maxs.y-pm->mins.y)/2,(pm->maxs.z-pm->mins.z)/2};
    extent.x=extent.x*85/100;extent.y=extent.y*86/100;extent.z=extent.z*91/100;
    vms_vector center={(pm->maxs.x+pm->mins.x)/2,(pm->maxs.y+pm->mins.y)/2,(pm->maxs.z+pm->mins.z)/2};
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST);
    if(!ss_capture){
    glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glUseProgram(fleet_program);
    af_d2_lighting(astra_robot_object);
    glUniform1f(af_wreck_heat,ac_wreck_heat);glUniform1f(af_wreck_part,ac_wreck_part);
    glUniform3f(af_energy,.51f+.62f*fminf(1.4f,f2fl(light.r)),.55f+.62f*fminf(1.4f,f2fl(light.g)),.58f+.62f*fminf(1.4f,f2fl(light.b)));
    glUniform4fv(af_flash,1,astra_flash);glUniform1f(af_clock,astra_visual_clock());
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);glEnableClientState(GL_TEXTURE_COORD_ARRAY);
    }
    astra_chassis *ch=&af_models[id];
    if(!ss_capture){
        if(!ch->buffer){
            glGenBuffers(1,&ch->buffer);glBindBuffer(GL_ARRAY_BUFFER,ch->buffer);
            glBufferData(GL_ARRAY_BUFFER,ch->size,ch->bytes,GL_STATIC_DRAW);
            af_uploads++;EM_ASM(Module.fleetMeshUploads=$0;,af_uploads);
        }else glBindBuffer(GL_ARRAY_BUFFER,ch->buffer);
    }
    /* Shadows use the original triangles (pyre117). */
    int listed=ss_capture&&ch->shadow?ch->shadow_count:ch->count;astra_batch *list=ss_capture&&ch->shadow?ch->shadow:ch->group;
    for(int b=0;b<listed;b++){
        astra_batch *part=&list[b];
        if(!ac_visible_part(part->part))continue;
        int chain[MAX_SUBMODELS],n=0;
        vms_vector origin=center;
        if(angles&&part->joint){
            int j=af_gun_joint(pm,&Robot_info[astra_robot_id],part->joint);
            while(j>0&&j<pm->n_models&&n<MAX_SUBMODELS-1){chain[n++]=j;vm_vec_sub2(&origin,&pm->submodel_offsets[j]);j=pm->submodel_parents[j];}
            for(int k=n-1;k>=0;k--){int i=chain[k];g3_start_instance_angles(&pm->submodel_offsets[i],&angles[i]);}
        }
        if(ss_capture){ss_draw(part->v,44,part->count,&extent,&origin);while(n--)g3_done_instance();continue;}
        g3s_point pt;g3_rotate_point(&pt,&origin);glUniform3f(af_origin,f2fl(pt.p3_x),f2fl(pt.p3_y),-f2fl(pt.p3_z));
        float m[9];for(int k=0;k<3;k++){
            vms_vector delta={0,0,0},rot;if(k==0)delta.x=extent.x;else if(k==1)delta.y=extent.y;else delta.z=extent.z;
            g3_rotate_delta_vec(&rot,&delta);m[k*3]=f2fl(rot.x);m[k*3+1]=f2fl(rot.y);m[k*3+2]=-f2fl(rot.z);
        }
        glUniformMatrix3fv(af_basis,1,GL_FALSE,m);
        if(af_bind(part->mat)){
            size_t offset=(unsigned char*)part->v-ch->bytes;
            glVertexPointer(3,GL_FLOAT,44,(void*)offset);glColorPointer(4,GL_FLOAT,44,(void*)(offset+12));glTexCoordPointer(4,GL_FLOAT,44,(void*)(offset+28));
            glDrawArrays(GL_TRIANGLES,0,part->count);
        }
        while(n--)g3_done_instance();
    }
    if(ss_capture)return 1;
    glDisableClientState(GL_TEXTURE_COORD_ARRAY);glDisableClientState(GL_COLOR_ARRAY);glDisableClientState(GL_VERTEX_ARRAY);
    glUniform1f(af_charge,0);glUniform1f(af_light_on,0);glUniform1f(af_shadow_on,0);glUniform1f(af_room_cinema,0);glUniform1f(af_actor_rim,0);
    glBindBuffer(GL_ARRAY_BUFFER,0);glUseProgram(0);if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);
    af_draws++;
    EM_ASM(Module.fleetDraws=$0;Module.lastChassis=$1;,af_draws,id);
    return 1;
}

