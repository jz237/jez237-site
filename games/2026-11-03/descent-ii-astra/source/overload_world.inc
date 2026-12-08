/* Overload campaign renderer. Authored meshes share the native camera/depth buffer. */
typedef struct {int chunk,owner,material,count;float *vertices;unsigned short *indices;int hidden,entity,wall,frames;float *poses;int transparent,next,vertex_count;GLuint buffers[2];int loop,lights[4];float duration,speed,phase,center[3],radius;} ov_batch;
typedef struct {float position[3],radius,color[3],cone,direction[3];int chunk,owner;} ov_light;
static ov_light ov_lights[2048];static int ov_light_count;
static ov_batch *ov_batches;
static unsigned char *ov_mesh_bytes;
static int ov_batch_count,ov_allocated_count,ov_chunk_for_room[MAX_SEGMENTS],ov_loaded;
static unsigned ov_chunk_frame[512];
static GLuint ov_material[512][2];
static unsigned ov_frame;
static int ov_chunk_first[512];
EMSCRIPTEN_KEEPALIVE void astra_ov_owner(int owner,int hidden){EM_ASM(if(!Module.overloadHidden)Module.overloadHidden=new Set();if($1)Module.overloadHidden.add($0);else Module.overloadHidden.delete($0);,owner,hidden);for(int i=0;i<ov_batch_count;i++)if(ov_batches[i].owner==owner||ov_batches[i].entity==owner)ov_batches[i].hidden=hidden;}
void astra_ov_world_reset(void){
    extern void astra_ov_actor_gpu_reset(void);astra_ov_actor_gpu_reset();
    for(int i=0;i<ov_allocated_count;i++){free(ov_batches[i].poses);glDeleteBuffers(2,ov_batches[i].buffers);}
    free(ov_batches);free(ov_mesh_bytes);ov_batches=NULL;ov_mesh_bytes=NULL;ov_allocated_count=ov_batch_count=ov_loaded=0;
    memset(ov_chunk_frame,0,sizeof ov_chunk_frame);
    for(int i=0;i<512;i++)for(int k=0;k<2;k++)if(ov_material[i][k]){glDeleteTextures(1,&ov_material[i][k]);ov_material[i][k]=0;}
}
void astra_overload_view(void){ov_frame++;if(!ov_frame){memset(ov_chunk_frame,0,sizeof ov_chunk_frame);ov_frame=1;}}
static int ov_bind(int id){
    if(id<0||id>=512)return 0;
    for(int unit=0;unit<2;unit++){
        glActiveTexture(unit?GL_TEXTURE1:GL_TEXTURE0);
        if(!ov_material[id][unit]){
            char name[64];png_data image;snprintf(name,sizeof name,"o%c%d.png",unit?'n':'m',id);
            if(!read_png(name,&image)){glActiveTexture(GL_TEXTURE0);return 0;}
            glGenTextures(1,&ov_material[id][unit]);glBindTexture(GL_TEXTURE_2D,ov_material[id][unit]);
            GLenum fmt=image.channels==4?GL_RGBA:GL_RGB;
            glTexImage2D(GL_TEXTURE_2D,0,fmt,image.width,image.height,0,fmt,GL_UNSIGNED_BYTE,image.data);free(image.data);
            glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
            glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);glGenerateMipmap(GL_TEXTURE_2D);
        }else glBindTexture(GL_TEXTURE_2D,ov_material[id][unit]);
    }
    glActiveTexture(GL_TEXTURE0);return 1;
}
static int ov_load(void){
    if(ov_loaded)return ov_batch_count;
    extern int astra_ov_enabled(void);if(!astra_ov_enabled())return 0;ov_loaded=1;
    PHYSFS_File *file=PHYSFS_openRead("overload.mesh");if(!file)return 0;
    int size=PHYSFS_fileLength(file);if(size<4||size>512*1024*1024){PHYSFS_close(file);return 0;}
    ov_mesh_bytes=malloc(size);int ok=ov_mesh_bytes&&PHYSFS_readBytes(file,ov_mesh_bytes,size)==size;PHYSFS_close(file);if(!ok)return 0;
    if(memcmp(ov_mesh_bytes,"OVM2",4))return 0;
    unsigned count=*(unsigned*)(ov_mesh_bytes+4),offset=8;if(count>16000)return 0;
    ov_batches=calloc(count,sizeof(*ov_batches));if(!ov_batches)return 0;
    ov_light_count=EM_ASM_INT(return Math.min(2048,Module.overloadLights?.length||0));
    for(int i=0;i<ov_light_count;i++){ov_light *l=&ov_lights[i];EM_ASM(HEAPF32.set([...Module.overloadLights[$0].position,Module.overloadLights[$0].radius,...Module.overloadLights[$0].color,Module.overloadLights[$0].cone,...Module.overloadLights[$0].direction],$1>>2);,i,l);l->chunk=EM_ASM_INT(return Module.overloadLights[$0].chunk;,i);l->owner=EM_ASM_INT(return Module.overloadLights[$0].owner;,i);}
    int tail[512];for(int i=0;i<512;i++)ov_chunk_first[i]=tail[i]=-1;
    for(unsigned b=0;b<count;b++){
        if(offset+20>(unsigned)size)return 0;int *h=(int*)(ov_mesh_bytes+offset);offset+=20;
        if(h[0]<0||h[0]>=512||h[2]<0||h[2]>=512||h[3]<0||h[4]<0||(unsigned)h[3]>(size-offset)/44)return 0;
        ov_batches[b]=(ov_batch){h[0],h[1],h[2],h[4],(float*)(ov_mesh_bytes+offset),NULL,0,h[1],-1,0,NULL,0};offset+=h[3]*44;
        if((unsigned)h[4]>(size-offset)/4||h[3]>65535)return 0;
        unsigned *source=(unsigned*)(ov_mesh_bytes+offset);unsigned short *shorts=(unsigned short*)source;
        for(int i=0;i<h[4];i++){if(source[i]>=(unsigned)h[3])return 0;shorts[i]=(unsigned short)source[i];}
        ov_batches[b].indices=shorts;offset+=h[4]*4;
        ov_batch *p=&ov_batches[b];p->next=-1;p->vertex_count=h[3];
        float lo[3]={1e20,1e20,1e20},hi[3]={-1e20,-1e20,-1e20};
        for(int v=0;v<p->vertex_count;v++)for(int k=0;k<3;k++){lo[k]=fminf(lo[k],p->vertices[v*11+k]);hi[k]=fmaxf(hi[k],p->vertices[v*11+k]);}
        p->radius=0;for(int k=0;k<3;k++){p->center[k]=(lo[k]+hi[k])*.5f;p->radius+=(hi[k]-lo[k])*(hi[k]-lo[k])*.25f;}p->radius=sqrtf(p->radius);
        for(int k=0;k<4;k++){float best=-1;p->lights[k]=-1;for(int l=0;l<ov_light_count;l++){ov_light *light=&ov_lights[l];if(light->chunk!=p->chunk)continue;int duplicate=0;for(int j=0;j<k;j++)if(p->lights[j]==l)duplicate=1;if(duplicate)continue;float d=0;for(int a=0;a<3;a++)d+=(p->center[a]-light->position[a])*(p->center[a]-light->position[a]);d=sqrtf(d);if(d>light->radius+p->radius)continue;float score=(light->color[0]+light->color[1]+light->color[2])/(1+d*d/(light->radius*light->radius));if(score>best){best=score;p->lights[k]=l;}}}
        if(tail[p->chunk]<0)ov_chunk_first[p->chunk]=b;else ov_batches[tail[p->chunk]].next=b;tail[p->chunk]=b;
        /* Count initialized entries as we go so a rejected file also frees poses. */
        ov_allocated_count=b+1;
        int frames=EM_ASM_INT(return Module.overloadMotions?.[$0]?.frames||0;,p->owner);
        if(frames>0&&frames<=120){
            p->poses=malloc(frames*12*sizeof(float));if(!p->poses)return 0;p->frames=frames;
            EM_ASM(HEAPF32.set(Module.overloadMotions[$0].matrices,$1>>2);,p->owner,p->poses);
            p->entity=EM_ASM_INT(return Module.overloadMotions[$0].owner;,p->owner);
            p->loop=EM_ASM_INT(return !!Module.overloadMotions[$0].loop;,p->owner);
            p->duration=EM_ASM_DOUBLE(return Module.overloadMotions[$0].duration||1;,p->owner);p->speed=EM_ASM_DOUBLE(return Module.overloadMotions[$0].speed??1;,p->owner);p->phase=EM_ASM_DOUBLE(return Module.overloadMotions[$0].phase||0;,p->owner);
            p->wall=EM_ASM_INT(return Module.overloadMotions[$0].wall??-1;,p->owner);
        }
        p->transparent=EM_ASM_INT(return Module.overloadTransparent?.includes($0)||false;,p->owner);
        p->hidden=EM_ASM_INT(return Module.overloadHidden?.has($0)||Module.overloadHidden?.has($1)||false;,p->owner,p->entity);
    }
    if(offset!=(unsigned)size)return 0;
    ov_batch_count=count;
    EM_ASM(for(let i=0;i<Module.overloadChunks.length;i++)HEAP32[($0>>2)+i]=Module.overloadChunks[i];Module.overloadGroups=$1;,ov_chunk_for_room,count);
    return count;
}
#include "overload_lighting.inc"
int astra_overload_side(int room){
    if(!ov_load())return 0;
    int chunk=ov_chunk_for_room[room];unsigned frame=ov_frame;
    if(chunk<0||chunk>=512)return 1;
    if(ov_chunk_frame[chunk]==frame)return 1;ov_chunk_frame[chunk]=frame;
    if(!fleet_program)af_program_init();if(fleet_failed)return 0;
    ov_shadow_frame(chunk);
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST),blend=glIsEnabled(GL_BLEND),depthmask=astra_depth_write;
    GLenum blend_source=astra_blend_source,blend_dest=astra_blend_dest;float blend_color[4];memcpy(blend_color,astra_blend_value,sizeof blend_color);
    glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glUseProgram(fleet_program);
    ov_shadow_bind();af_shot_uniforms();glUniform1f(af_actor_rim,0);
    glUniform3f(af_energy,.58,.58,.58);glUniform4fv(af_flash,1,astra_flash);glUniform1f(af_clock,astra_visual_clock());
    vms_vector origin={0,0,0};g3s_point pt;g3_rotate_point(&pt,&origin);glUniform3f(af_origin,f2fl(pt.p3_x),f2fl(pt.p3_y),-f2fl(pt.p3_z));
    float basis[9];for(int k=0;k<3;k++){vms_vector axis={0,0,0},rot;if(k==0)axis.x=F1_0;else if(k==1)axis.y=F1_0;else axis.z=F1_0;g3_rotate_delta_vec(&rot,&axis);basis[k*3]=f2fl(rot.x);basis[k*3+1]=f2fl(rot.y);basis[k*3+2]=-f2fl(rot.z);}
    glUniformMatrix3fv(af_basis,1,GL_FALSE,basis);
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);glEnableClientState(GL_TEXTURE_COORD_ARRAY);
    int draws=0;
    for(int b=ov_chunk_first[chunk];b>=0;b=ov_batches[b].next){
        ov_batch *p=&ov_batches[b];if(p->hidden||!ov_bind(p->material))continue;
        /* The authored geometry never changes. Door motion is a shader transform.
         * Keep identical vertex/index bytes on the GPU until this mine unloads. */
        if(!p->buffers[0]){
            glGenBuffers(2,p->buffers);
            glBindBuffer(GL_ARRAY_BUFFER,p->buffers[0]);glBufferData(GL_ARRAY_BUFFER,p->vertex_count*44,p->vertices,GL_STATIC_DRAW);
            glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,p->buffers[1]);glBufferData(GL_ELEMENT_ARRAY_BUFFER,p->count*2,p->indices,GL_STATIC_DRAW);
        }else{glBindBuffer(GL_ARRAY_BUFFER,p->buffers[0]);glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,p->buffers[1]);}
        if(p->transparent){glEnable(GL_BLEND);glBlendColor(0,0,0,.20);glBlendFunc(GL_CONSTANT_ALPHA,GL_ONE_MINUS_CONSTANT_ALPHA);glDepthMask(GL_FALSE);}else{glDisable(GL_BLEND);glDepthMask(GL_TRUE);}
        float transform[12];ov_transform(p,transform);ov_apply_lights(p,basis);
        vms_vector offset={fl2f(transform[3]),fl2f(transform[7]),fl2f(transform[11])};g3_rotate_point(&pt,&offset);glUniform3f(af_origin,f2fl(pt.p3_x),f2fl(pt.p3_y),-f2fl(pt.p3_z));
        float posebasis[9];for(int column=0;column<3;column++)for(int row=0;row<3;row++)posebasis[column*3+row]=basis[row]*transform[column]+basis[3+row]*transform[4+column]+basis[6+row]*transform[8+column];glUniformMatrix3fv(af_basis,1,GL_FALSE,posebasis);
        glVertexPointer(3,GL_FLOAT,44,(void*)0);glColorPointer(4,GL_FLOAT,44,(void*)12);glTexCoordPointer(4,GL_FLOAT,44,(void*)28);glDrawElements(GL_TRIANGLES,p->count,GL_UNSIGNED_SHORT,(void*)0);draws++;
    }
    glBindBuffer(GL_ARRAY_BUFFER,0);glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,0);
    glDisableClientState(GL_TEXTURE_COORD_ARRAY);glDisableClientState(GL_COLOR_ARRAY);glDisableClientState(GL_VERTEX_ARRAY);glUniform1f(af_light_on,0);glUniform1f(af_room_cinema,0);glUniform1f(af_shadow_on,0);glUseProgram(0);
    if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);
    glDepthMask(depthmask);glBlendColor(blend_color[0],blend_color[1],blend_color[2],blend_color[3]);glBlendFunc(blend_source,blend_dest);if(blend)glEnable(GL_BLEND);else glDisable(GL_BLEND);
    EM_ASM(Module.overloadDraws=(Module.overloadDraws||0)+$0;,draws);return 1;
}
