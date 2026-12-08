/* The pilot hull uses the flight terminal's mesh at the original model transform. */
static GLuint warm_astra_draw_pyro_program,warm_astra_draw_pyro_skin;static int warm_astra_draw_pyro_count,warm_astra_draw_pyro_failed;static float *warm_astra_draw_pyro_src,*warm_astra_draw_pyro_verts;
/* pyre114: with Cinematic lighting the ship is lit by the lamps around it and by nearby shots, like
 * the rooms and robots, with a lamp-coloured edge against lamps behind it (it is seen from behind in
 * the chase view). The ship's fragment shader comes from the page (pyro.js); these lines are added to
 * it when it is compiled, and it is used unchanged if its text is not the expected one. */
object *astra_pyro_object;
static GLint ap_lamp=-2,ap_lamp_color,ap_shot,ap_shot_color,ap_cinema;
static int ov_nearest_lights(const vms_vector*,int,object*,float[4][4],float[4][4],float[4][4]);
static char *ap_inject(char *text){
    const char *decl="uniform float exposure;",*tail="gl_FragColor=vec4(color*exposure,1.);";
    char *d=strstr(text,decl),*t=strstr(text,tail);if(!d||!t||t<d)return text;
    static const char add_decl[]="uniform vec4 shipLamp[4],shipLampColor[4],shipShot[4],shipShotColor[4];uniform float shipCinema;";
    static const char add_tail[]=
        "color*=exposure;"
        "if(shipCinema>0.&&m<6.){vec3 local=vec3(0.);"
        "for(int i=0;i<4;i++){if(shipLampColor[i].w<=0.)continue;vec3 d=shipLamp[i].xyz-position;float dist=length(d);vec3 L=d/max(.01,dist);float fall=pow(max(0.,1.-dist/max(1.,shipLamp[i].w)),2.);"
        "float diff=max(0.,dot(n,L));float sp=pow(max(0.,dot(n,normalize(L+v))),40.);float back=fres*smoothstep(-.15,.65,-dot(L,v));"
        "local+=shipLampColor[i].rgb*fall*(c*(.10+1.2*diff)+sp*.30+back*.7);}"
        "for(int i=0;i<4;i++){if(shipShotColor[i].w<=0.)continue;vec3 d=shipShot[i].xyz-position;float dist=length(d);vec3 L=d/max(.01,dist);float fall=pow(max(0.,1.-dist/max(1.,shipShot[i].w)),2.);"
        "local+=shipShotColor[i].rgb*fall*(c*(.10+1.3*max(0.,dot(n,L)))+pow(max(0.,dot(n,normalize(L+v))),40.)*.35);}"
        "color=color*(1.-.30*shipCinema)+local*shipCinema*.6;}"
        "gl_FragColor=vec4(color,1.);";
    size_t a=d-text+strlen(decl),b=t-text,length=strlen(text)+sizeof add_decl+sizeof add_tail+8;
    char *out=malloc(length);if(!out)return text;size_t o=a;
    memcpy(out,text,a);memcpy(out+o,add_decl,sizeof add_decl-1);o+=sizeof add_decl-1;
    memcpy(out+o,text+a,b-a);o+=b-a;memcpy(out+o,add_tail,sizeof add_tail-1);o+=sizeof add_tail-1;
    strcpy(out+o,t+strlen(tail));free(text);EM_ASM(Module.shipLightingShader=true;);return out;
}
static void ap_lights(GLuint program){
    if(ap_lamp==-2){ap_lamp=glGetUniformLocation(program,"shipLamp[0]");ap_lamp_color=glGetUniformLocation(program,"shipLampColor[0]");ap_shot=glGetUniformLocation(program,"shipShot[0]");ap_shot_color=glGetUniformLocation(program,"shipShotColor[0]");ap_cinema=glGetUniformLocation(program,"shipCinema");}
    if(ap_cinema<0)return;
    object *ship=astra_pyro_object;float cinema=astra_cinema(),lamps[4][4]={{0}},colors[4][4]={{0}},none[4][4]={{0}};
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
        const char *vs="varying mediump vec2 uv;varying highp vec3 normal,position;varying mediump float material;"
            "void main(){gl_Position=ftransform();position=gl_Vertex.xyz;normal=gl_Color.xyz*2.-1.;material=gl_Color.a*8.;uv=gl_MultiTexCoord0.xy;}";
        GLuint v=astra_compile(GL_VERTEX_SHADER,vs),f=astra_compile(GL_FRAGMENT_SHADER,text);
        free(text);if(!v||!f){warm_astra_draw_pyro_failed=1;return 0;}
        warm_astra_draw_pyro_program=glCreateProgram();glAttachShader(warm_astra_draw_pyro_program,v);glAttachShader(warm_astra_draw_pyro_program,f);glLinkProgram(warm_astra_draw_pyro_program);
        glDeleteShader(v);glDeleteShader(f);GLint ok;glGetProgramiv(warm_astra_draw_pyro_program,GL_LINK_STATUS,&ok);
        if(!ok){warm_astra_draw_pyro_failed=1;return 0;}
        png_data coat;
        if(read_png("pyro-skin.png",&coat)){glGenTextures(1,&warm_astra_draw_pyro_skin);glBindTexture(GL_TEXTURE_2D,warm_astra_draw_pyro_skin);
          glTexImage2D(GL_TEXTURE_2D,0,GL_RGB,coat.width,coat.height,0,GL_RGB,GL_UNSIGNED_BYTE,coat.data);glGenerateMipmap(GL_TEXTURE_2D);free(coat.data);}

    return 1;
}
int astra_draw_pyro(g3s_lrgb light)
{

    if(warm_astra_draw_pyro_failed)return 0;
    if(!warm_astra_draw_pyro_program&&!warm_astra_draw_pyro()){return 0;}
    if(ss_capture){vms_vector scale={F1_0,F1_0,F1_0},zero={0};ss_draw(warm_astra_draw_pyro_src,36,warm_astra_draw_pyro_count,&scale,&zero);return 1;}
    for(int i=0;i<warm_astra_draw_pyro_count;i++){
        float *a=warm_astra_draw_pyro_src+i*9,*b=warm_astra_draw_pyro_verts+i*9;
        vms_vector local={(fix)(a[0]*65536),(fix)(a[1]*65536),(fix)(a[2]*65536)};
        g3s_point p;g3_rotate_point(&p,&local);
        b[0]=f2fl(p.p3_x);b[1]=f2fl(p.p3_y);b[2]=-f2fl(p.p3_z);
        vms_vector normal={(fix)(a[3]*65536),(fix)(a[4]*65536),(fix)(a[5]*65536)}, rotated;
        g3_rotate_delta_vec(&rotated,&normal);
        float n[3]={f2fl(rotated.x),f2fl(rotated.y),-f2fl(rotated.z)};astra_unit(n);
        for(int j=0;j<3;j++) b[3+j]=.5f+.5f*n[j];
        b[6]=a[8]/8.f;b[7]=a[6];b[8]=a[7];
    }
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST);
    glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glUseProgram(warm_astra_draw_pyro_program);glBindTexture(GL_TEXTURE_2D,warm_astra_draw_pyro_skin);glUniform1i(glGetUniformLocation(warm_astra_draw_pyro_program,"skin"),0);
    glUniform3f(glGetUniformLocation(warm_astra_draw_pyro_program,"keyLight"),-.63f,.80f,.73f);
    glUniform3f(glGetUniformLocation(warm_astra_draw_pyro_program,"fillLight"),.8f,.4f,-.5f);
    glUniform1f(glGetUniformLocation(warm_astra_draw_pyro_program,"exposure"),fminf(1.35f,.22f+f2fl((light.r+light.g+light.b)/3)));ap_lights(warm_astra_draw_pyro_program);
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);glEnableClientState(GL_TEXTURE_COORD_ARRAY);
    glVertexPointer(3,GL_FLOAT,36,warm_astra_draw_pyro_verts);glColorPointer(4,GL_FLOAT,36,warm_astra_draw_pyro_verts+3);glTexCoordPointer(2,GL_FLOAT,36,warm_astra_draw_pyro_verts+7);
    glDrawArrays(GL_TRIANGLES,0,warm_astra_draw_pyro_count);
    glDisableClientState(GL_VERTEX_ARRAY);glDisableClientState(GL_COLOR_ARRAY);glDisableClientState(GL_TEXTURE_COORD_ARRAY);
    glUseProgram(0);if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);
    EM_ASM(Module.pyroDraws=(Module.pyroDraws||0)+1);return 1;
}

