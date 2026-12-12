/* Original Overload robot batches in native object poses. */
static astra_chassis ov_robots[26];
static GLuint ov_robot_maps[128][2];
static GLuint ov_robot_buffers[26][256];
void astra_ov_actor_gpu_reset(void){for(int i=0;i<26;i++){glDeleteBuffers(256,ov_robot_buffers[i]);memset(ov_robot_buffers[i],0,sizeof ov_robot_buffers[i]);}}
static float ov_robot_radius[26];
static int ov_robot_mesh(int id){
    if(id<0||id>=26)return 0;astra_chassis *ch=&ov_robots[id];if(ch->tried)return ch->count;ch->tried=1;
    char name[64];snprintf(name,sizeof name,"ovrobot%d.mesh",id);PHYSFS_File *f=PHYSFS_openRead(name);if(!f)return 0;
    int size=PHYSFS_fileLength(f);if(size<4||size>16*1024*1024){PHYSFS_close(f);return 0;}
    unsigned char *bytes=malloc(size);int ok=bytes&&PHYSFS_readBytes(f,bytes,size)==size;PHYSFS_close(f);if(!ok){free(bytes);return 0;}
    unsigned count=*(unsigned*)bytes,offset=4;if(count>256){free(bytes);return 0;}
    astra_batch *batches=calloc(count,sizeof(*batches));if(!batches){free(bytes);return 0;}
    for(unsigned i=0;i<count;i++){
        if(offset+12>(unsigned)size){ok=0;break;}unsigned *h=(unsigned*)(bytes+offset);offset+=12;
        if(h[0]>=128||h[2]>(size-offset)/44){ok=0;break;}
        batches[i]=(astra_batch){h[0],h[1],h[2],0,(float*)(bytes+offset)};offset+=h[2]*44;
    }
    if(!ok||offset!=(unsigned)size){free(bytes);free(batches);return 0;}ch->bytes=bytes;ch->group=batches;ch->count=count;
    /* pyre117: finer triangles (astra_tessellate.inc), all batches in one new block. */
    {unsigned triangles=0;for(unsigned i=0;i<count;i++)triangles+=batches[i].count/3;int level=astra_tessellation_level(triangles);
     float **made=level>1?calloc(count,sizeof(float*)):NULL;int *made_count=level>1?calloc(count,sizeof(int)):NULL;size_t total=0;
     if(made&&made_count){
        for(unsigned i=0;i<count;i++){made[i]=astra_tessellate(batches[i].v,batches[i].count,(at_format){11,3,1,9,0},level,.0002f,&made_count[i]);total+=(size_t)(made[i]?made_count[i]:batches[i].count)*44;}
        unsigned char *block=malloc(total?total:1);
        if(block){size_t at=0;for(unsigned i=0;i<count;i++){unsigned n=made[i]?made_count[i]:batches[i].count;memcpy(block+at,made[i]?made[i]:batches[i].v,(size_t)n*44);batches[i].v=(float*)(block+at);batches[i].count=n;at+=(size_t)n*44;}
            free(ch->bytes);ch->bytes=block;}
        for(unsigned i=0;i<count;i++)free(made[i]);
     }
     free(made);free(made_count);}
    ov_robot_radius[id]=EM_ASM_DOUBLE(return Module.overloadRadii[$0]||1.5;,id)*4;
    return count;
}
static int ov_robot_bind(int id){
    for(int unit=0;unit<2;unit++){
        glActiveTexture(unit?GL_TEXTURE1:GL_TEXTURE0);
        if(!ov_robot_maps[id][unit]){
            png_data im;char name[40];snprintf(name,sizeof name,"oe%c%d.png",unit?'n':'m',id);if(!read_png(name,&im)){glActiveTexture(GL_TEXTURE0);return 0;}
            glGenTextures(1,&ov_robot_maps[id][unit]);glBindTexture(GL_TEXTURE_2D,ov_robot_maps[id][unit]);GLenum fmt=im.channels==4?GL_RGBA:GL_RGB;
            glTexImage2D(GL_TEXTURE_2D,0,fmt,im.width,im.height,0,fmt,GL_UNSIGNED_BYTE,im.data);free(im.data);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);glGenerateMipmap(GL_TEXTURE_2D);
        }else glBindTexture(GL_TEXTURE_2D,ov_robot_maps[id][unit]);
    }
    glActiveTexture(GL_TEXTURE0);return 1;
}
/* pyre114: the authored Overload lamps nearest a point (up to four, from the chunk of its room, the
 * same lamps that light that room), in view space. inst is the object whose g3 instance is active
 * when the lights are used (see afx_point), or NULL. */
