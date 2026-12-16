/* The pilot hull uses the flight terminal's mesh at the original model transform. */
static GLuint warm_astra_draw_pyro_program,warm_astra_draw_pyro_skin;static int warm_astra_draw_pyro_count,warm_astra_draw_pyro_failed;static float *warm_astra_draw_pyro_src,*warm_astra_draw_pyro_verts;
/* pyre114: with Cinematic lighting the ship is lit by the lamps around it and by nearby shots, like
 * the rooms and robots, with a lamp-coloured edge against lamps behind it (it is seen from behind in
 * the chase view). The ship's fragment shader comes from the page (pyro.js); these lines are added to
 * it when it is compiled, and it is used unchanged if its text is not the expected one. */
object *astra_pyro_object;
#include "astra_shield.inc"
static float *ap_fine;static int ap_fine_count;static GLuint ap_hull_buffer; /* pyre117: the finer hull and its buffer */
static GLint ap_lamp=-2,ap_lamp_color,ap_shot,ap_shot_color,ap_cinema;
static int ov_nearest_lights(const vms_vector*,int,object*,float[4][4],float[4][4],float[4][4]);
static char *ap_inject(char *text){
    const char *decl="uniform float exposure;",*tail="gl_FragColor=vec4(color*exposure,1.);";
    char *d=strstr(text,decl),*t=strstr(text,tail);if(!d||!t||t<d)return text;
    static const char add_decl[]="uniform vec4 shipLamp[4],shipLampColor[4],shipShot[4],shipShotColor[4],shipHit[6];uniform float shipCinema,shipHitHeat[6];";
    static const char add_tail[]=
        "color*=exposure;"
        "if(shipCinema>0.&&m<6.){vec3 local=vec3(0.);"
        "for(int i=0;i<4;i++){if(shipLampColor[i].w<=0.)continue;vec3 d=shipLamp[i].xyz-position;float dist=length(d);vec3 L=d/max(.01,dist);float fall=pow(max(0.,1.-dist/max(1.,shipLamp[i].w)),2.);"
        "float diff=max(0.,dot(n,L));float sp=pow(max(0.,dot(n,normalize(L+v))),40.);float back=fres*smoothstep(-.15,.65,-dot(L,v));"
        "local+=shipLampColor[i].rgb*fall*(c*(.10+1.2*diff)+sp*.30+back*.7);}"
        "for(int i=0;i<4;i++){if(shipShotColor[i].w<=0.)continue;vec3 d=shipShot[i].xyz-position;float dist=length(d);vec3 L=d/max(.01,dist);float fall=pow(max(0.,1.-dist/max(1.,shipShot[i].w)),2.);"
        "local+=shipShotColor[i].rgb*fall*(shipShotColor[i].w>1.5?1.7:1.)*(c*(.10+1.3*max(0.,dot(n,L)))+pow(max(0.,dot(n,normalize(L+v))),40.)*.35);}"
        "color=color*(1.-.30*shipCinema)+local*shipCinema*.6;}"
        /* pyre116: burn marks where the hull was hit, glowing for a moment when fresh. */
        "if(m<6.){float burn=0.,hot=0.;for(int i=0;i<6;i++){if(shipHit[i].w<=0.)continue;float d=length(position-shipHit[i].xyz);float k=1.-smoothstep(.12,1.3,d);burn=max(burn,k*shipHit[i].w);hot=max(hot,k*k*shipHitHeat[i]);}"
        "if(burn>0.||hot>0.){float nz=.5+.25*sin(position.x*13.+sin(position.y*7.))+.25*sin(position.z*11.+position.y*5.);color*=1.-.80*burn*(.45+.55*nz);color+=vec3(1.,.42,.12)*hot*(.55+.45*nz);}}"
        "gl_FragColor=vec4(color,1.);";
    size_t a=d-text+strlen(decl),b=t-text,length=strlen(text)+sizeof add_decl+sizeof add_tail+8;
    char *out=malloc(length);if(!out)return text;size_t o=a;
    memcpy(out,text,a);memcpy(out+o,add_decl,sizeof add_decl-1);o+=sizeof add_decl-1;
    memcpy(out+o,text+a,b-a);o+=b-a;memcpy(out+o,add_tail,sizeof add_tail-1);o+=sizeof add_tail-1;
    strcpy(out+o,t+strlen(tail));free(text);EM_ASM(Module.shipLightingShader=true;);return out;
}
/* A hit is moved onto the hull: the vertex of the ship's own mesh lying farthest out in the hit's direction (within
 * about 57 degrees of it) from its centre, where the hull faces the shot. */
