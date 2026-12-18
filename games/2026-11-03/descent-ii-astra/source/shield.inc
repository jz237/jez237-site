/* A translucent, geodesic shell in the Pyro's local frame. Each vertex of
 * the subdivided icosahedron is the centre of a cell. Join the face centres
 * through the edge midpoints for a continuous lattice with no UV seam. */
typedef struct {float x,y,z,edge;} ap_vertex;
static GLuint ap_shield_program,ap_shield_buffer;
static int ap_shield_count;
static ap_vertex ap_unit(float x,float y,float z,float edge){
    float inv=1.f/sqrtf(x*x+y*y+z*z);
    return (ap_vertex){x*inv,y*inv,z*inv,edge};
}
static ap_vertex ap_mid(ap_vertex a,ap_vertex b){
    return ap_unit(a.x+b.x,a.y+b.y,a.z+b.z,0);
}
static void ap_facet(ap_vertex *mesh,ap_vertex a,ap_vertex b,ap_vertex c,int subdivisions){
    ap_vertex u=ap_mid(a,b),v=ap_mid(b,c),w=ap_mid(c,a);
    if(subdivisions){
        ap_facet(mesh,a,u,w,subdivisions-1);ap_facet(mesh,b,v,u,subdivisions-1);
        ap_facet(mesh,c,w,v,subdivisions-1);ap_facet(mesh,u,v,w,subdivisions-1);
        return;
    }
    ap_vertex mid=ap_unit(a.x+b.x+c.x,a.y+b.y+c.y,a.z+b.z+c.z,1);
    u.edge=v.edge=w.edge=1;
    ap_vertex faces[]={a,u,mid,a,mid,w,b,v,mid,b,mid,u,c,w,mid,c,mid,v};
    memcpy(mesh+ap_shield_count,faces,sizeof faces);ap_shield_count+=18;
}
static void ap_warm_shield(void){
    static const char *vs=
        "uniform mat3 axis;uniform vec3 origin,radii;"
        "varying highp vec3 surface;varying mediump float cell;"
        "void main(){surface=gl_Vertex.xyz;cell=gl_Vertex.w;"
        "vec3 p=surface*radii+vec3(0.,-.37,0.);"
        "gl_Position=gl_ProjectionMatrix*vec4(axis*p+origin,1.);}";
    static const char *fs=
        "precision highp float;varying highp vec3 surface;varying mediump float cell;"
        "uniform vec3 eye,radii;uniform vec4 wave;uniform float power;"
        "void main(){vec3 n=normalize(surface);"
        "float facing=dot(normalize(n/radii),normalize(eye-n*radii));"
        "if(facing<0.)discard;"
        "float rim=pow(1.-clamp(facing,0.,1.),3.);"
        "float t=wave.w,d=length(n-wave.xyz);"
        "float crest=abs(d-(.08+2.14*sin(t*1.52)));"
        "float band=1.-smoothstep(.015,.15,crest);"
        "float tail=1.-smoothstep(.04,.40,crest);"
        "float hot=(1.-smoothstep(0.,.63,d))*(1.-smoothstep(.03,.48,t));"
        "float lattice=smoothstep(.925,.995,cell);"
        "float fade=power*(1.-smoothstep(.24,1.,t));"
        "float line=lattice*(.18+.36*tail+.18*rim+.16*hot);"
        "float light=.045+.55*rim+.15*tail+.28*band+.48*hot+line;"
        "vec3 tint=mix(vec3(.025,.32,.98),vec3(.08,.94,1.),clamp(.16+tail*.64+rim,0.,1.));"
        "vec3 glow=tint*light+vec3(.48,.68,.80)*(hot+.48*band+.42*rim+.25*line);"
        "gl_FragColor=vec4(glow*fade,min(.78,light*.78)*fade);}";
    GLuint v=astra_compile(GL_VERTEX_SHADER,vs),f=astra_compile(GL_FRAGMENT_SHADER,fs);
    if(!v||!f){if(v)glDeleteShader(v);if(f)glDeleteShader(f);return;}
    GLuint prog=glCreateProgram();glAttachShader(prog,v);glAttachShader(prog,f);glLinkProgram(prog);
    glDeleteShader(v);glDeleteShader(f);GLint ok;glGetProgramiv(prog,GL_LINK_STATUS,&ok);
    if(!ok){glDeleteProgram(prog);return;}
    enum {depth=3};
    ap_vertex *mesh=malloc(20*(1<<(depth*2))*18*sizeof(ap_vertex));
    if(!mesh){glDeleteProgram(prog);return;}
    const float g=1.618034f;
    ap_vertex ico[12];int count=0;
    for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
        ico[count++]=ap_unit(0,i,j*g,0);ico[count++]=ap_unit(i,j*g,0,0);ico[count++]=ap_unit(j*g,0,i,0);
    }
    /* Adjacent vertices on the unit icosahedron have dot product 1/sqrt(5). */
    for(int i=0;i<12;i++)for(int j=i+1;j<12;j++)for(int k=j+1;k<12;k++){
        ap_vertex a=ico[i],b=ico[j],c=ico[k];
        if(a.x*b.x+a.y*b.y+a.z*b.z>0 && a.x*c.x+a.y*c.y+a.z*c.z>0 && b.x*c.x+b.y*c.y+b.z*c.z>0)
            ap_facet(mesh,a,b,c,depth);
    }
    glGenBuffers(1,&ap_shield_buffer);glBindBuffer(GL_ARRAY_BUFFER,ap_shield_buffer);
    glBufferData(GL_ARRAY_BUFFER,ap_shield_count*sizeof(ap_vertex),mesh,GL_STATIC_DRAW);
    glBindBuffer(GL_ARRAY_BUFFER,0);free(mesh);ap_shield_program=prog;
}
static void ap_draw_shield(object *ship,const float *axis,const float *origin){
    if(!ap_shield_program||!ship||ship!=ConsoleObject||ship->type!=OBJ_PLAYER||
       !Viewer||Viewer==ship||ship->signature!=ap_pulse_signature||astra_ship_hit_level!=Current_level_num||
       !ap_pulse_hits||astra_ship_hits[ap_pulse_slot][3]<=0||Players[Player_num].shields<0)return;
    float age=(double)(GameTime64-astra_ship_hit_time[ap_pulse_slot])/F1_0;
    if(age<0||age>=.96f)return;
    const float rx=5.35f,ry=3.28f,rz=5.35f;
    vms_vector offset;vm_vec_sub(&offset,&Viewer->pos,&ship->pos);
    float x=f2fl(vm_vec_dot(&offset,&ship->orient.rvec)),y=f2fl(vm_vec_dot(&offset,&ship->orient.uvec))+.37f,
          z=f2fl(vm_vec_dot(&offset,&ship->orient.fvec));
    if(x*x/(rx*rx)+y*y/(ry*ry)+z*z/(rz*rz)<1.08f)return;
    float *dir=astra_ship_hit_dir[ap_pulse_slot];
    ap_vertex hit=ap_unit(dir[0]/rx,dir[1]/ry,dir[2]/rz,0);
    float glare=EM_ASM_DOUBLE(return Math.max(0,Math.min(1,Module.comfort?.glare??1)));
    float power=(.68f+.32f*ap_pulse_strength)*(.55f+.45f*glare);
    GLboolean blend=glIsEnabled(GL_BLEND),write=astra_depth_write;
    GLenum src=astra_blend_source,dst=astra_blend_dest;
    glEnable(GL_BLEND);glBlendFunc(GL_ONE,GL_ONE_MINUS_SRC_ALPHA);glDepthMask(GL_FALSE);
    GLuint p=ap_shield_program;glUseProgram(p);
    glUniformMatrix3fv(glGetUniformLocation(p,"axis"),1,GL_FALSE,axis);
    glUniform3fv(glGetUniformLocation(p,"origin"),1,origin);
    glUniform3f(glGetUniformLocation(p,"radii"),rx,ry,rz);
    glUniform3f(glGetUniformLocation(p,"eye"),x,y,z);
    glUniform4f(glGetUniformLocation(p,"wave"),hit.x,hit.y,hit.z,age/.96f);
    glUniform1f(glGetUniformLocation(p,"power"),power);
    glBindBuffer(GL_ARRAY_BUFFER,ap_shield_buffer);glEnableClientState(GL_VERTEX_ARRAY);
    glVertexPointer(4,GL_FLOAT,sizeof(ap_vertex),(void*)0);glDrawArrays(GL_TRIANGLES,0,ap_shield_count);
    glDisableClientState(GL_VERTEX_ARRAY);glBindBuffer(GL_ARRAY_BUFFER,0);
    glDepthMask(write);glBlendFunc(src,dst);if(!blend)glDisable(GL_BLEND);
    EM_ASM({var s=Module.shipShield||(Module.shipShield={frames:0});s.frames++;s.hits=$0;s.age=$1;},
           ap_pulse_hits,age);
}