static int ov_nearest_lights(const vms_vector *where,int room,object *inst,float pos[4][4],float col[4][4],float dir[4][4]){
    memset(pos,0,sizeof(float)*16);memset(col,0,sizeof(float)*16);memset(dir,0,sizeof(float)*16);
    if(!ov_loaded||room<0||room>Highest_segment_index)return 0;int chunk=ov_chunk_for_room[room];if(chunk<0)return 0;
    float p[3]={f2fl(where->x),f2fl(where->y),f2fl(where->z)},best[4];int pick[4],n=0;
    for(int i=0;i<ov_light_count;i++){
        ov_light *l=&ov_lights[i];if(l->chunk!=chunk)continue;
        float d=0;for(int a=0;a<3;a++)d+=(p[a]-l->position[a])*(p[a]-l->position[a]);if(d>(l->radius+3)*(l->radius+3))continue;
        if(n==4&&d>=best[3])continue;int k=n<4?n++:3;while(k>0&&best[k-1]>d){best[k]=best[k-1];pick[k]=pick[k-1];k--;}best[k]=d;pick[k]=i;
    }
    object *saved=afx_instance;afx_instance=inst;
    for(int k=0;k<n;k++){
        ov_light *l=&ov_lights[pick[k]];g3s_point v;vms_vector r;
        vms_vector w={fl2f(l->position[0]),fl2f(l->position[1]),fl2f(l->position[2])},a={fl2f(l->direction[0]),fl2f(l->direction[1]),fl2f(l->direction[2])};
        afx_point(&v,&w);pos[k][0]=f2fl(v.p3_x);pos[k][1]=f2fl(v.p3_y);pos[k][2]=-f2fl(v.p3_z);pos[k][3]=l->radius;
        afx_axis(&r,&a);float m=fmaxf(.0001f,f2fl(vm_vec_mag(&r)));dir[k][0]=f2fl(r.x)/m;dir[k][1]=f2fl(r.y)/m;dir[k][2]=-f2fl(r.z)/m;
        for(int c=0;c<3;c++)col[k][c]=l->color[c];col[k][3]=l->cone;
    }
    afx_instance=saved;return n;
}
/* pyre114: Overload robots had no lamp light at all. With Cinematic lighting they are lit by the
 * lamps of the room they are in, like the room itself, with a lamp-coloured edge against lamps
 * behind them, and by nearby shots. */
static void ov_actor_lights(object *obj){
    float pos[4][4],col[4][4],dir[4][4],cinema=astra_cinema();
    int n=cinema>0?ov_nearest_lights(&obj->pos,obj->segnum,NULL,pos,col,dir):0;
    if(!n){memset(pos,0,sizeof pos);memset(col,0,sizeof col);memset(dir,0,sizeof dir);}
    glUseProgram(fleet_program);glUniform4fv(af_lpos,4,&pos[0][0]);glUniform4fv(af_lcolor,4,&col[0][0]);glUniform4fv(af_ldir,4,&dir[0][0]);
    glUniform1f(af_light_on,n?1:0);glUniform1f(af_room_cinema,n?cinema:0);glUniform1f(af_actor_rim,n?1:0);glUniform1f(af_shadow_on,0);af_shot_uniforms();
}
int astra_overload_robot(object *obj){
    extern int astra_ov_hide_proxy(object*);if(astra_ov_hide_proxy(obj))return 1;
    if(obj->type!=OBJ_ROBOT||!EM_ASM_INT(return !!Module.overload)||!ov_robot_mesh(obj->id))return 0;
    if(!fleet_program)af_program_init();if(fleet_failed)return 0;
    astra_chassis *ch=&ov_robots[obj->id];float radius=ov_robot_radius[obj->id];
    ov_actor_lights(obj);
    g3_start_instance_matrix(&obj->pos,&obj->orient);
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST);glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glUseProgram(fleet_program);
    extern float astra_ov_telegraph(object*);glUniform1f(af_charge,astra_ov_telegraph(obj));
    glUniform3f(af_energy,.8,.8,.8);glUniform4fv(af_flash,1,astra_flash);glUniform1f(af_clock,astra_visual_clock());
    vms_vector origin={0,0,0};g3s_point pt;g3_rotate_point(&pt,&origin);glUniform3f(af_origin,f2fl(pt.p3_x),f2fl(pt.p3_y),-f2fl(pt.p3_z));
    float basis[9];for(int k=0;k<3;k++){vms_vector axis={0,0,0},rot;if(k==0)axis.x=fl2f(radius);else if(k==1)axis.y=fl2f(radius);else axis.z=fl2f(radius);g3_rotate_delta_vec(&rot,&axis);basis[k*3]=f2fl(rot.x);basis[k*3+1]=f2fl(rot.y);basis[k*3+2]=-f2fl(rot.z);}
    glUniformMatrix3fv(af_basis,1,GL_FALSE,basis);glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);glEnableClientState(GL_TEXTURE_COORD_ARRAY);
    for(int i=0;i<ch->count;i++){astra_batch *b=&ch->group[i];if(!ov_robot_bind(b->mat))continue;
        GLuint *buffer=&ov_robot_buffers[obj->id][i];if(!*buffer){glGenBuffers(1,buffer);glBindBuffer(GL_ARRAY_BUFFER,*buffer);glBufferData(GL_ARRAY_BUFFER,b->count*44,b->v,GL_STATIC_DRAW);}else glBindBuffer(GL_ARRAY_BUFFER,*buffer);
        glVertexPointer(3,GL_FLOAT,44,(void*)0);glColorPointer(4,GL_FLOAT,44,(void*)12);glTexCoordPointer(4,GL_FLOAT,44,(void*)28);glDrawArrays(GL_TRIANGLES,0,b->count);
    }
    glBindBuffer(GL_ARRAY_BUFFER,0);glDisableClientState(GL_TEXTURE_COORD_ARRAY);glDisableClientState(GL_COLOR_ARRAY);glDisableClientState(GL_VERTEX_ARRAY);glUniform1f(af_charge,0);glUniform1f(af_light_on,0);glUniform1f(af_room_cinema,0);glUniform1f(af_actor_rim,0);glUseProgram(0);if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);g3_done_instance();
    EM_ASM(Module.overloadRobots=(Module.overloadRobots||0)+1;Module.overloadRobotTypes=Module.overloadRobotTypes||{};Module.overloadRobotTypes[$0]=true;,obj->id);return 1;
}