static void ap_snap_hits(void){
    if(!warm_astra_draw_pyro_src||warm_astra_draw_pyro_count<=0)return;
    for(int i=0;i<6;i++){
        if(astra_ship_hits[i][3]<=0||astra_ship_hit_snapped[i])continue;
        const float *d=astra_ship_hit_dir[i];float best=-2;int pick=-1;
        for(int j=0;j<warm_astra_draw_pyro_count;j++){const float *a=warm_astra_draw_pyro_src+j*9;float m=sqrtf(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);if(m<.01f)continue;float along=a[0]*d[0]+a[1]*d[1]+a[2]*d[2];if(along<m*.55f)continue;if(along>best){best=along;pick=j;}}
        if(pick>=0){const float *a=warm_astra_draw_pyro_src+pick*9;astra_ship_hits[i][0]=a[0];astra_ship_hits[i][1]=a[1];astra_ship_hits[i][2]=a[2];}
        astra_ship_hit_snapped[i]=1;
    }
}
static void ap_hit_uniforms(GLuint program,object *ship){
    static GLint hit=-2,heat;if(hit==-2){hit=glGetUniformLocation(program,"shipHit[0]");heat=glGetUniformLocation(program,"shipHitHeat[0]");}
    if(hit<0)return;float pos[6][4]={{0}},warm[6]={0};
    if(ship&&ship==ConsoleObject&&ship->type==OBJ_PLAYER&&astra_ship_hit_level==Current_level_num){
        /* Burns deepen as the shields fall and clear once the ship is fully repaired (or respawned). */
        float shields=f2fl(Players[Player_num].shields),loss=fminf(1,fmaxf(0,1-shields/100));fix64 newest=0;
        for(int i=0;i<6;i++)if(astra_ship_hit_time[i]>newest)newest=astra_ship_hit_time[i];
        if(shields>=99.5f&&GameTime64-newest>F1_0*2)astra_ship_hits_reset();
        ap_snap_hits();object *saved=afx_instance;afx_instance=ship;
        for(int i=0;i<6;i++){
            if(astra_ship_hits[i][3]<=0)continue;
            vms_vector w=ship->pos;vm_vec_scale_add2(&w,&ship->orient.rvec,fl2f(astra_ship_hits[i][0]));vm_vec_scale_add2(&w,&ship->orient.uvec,fl2f(astra_ship_hits[i][1]));vm_vec_scale_add2(&w,&ship->orient.fvec,fl2f(astra_ship_hits[i][2]));
            g3s_point v;afx_point(&v,&w);pos[i][0]=f2fl(v.p3_x);pos[i][1]=f2fl(v.p3_y);pos[i][2]=-f2fl(v.p3_z);
            pos[i][3]=astra_ship_hits[i][3]*(.35f+.65f*loss);
            float age=(double)(GameTime64-astra_ship_hit_time[i])/F1_0;warm[i]=age>=0&&age<.7f?1-age/.7f:0;
        }
        afx_instance=saved;
    }
    glUniform4fv(hit,6,&pos[0][0]);glUniform1fv(heat,6,warm);
}
static void ap_lights(GLuint program){
    if(ap_lamp==-2){ap_lamp=glGetUniformLocation(program,"shipLamp[0]");ap_lamp_color=glGetUniformLocation(program,"shipLampColor[0]");ap_shot=glGetUniformLocation(program,"shipShot[0]");ap_shot_color=glGetUniformLocation(program,"shipShotColor[0]");ap_cinema=glGetUniformLocation(program,"shipCinema");}
    if(ap_cinema<0)return;
    object *ship=astra_pyro_object;float cinema=astra_cinema(),lamps[4][4]={{0}},colors[4][4]={{0}},none[4][4]={{0}};
    ap_hit_uniforms(program,ship);
    if(cinema<=0||!ship||ship->segnum<0||ship->segnum>Highest_segment_index){glUniform1f(ap_cinema,0);return;}
    extern int astra_ov_enabled(void);
    if(astra_ov_enabled()){float dir[4][4];int n=ov_nearest_lights(&ship->pos,ship->segnum,ship,lamps,colors,dir);for(int i=0;i<n;i++)colors[i][3]=1;}
    else{
        int previous_room=aw_room;object *saved=afx_instance;afx_instance=ship;astra_fixture_lights(ship->segnum);afx_instance=saved;aw_room=previous_room;
        for(int i=0;i<4;i++){memcpy(lamps[i],afx_lamps[i],sizeof lamps[i]);memcpy(colors[i],afx_colors[i],sizeof colors[i]);colors[i][3]=colors[i][0]+colors[i][1]+colors[i][2]>0?1:0;}
    }
    glUniform4fv(ap_lamp,4,&lamps[0][0]);glUniform4fv(ap_lamp_color,4,&colors[0][0]);
    float live=astra_shots_live();glUniform4fv(ap_shot,4,live>0?&astra_shot_pos[0][0]:&none[0][0]);glUniform4fv(ap_shot_color,4,live>0?&astra_shot_col[0][0]:&none[0][0]);
    glUniform1f(ap_cinema,cinema);EM_ASM(Module.shipLitFrames=(Module.shipLitFrames||0)+1;);
}
static int warm_astra_draw_pyro(void){
    if(warm_astra_draw_pyro_failed)return 0;if(warm_astra_draw_pyro_program)return 1;

        PHYSFS_File *mesh=PHYSFS_openRead("astra.hull"),*fragment=PHYSFS_openRead("pyro.frag");
        if(!mesh||!fragment){if(mesh)PHYSFS_close(mesh);if(fragment)PHYSFS_close(fragment);warm_astra_draw_pyro_failed=1;return 0;}
        size_t bytes=PHYSFS_fileLength(mesh),length=PHYSFS_fileLength(fragment);
        warm_astra_draw_pyro_count=bytes/(9*sizeof(float));warm_astra_draw_pyro_src=malloc(bytes);warm_astra_draw_pyro_verts=malloc(bytes);char *text=malloc(length+1);
        PHYSFS_readBytes(mesh,warm_astra_draw_pyro_src,bytes);PHYSFS_readBytes(fragment,text,length);text[length]=0;text=ap_inject(text);PHYSFS_close(mesh);PHYSFS_close(fragment);
        /* pyre117: a finer hull for drawing (astra_tessellate.inc); the original stays for shadows and hit marks.
         */
        {int n=0;float *fine=astra_tessellate(warm_astra_draw_pyro_src,warm_astra_draw_pyro_count,(at_format){9,3,0,-1,1},3,.0005f,&n);
         if(fine){ap_fine=fine;ap_fine_count=n;}else{ap_fine=malloc(bytes);if(ap_fine){memcpy(ap_fine,warm_astra_draw_pyro_src,bytes);ap_fine_count=warm_astra_draw_pyro_count;}}
         /* Reordered as the robots' buffers are: position, normal (as a colour, 0 to 1) with the material number over 8,
          * then texture coordinates. */
         if(ap_fine)for(int i=0;i<ap_fine_count;i++){float *a=ap_fine+i*9,u=a[6],v=a[7],m=a[8];for(int c=3;c<6;c++)a[c]=a[c]*.5f+.5f;a[6]=m/8.f;a[7]=u;a[8]=v;}}
        /* pyre117: the hull is placed on the GPU (axis and origin, as for the robots); it used to be transformed
         * vertex by vertex on the CPU every frame. */
        const char *vs="varying mediump vec2 uv;varying highp vec3 normal,position;varying mediump float material;uniform mat3 axis;uniform vec3 origin;"
            "void main(){position=axis*gl_Vertex.xyz+origin;gl_Position=gl_ProjectionMatrix*vec4(position,1.);normal=normalize(axis*(gl_Color.xyz*2.-1.));material=gl_Color.a*8.;uv=gl_MultiTexCoord0.xy;}";
        GLuint v=astra_compile(GL_VERTEX_SHADER,vs),f=astra_compile(GL_FRAGMENT_SHADER,text);
        free(text);if(!v||!f){warm_astra_draw_pyro_failed=1;return 0;}
        warm_astra_draw_pyro_program=glCreateProgram();glAttachShader(warm_astra_draw_pyro_program,v);glAttachShader(warm_astra_draw_pyro_program,f);glLinkProgram(warm_astra_draw_pyro_program);
        glDeleteShader(v);glDeleteShader(f);GLint ok;glGetProgramiv(warm_astra_draw_pyro_program,GL_LINK_STATUS,&ok);
        if(!ok){warm_astra_draw_pyro_failed=1;return 0;}
        png_data coat;
        if(read_png("pyro-skin.png",&coat)){glGenTextures(1,&warm_astra_draw_pyro_skin);glBindTexture(GL_TEXTURE_2D,warm_astra_draw_pyro_skin);
          glTexImage2D(GL_TEXTURE_2D,0,GL_RGB,coat.width,coat.height,0,GL_RGB,GL_UNSIGNED_BYTE,coat.data);glGenerateMipmap(GL_TEXTURE_2D);free(coat.data);}

    ap_warm_shield();
    return 1;
}
int astra_draw_pyro(g3s_lrgb light)
{

    if(warm_astra_draw_pyro_failed)return 0;
    if(!warm_astra_draw_pyro_program&&!warm_astra_draw_pyro()){return 0;}
    if(ss_capture){vms_vector scale={F1_0,F1_0,F1_0},zero={0};ss_draw(warm_astra_draw_pyro_src,36,warm_astra_draw_pyro_count,&scale,&zero);return 1;}
    if(!ap_fine||ap_fine_count<=0)return 0;
    /* Where the hull's own axes and origin land in view space (the ship's instance is active). */
    float axis[9],origin[3];{vms_vector zero={0,0,0};g3s_point p;g3_rotate_point(&p,&zero);origin[0]=f2fl(p.p3_x);origin[1]=f2fl(p.p3_y);origin[2]=-f2fl(p.p3_z);
     for(int k=0;k<3;k++){vms_vector d={0,0,0},r;if(k==0)d.x=F1_0;else if(k==1)d.y=F1_0;else d.z=F1_0;g3_rotate_delta_vec(&r,&d);axis[k*3]=f2fl(r.x);axis[k*3+1]=f2fl(r.y);axis[k*3+2]=-f2fl(r.z);}}
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST);
    glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glUseProgram(warm_astra_draw_pyro_program);glBindTexture(GL_TEXTURE_2D,warm_astra_draw_pyro_skin);glUniform1i(glGetUniformLocation(warm_astra_draw_pyro_program,"skin"),0);
    glUniform3f(glGetUniformLocation(warm_astra_draw_pyro_program,"keyLight"),-.63f,.80f,.73f);
    glUniform3f(glGetUniformLocation(warm_astra_draw_pyro_program,"fillLight"),.8f,.4f,-.5f);
    glUniform1f(glGetUniformLocation(warm_astra_draw_pyro_program,"exposure"),fminf(1.35f,.22f+f2fl((light.r+light.g+light.b)/3)));ap_lights(warm_astra_draw_pyro_program);
    glUniformMatrix3fv(glGetUniformLocation(warm_astra_draw_pyro_program,"axis"),1,GL_FALSE,axis);glUniform3fv(glGetUniformLocation(warm_astra_draw_pyro_program,"origin"),1,origin);
    if(!ap_hull_buffer){glGenBuffers(1,&ap_hull_buffer);glBindBuffer(GL_ARRAY_BUFFER,ap_hull_buffer);glBufferData(GL_ARRAY_BUFFER,(size_t)ap_fine_count*36,ap_fine,GL_STATIC_DRAW);}else glBindBuffer(GL_ARRAY_BUFFER,ap_hull_buffer);
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);glEnableClientState(GL_TEXTURE_COORD_ARRAY);
    glVertexPointer(3,GL_FLOAT,36,(void*)0);glColorPointer(4,GL_FLOAT,36,(void*)12);glTexCoordPointer(2,GL_FLOAT,36,(void*)28);
    glDrawArrays(GL_TRIANGLES,0,ap_fine_count);
    glDisableClientState(GL_VERTEX_ARRAY);glDisableClientState(GL_COLOR_ARRAY);glDisableClientState(GL_TEXTURE_COORD_ARRAY);glBindBuffer(GL_ARRAY_BUFFER,0);
    ap_draw_shield(astra_pyro_object,axis,origin);
    static int reported;if(!reported){reported=1;EM_ASM(Module.hullTriangles=$0;,ap_fine_count/3);}
    glUseProgram(0);if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);
    EM_ASM(Module.pyroDraws=(Module.pyroDraws||0)+1);return 1;
}

