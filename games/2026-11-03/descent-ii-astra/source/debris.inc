/* Cosmetic hull fragments: swept collision against native mine walls, with
 * no gameplay objects, damage, pickup changes or simulation random draws. */
enum { AD_GROUPS=32, AD_PIECES=12 };
typedef struct {vms_vector pos,velocity,hit,normal;int room,hitroom,bounces;float size,spin;fix64 struck;} ad_piece;
typedef struct {unsigned seed;vms_vector origin;fix64 born,seen;float age;int count;ad_piece piece[AD_PIECES];} ad_group;
static ad_group ad_groups[AD_GROUPS];
void astra_debris_clear(void){memset(ad_groups,0,sizeof ad_groups);}
static void ad_chunk(float size,int index,float heat){
    float p[6][3]={{-.9f,0,0},{.8f,0,0},{0,-.28f,0},{0,.37f,0},{.16f,0,-1.4f},{-.13f,0,1.1f}};
    /* Three builds of fragment, from a thin plate to a thick lump, so a
     * breakup is not a dozen copies of one shard. */
    {float thick=1+.9f*(index%3);p[2][1]*=thick;p[3][1]*=thick;if(index%3==2){p[4][2]*=.7f;p[5][2]*=.7f;}}
    const int face[8][3]={{0,2,4},{2,1,4},{1,3,4},{3,0,4},{2,0,5},{1,2,5},{3,1,5},{0,3,5}};
    for(int f=0;f<8;f++){
        float *a=p[face[f][0]],*b=p[face[f][1]],*c=p[face[f][2]];
        float u[3],v[3],n[3];for(int k=0;k<3;k++){u[k]=b[k]-a[k];v[k]=c[k]-a[k];}
        for(int k=0;k<3;k++)n[k]=u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3];astra_unit(n);
        /* The faces turned from the one fixed light were drawn at six
         * percent brightness, so a fragment showed as a flat dark rectangle.
         * Fragments are now scorched steel that keeps some light on every
         * face, with more faces glowing while the metal is hot. */
        if((f+index)%3==0)ax_paint(.36f+.56f*heat,.24f+.18f*heat,.13f,.20f+heat*.85f);
        else ax_paint(.25f+(f%2)*.07f+.15f*heat,.26f+(f%2)*.06f+.04f*heat,.28f+(f%2)*.06f-.04f*heat,.15f+.22f*heat);
        for(int j=0;j<3;j++){float *q=p[face[f][j]];ax_vertex_add(q[0]*size,q[1]*size,q[2]*size,n[0],n[1],n[2]);}
    }
}
static void ad_sparks(ad_piece *p,float elapsed,int seed){
    float age=(double)(GameTime64-p->struck)/F1_0;if(!p->struck||age<0||age>.24f)return;
    vms_matrix basis;vm_vector_2_matrix(&basis,&p->normal,NULL,NULL);g3_start_instance_matrix(&p->hit,&basis);
    float t=age/.24f;ax_count=0;ax_paint(1,.51f,.09f,1);
    for(int i=0;i<6;i++){
        float a=i*1.0472f+seed,x=cosf(a),y=sinf(a),length=(.3f+1.9f*t)*(1+pyro_random(seed,i,4));
        af_beam(x*length*.25f,y*length*.25f,.08f,x*length,y*length,.12f+t*.75f,.022f*(1-t),.7f*(1-t),seed+i);
    }
    af_flush_tinted(elapsed,1,1);ax_count=0;ax_paint(1,.44f,.07f,1);
    af_particle(0,0,.08f,.30f+.4f*t,.48f*(1-t),seed);af_flush_tinted(elapsed,0,1);g3_done_instance();
}
void astra_debris(vms_vector *where,fix radius,float seconds,float lifetime,unsigned seed,int tier,int room,int window_num){
    if(!ax_on()||tier<1||room<0||room>Highest_segment_index||seconds<0||seconds>lifetime)return;
    int shape=(seed>>8)%5;ad_group *group=NULL;
    for(int i=0;i<AD_GROUPS;i++)if(ad_groups[i].count&&ad_groups[i].seed==seed&&
        !memcmp(&ad_groups[i].origin,where,sizeof *where)&&seconds>=ad_groups[i].age-.08f){group=&ad_groups[i];break;}
    if(!group){
        int slot=0;for(int i=1;i<AD_GROUPS;i++)if(ad_groups[i].seen<ad_groups[slot].seen)slot=i;
        group=&ad_groups[slot];memset(group,0,sizeof *group);group->seed=seed;group->origin=*where;group->born=GameTime64-fl2f(seconds);
        group->count=tier==3?3:tier==2?12:shape>=3?10:6;
        vms_vector center,inward;compute_segment_center(&center,&Segments[room]);vm_vec_normalized_dir(&inward,&center,where);
        for(int i=0;i<group->count;i++){
            ad_piece *p=&group->piece[i];float d[3];pyro_dir(seed,i+153,d);
            float speed=tier==3?5+pyro_random(seed,i,42)*5:(tier==2?14:11)+pyro_random(seed,i,42)*17;
            vm_vec_scale_add(&p->pos,where,&inward,fl2f(.8f));p->room=room;
            p->velocity=(vms_vector){fl2f(d[0]*speed),fl2f(d[1]*speed),fl2f(d[2]*speed)};
            p->size=tier==3?.10f+.08f*pyro_random(seed,i,49):fminf(.68f,fmaxf(.16f,f2fl(radius)*(.033f+.035f*pyro_random(seed,i,49))));
            p->spin=(pyro_random(seed,i,55)-.5f)*5;
        }
    }
    group->seen=GameTime64;
    /* Bounded substeps keep fragments on the correct side of thin walls even
     * on phones. A camera seeing an old blast catches up without teleporting. */
    int substeps=0;float lastSound=-1;
    while(group->age+.001f<seconds&&substeps++<150){
        float dt=fminf(.04f,seconds-group->age);group->age+=dt;
        for(int i=0;i<group->count;i++){
            ad_piece *p=&group->piece[i];if(p->room<0||p->bounces>=3)continue;
            vms_vector next;vm_vec_scale_add(&next,&p->pos,&p->velocity,fl2f(dt));
            fvi_query q={&p->pos,&next,p->room,fl2f(p->size*.35f),-1,NULL,0};fvi_info hit;
            int result=find_vector_intersection(&q,&hit);
            if(result==HIT_WALL){
                p->normal=hit.hit_wallnorm;if(vm_vec_normalize(&p->normal)<F1_0/100){p->bounces=3;continue;}
                p->hit=hit.hit_pnt;vm_vec_scale_add(&p->pos,&hit.hit_pnt,&p->normal,fl2f(.06f));
                p->room=hit.hit_seg>=0?hit.hit_seg:p->room;p->hitroom=p->room;p->bounces++;
                fix dot=vm_vec_dot(&p->velocity,&p->normal);vm_vec_scale_add2(&p->velocity,&p->normal,-2*dot);vm_vec_scale(&p->velocity,fl2f(.42f));
                p->struck=group->born+fl2f(group->age);lastSound=i;
                astra_environment_hit(hit.hit_side_seg,hit.hit_side,&p->hit,p->size*1.8f);
                if(p->bounces>=3||vm_vec_mag_quick(&p->velocity)<i2f(2)){p->bounces=3;astra_environment_scrap(p->room,&p->pos,&p->normal,p->size);}
                EM_ASM(Module.debrisWallHits=(Module.debrisWallHits||0)+1;);
            }else if(result==HIT_NONE){p->pos=next;if(hit.hit_seg>=0)p->room=hit.hit_seg;vm_vec_scale(&p->velocity,fl2f(1-.18f*dt));}
            else p->bounces=3;
        }
    }
    if(lastSound>=0&&!window_num){
        static fix64 last;ad_piece *p=&group->piece[(int)lastSound];
        if(GameTime64-last>F1_0/7&&GameTime64-p->struck<F1_0/8){
            last=GameTime64;digi_link_sound_to_pos2(SOUND_LASER_HIT_CLUTTER,p->room,0,&p->hit,0,F1_0/14,i2f(70));
        }
    }
    float fade=1-pyro_ramp(lifetime*.66f,lifetime,seconds),heat=expf(-seconds*1.3f);
    for(int i=0;i<group->count;i++){
        ad_piece *p=&group->piece[i];g3s_point projected;g3_rotate_point(&projected,&p->pos);
        if(projected.p3_z<F1_0/2)continue;
        float turn=seconds*p->spin/(1+p->bounces);
        vms_angvec angle={(fixang)(turn*8400+seed%65535),(fixang)(turn*6100+i*3500),(fixang)(turn*7300+i*1800)};vms_matrix basis;vm_angles_2_matrix(&basis,&angle);
        g3_start_instance_matrix(&p->pos,&basis);ax_count=0;ax_energy=0;ad_chunk(p->size,i,heat);ax_flush(1,fade);g3_done_instance();
        ad_sparks(p,seconds,seed+i);
    }
    EM_ASM(Module.debrisVisualVersion=17;Module.debrisPieces=$0;,group->count);
}
void astra_debris_lights(int room,const vms_vector *center,float rank[3],float pos[3][4],float colors[3][4]){
    for(int g=0;g<AD_GROUPS;g++)for(int j=0;j<ad_groups[g].count;j++){
        ad_piece *p=&ad_groups[g].piece[j];float age=(double)(GameTime64-p->struck)/F1_0;
        if(!p->struck||p->hitroom!=room||age<0||age>.18f)continue;
        float power=.16f*(1-age/.18f),distance=f2fl(vm_vec_dist_quick(center,&p->hit));
        float weight=power/(1+distance*distance/36);int k=0;for(int n=1;n<3;n++)if(rank[n]<rank[k])k=n;
        if(weight<=rank[k])continue;rank[k]=weight;
        pos[k][0]=f2fl(p->hit.x);pos[k][1]=f2fl(p->hit.y);pos[k][2]=f2fl(p->hit.z);pos[k][3]=6;
        colors[k][0]=power;colors[k][1]=power*.47f;colors[k][2]=power*.10f;colors[k][3]=1;
    }
}


/* pyre114: sparks where shots strike walls and robots, and smoke trails left behind missiles. Display
 * only: no simulation state, collisions or random numbers. */
enum { AS_SPARKS=40, AS_TRAILS=10, AS_TRAIL_POINTS=48 };
typedef struct {vms_vector pos,normal;fix64 born;int id,enemy,robot;unsigned seed;} as_spark;
static as_spark as_sparks[AS_SPARKS];static unsigned as_spark_serial;
typedef struct {int signature,count,head;fix64 seen;vms_vector p[AS_TRAIL_POINTS];fix64 t[AS_TRAIL_POINTS];short seg[AS_TRAIL_POINTS];} as_trail;
static as_trail as_trails[AS_TRAILS];
void astra_spark_event(object *weapon,const vms_vector *where,const vms_vector *normal,int robot){
    if(!ax_on()||!weapon||weapon->type!=OBJ_WEAPON||weapon->id>=N_weapon_types)return;
    int id=weapon->id;if(id==FLARE_ID||id==PROXIMITY_ID||id==SUPERPROX_ID||id==ROBOT_SUPERPROX_ID||id==PMINE_ID||Weapon_info[id].persistent)return;
    as_spark *s=&as_sparks[as_spark_serial++%AS_SPARKS];
    s->pos=*where;s->normal=*normal;
    /* Out of the surface toward the side the shot came from. */
    if(vm_vec_dot(&s->normal,&weapon->mtype.phys_info.velocity)>0)vm_vec_negate(&s->normal);
    if(vm_vec_normalize_quick(&s->normal)<F1_0/100){s->normal=weapon->orient.fvec;vm_vec_negate(&s->normal);}
    s->born=GameTime64;s->id=id;s->enemy=weapon->ctype.laser_info.parent_type==OBJ_ROBOT;s->robot=robot;
    s->seed=(unsigned)weapon->signature*2654435761u^as_spark_serial*40503u;
    EM_ASM(Module.sparkEvents=(Module.sparkEvents||0)+1;);
}
static void as_draw_spark(as_spark *s,float clock){
    float age=(double)(GameTime64-s->born)/F1_0,life=s->robot?.30f:.42f;if(!s->born||age<0||age>life)return;
    g3s_point view;g3_rotate_point(&view,&s->pos);if(view.p3_z<F1_0/2)return;
    float t=age/life;vms_matrix basis;vm_vector_2_matrix(&basis,&s->normal,NULL,NULL);g3_start_instance_matrix(&s->pos,&basis);
    ax_weapon_color(s->id,s->enemy);float tint[3]={ax_color[0],ax_color[1],ax_color[2]},top=fmaxf(.001f,fmaxf(tint[0],fmaxf(tint[1],tint[2])));
    for(int c=0;c<3;c++)tint[c]/=top;
    ax_count=0;int n=s->robot?8:12;
    for(int i=0;i<n;i++){
        float a=6.2831853f*pyro_random(s->seed,i,11),lift=.22f+.78f*pyro_random(s->seed,i,12),side=sqrtf(fmaxf(0,1-lift*lift));
        float d[3]={cosf(a)*side,sinf(a)*side,lift},speed=(s->robot?9:13)+16*pyro_random(s->seed,i,13),drag=2.2f;
        float head=speed/drag*(1-expf(-drag*age)),tail=speed/drag*(1-expf(-drag*fmaxf(0,age-.05f)));
        float heat=1-t,hot[3]={1,.62f+.35f*heat,.22f+.65f*heat*heat};
        ax_paint(hot[0]*.75f+tint[0]*.25f,hot[1]*.75f+tint[1]*.25f,hot[2]*.75f+tint[2]*.25f,1);
        af_beam(d[0]*tail,d[1]*tail,d[2]*tail,d[0]*head,d[1]*head,d[2]*head,.024f*(1-.6f*t),.95f*heat*heat,s->seed+i);
    }
    af_flush_tinted(clock,1,1);
    if(t<.25f){ax_count=0;ax_paint(.6f+.4f*tint[0],.6f+.4f*tint[1],.6f+.4f*tint[2],1);af_particle(0,0,.12f,.65f*(1-t*3),.75f*(1-t*4),s->seed);af_flush_tinted(clock,0,1);}
    g3_done_instance();
}
/* pyre116: smoke softened where it meets a wall: a puff is faded and drawn smaller as the nearest solid
 * side of the room it was left in comes within its radius, so it no longer ends in a hard line. */
static void as_soften(int seg,const vms_vector *p,float *radius,float *alpha){
    if(seg<0||seg>Highest_segment_index)return;segment *s=&Segments[seg];float best=1e9f;
    for(int side=0;side<6;side++){
        if(s->children[side]>=0&&(WALL_IS_DOORWAY(s,side)&WID_RENDPAST_FLAG))continue;
        int v[4];get_side_verts(v,seg,side);vms_vector d;vm_vec_sub(&d,p,&Vertices[v[0]]);
        float gap=fabsf(f2fl(vm_vec_dot(&d,&s->sides[side].normals[0])));if(gap<best)best=gap;
    }
    float r=*radius;if(best>=r)return;
    float t=fmaxf(0,best/r);*alpha*=t*t*(3-2*t)*.85f+.15f*t;*radius=fmaxf(r*.45f,fminf(r,best*1.25f+r*.2f));
}
static void as_record_trails(void){
    static fix64 last;if(GameTime64==last)return;last=GameTime64;
    for(int i=0;i<=Highest_object_index;i++){
        object *o=&Objects[i];if(!astra_weapon_missile(o)||o->id==PROXIMITY_ID||o->id==PMINE_ID||(o->flags&OF_SHOULD_BE_DEAD))continue;
        as_trail *tr=NULL;for(int k=0;k<AS_TRAILS;k++)if(as_trails[k].count&&as_trails[k].signature==o->signature){tr=&as_trails[k];break;}
        if(!tr){int slot=0;for(int k=1;k<AS_TRAILS;k++)if(as_trails[k].seen<as_trails[slot].seen)slot=k;tr=&as_trails[slot];memset(tr,0,sizeof *tr);tr->signature=o->signature;}
        tr->seen=GameTime64;
        vms_vector rear=o->pos;vm_vec_scale_add2(&rear,&o->orient.fvec,-o->size);
        if(!tr->count||vm_vec_dist_quick(&rear,&tr->p[(tr->head+AS_TRAIL_POINTS-1)%AS_TRAIL_POINTS])>F1_0*6/5){
            tr->p[tr->head]=rear;tr->t[tr->head]=GameTime64;tr->seg[tr->head]=o->segnum;tr->head=(tr->head+1)%AS_TRAIL_POINTS;if(tr->count<AS_TRAIL_POINTS)tr->count++;
        }
    }
}
static void as_draw_trails(float clock){
    const float life=1.7f;int puffs=0;ax_count=0;
    for(int k=0;k<AS_TRAILS;k++){
        as_trail *tr=&as_trails[k];
        for(int j=0;j<tr->count;j++){
            int at=(tr->head-tr->count+j+AS_TRAIL_POINTS*2)%AS_TRAIL_POINTS;float age=(double)(GameTime64-tr->t[at])/F1_0;
            if(age<0||age>life)continue;
            g3s_point v;g3_rotate_point(&v,&tr->p[at]);if(v.p3_z<F1_0/2)continue;
            float u=age/life;ax_paint(.36f,.37f,.39f,1);
            {float r=.45f+1.9f*u,a=.30f*(1-u)*(1-u)*fminf(1,age*8);as_soften(tr->seg[at],&tr->p[at],&r,&a);af_particle(f2fl(tr->p[at].x),f2fl(tr->p[at].y),f2fl(tr->p[at].z),r,a,tr->signature+j*.37f);}puffs++;
            if(ax_count>17000){af_flush(clock,2);ax_count=0;}
        }
    }
    af_flush(clock,2);
    if(puffs)EM_ASM(Module.smokePuffs=$0;,puffs);
}
/* pyre115: scorch marks where shots and blasts strike walls, smoke from damaged robots, and dust in the
 * air lit by the lamps around the camera. Display only: no simulation state, collisions or random
 * numbers. Astra enhanced materials only; not in the Overload campaign, whose rooms replace the walls. */
enum { AM_MARKS=160, AM_BITS=2048 };
#define AM_LIFE 45.f
typedef struct {vms_vector pos,r,u;fix64 born;float size,soot,heat_life,tint[3];int room,side;unsigned seed;} am_mark;
static am_mark am_marks[AM_MARKS];static unsigned am_serial;static unsigned char am_bits[AM_BITS/8];
static int am_bits_frame=-1,am_level=-999,am_rooms=-1;static unsigned am_made;
static GLuint am_program;static int am_failed;
extern int astra_ov_enabled(void);
static int am_on(void){return ax_on()&&!astra_native_compare&&!astra_ov_enabled()&&astra_mine_clock<0;}
static int am_key(int room,int side){return (room*6+side)%AM_BITS;}
static void am_reset(void){
    if(am_level==Current_level_num&&am_rooms==Highest_segment_index)return;
    am_level=Current_level_num;am_rooms=Highest_segment_index;memset(am_marks,0,sizeof am_marks);am_bits_frame=-1;
}
static void am_rebuild_bits(void){
    memset(am_bits,0,sizeof am_bits);
    for(int i=0;i<AM_MARKS;i++){
        am_mark *m=&am_marks[i];if(!m->born)continue;
        float age=(double)(GameTime64-m->born)/F1_0;if(age<0||age>AM_LIFE){m->born=0;continue;}
        int k=am_key(m->room,m->side);am_bits[k>>3]|=1<<(k&7);
    }
}
static void am_f(float *o,const vms_vector *v){o[0]=f2fl(v->x);o[1]=f2fl(v->y);o[2]=f2fl(v->z);}
/* The plane of the triangle of a (possibly bent) side that contains the point: its normal, turned into
 * the room, and the point moved onto it. A shot's hit point is its centre, up to its radius off the wall. */
static int am_plane(int room,int side,const vms_vector *hit,float n[3],float onto[3]){
    struct side *f=&Segments[room].sides[side];int v[4];get_side_verts(v,room,side);
    float p[3],a[3],b[3],r[3];am_f(p,hit);int tri=0;
    if(f->type==SIDE_IS_TRI_02||f->type==SIDE_IS_TRI_13){
        int i0=f->type==SIDE_IS_TRI_02?v[0]:v[1],i1=f->type==SIDE_IS_TRI_02?v[2]:v[3],ref=f->type==SIDE_IS_TRI_02?v[1]:v[0];
        float A[3],B[3],R[3];am_f(A,&Vertices[i0]);am_f(B,&Vertices[i1]);am_f(R,&Vertices[ref]);
        for(int k=0;k<3;k++){a[k]=B[k]-A[k];b[k]=p[k]-A[k];r[k]=R[k]-A[k];}
        float c1[3]={a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]},c2[3]={a[1]*r[2]-a[2]*r[1],a[2]*r[0]-a[0]*r[2],a[0]*r[1]-a[1]*r[0]};
        tri=c1[0]*c2[0]+c1[1]*c2[1]+c1[2]*c2[2]<0;
    }
    float q[3];am_f(n,&f->normals[tri]);am_f(q,&Vertices[tri?v[2]:v[0]]);
    float len=sqrtf(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(len<.5f)return 0;for(int k=0;k<3;k++)n[k]/=len;
    float d=(p[0]-q[0])*n[0]+(p[1]-q[1])*n[1]+(p[2]-q[2])*n[2];if(fabsf(d)>8)return 0;
    for(int k=0;k<3;k++)onto[k]=p[k]-n[k]*d;
    vms_vector c;compute_segment_center(&c,&Segments[room]);float cf[3];am_f(cf,&c);
    if((cf[0]-onto[0])*n[0]+(cf[1]-onto[1])*n[1]+(cf[2]-onto[2])*n[2]<0)for(int k=0;k<3;k++)n[k]=-n[k];
    return 1;
}
static void am_add(int room,int side,const vms_vector *hit,float size,float soot,float heat_life,const float tint[3],unsigned seed){
    am_reset();
    if(room<0||room>Highest_segment_index||side<0||side>5)return;
    segment *s=&Segments[room];if(s->children[side]>=0||s->sides[side].wall_num>=0)return; /* solid walls only: no doors or grates */
    int t=s->sides[side].tmap_num;if(t<0||t>=NumTextures||TmapInfo[t].flags&(TMI_WATER|TMI_FORCE_FIELD|TMI_VOLATILE))return;
    float n[3],o[3];if(!am_plane(room,side,hit,n,o))return;
    /* Another mark just made at the same spot (a missile's own blast) is not doubled. */
    for(int i=0;i<AM_MARKS;i++){am_mark *m=&am_marks[i];if(!m->born||m->room!=room||m->side!=side)continue;
        float age=(double)(GameTime64-m->born)/F1_0;if(age<0||age>.35f)continue;
        float d=fabsf(f2fl(m->pos.x)-o[0])+fabsf(f2fl(m->pos.y)-o[1])+fabsf(f2fl(m->pos.z)-o[2]);if(d<m->size*.8f&&m->size>=size*.6f)return;}
    /* A tangent frame turned by the seed, so neighbouring marks do not repeat. */
    float t0[3]={fabsf(n[1])<.9f?0:1,fabsf(n[1])<.9f?1:0,0},r[3]={t0[1]*n[2]-t0[2]*n[1],t0[2]*n[0]-t0[0]*n[2],t0[0]*n[1]-t0[1]*n[0]};
    float rl=sqrtf(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]);for(int k=0;k<3;k++)r[k]/=rl;
    float u[3]={n[1]*r[2]-n[2]*r[1],n[2]*r[0]-n[0]*r[2],n[0]*r[1]-n[1]*r[0]},a=(seed%628)*.01f,ca=cosf(a),sa=sinf(a),R[3],U[3];
    for(int k=0;k<3;k++){R[k]=r[k]*ca+u[k]*sa;U[k]=u[k]*ca-r[k]*sa;}
    /* Shrink a mark that would hang past the edge of its face. */
    float fit=size;int ok=0;
    for(int pass=0;pass<4&&!ok;pass++){
        ok=1;for(int c=0;c<4&&ok;c++){float x=(c&1?1:-1)*fit*.92f,y=(c&2?1:-1)*fit*.92f;
            vms_vector q={fl2f(o[0]+R[0]*x+U[0]*y),fl2f(o[1]+R[1]*x+U[1]*y),fl2f(o[2]+R[2]*x+U[2]*y)};if(!ml_inside(room,side,&q))ok=0;}
        if(!ok)fit*=.72f;
    }
    if(!ok)return;
    am_mark *m=&am_marks[am_serial++%AM_MARKS];
    m->pos=(vms_vector){fl2f(o[0]+n[0]*.06f),fl2f(o[1]+n[1]*.06f),fl2f(o[2]+n[2]*.06f)};
    m->r=(vms_vector){fl2f(R[0]),fl2f(R[1]),fl2f(R[2])};m->u=(vms_vector){fl2f(U[0]),fl2f(U[1]),fl2f(U[2])};
    m->born=GameTime64;m->size=fit;m->soot=soot*(.75f+.25f*fit/size);m->heat_life=heat_life;memcpy(m->tint,tint,sizeof m->tint);
    m->room=room;m->side=side;m->seed=seed;am_bits_frame=-1;am_made++;
}
void astra_scorch_hit(object *weapon,int room,int side,const vms_vector *hit){
    if(!am_on()||!weapon||weapon->type!=OBJ_WEAPON||weapon->id>=N_weapon_types)return;
    int id=weapon->id;if(id==FLARE_ID||id==PROXIMITY_ID||id==SUPERPROX_ID||id==ROBOT_SUPERPROX_ID||id==PMINE_ID||Weapon_info[id].persistent)return;
    unsigned seed=(unsigned)weapon->signature*2246822519u^am_serial*3266489917u;
    float radius=f2fl(Weapon_info[id].damage_radius),tint[3];
    if(radius>0){const float fire[3]={1,.42f,.10f};am_add(room,side,hit,fminf(6.5f,fmaxf(2.6f,radius*.18f)),.85f,2.4f,fire,seed);return;}
    if((id==VULCAN_ID||id==GAUSS_ID)&&(weapon->signature&1))return; /* every other cannon round, or a burst fills the wall */
    ax_weapon_color(id,weapon->ctype.laser_info.parent_type==OBJ_ROBOT);float top=fmaxf(.001f,fmaxf(ax_color[0],fmaxf(ax_color[1],ax_color[2])));
    for(int c=0;c<3;c++)tint[c]=ax_color[c]/top;
    if(id==VULCAN_ID||id==GAUSS_ID)am_add(room,side,hit,.58f,.58f,.30f,tint,seed);
    else am_add(room,side,hit,id==FUSION_ID||id==PLASMA_ID||id==PHOENIX_ID?1.4f:1.1f,.72f,.85f,tint,seed);
}
/* Blasts (robot deaths, missiles) blacken the walls of their room within reach. */
void astra_scorch_blast(int room,const vms_vector *where,float radius){
    if(!am_on()||room<0||room>Highest_segment_index||radius<1.5f)return;
    const float fire[3]={1,.40f,.09f};float reach=radius*.9f+1.5f;int made=0;
    for(int s=0;s<6&&made<3;s++){
        if(Segments[room].children[s]>=0||Segments[room].sides[s].wall_num>=0)continue;
        float n[3],o[3];if(!am_plane(room,s,where,n,o))continue;
        float p[3];am_f(p,where);float d=fabsf((p[0]-o[0])*n[0]+(p[1]-o[1])*n[1]+(p[2]-o[2])*n[2]);
        if(d>reach)continue;float near=1-d/reach;
        vms_vector at={fl2f(o[0]),fl2f(o[1]),fl2f(o[2])};
        if(!ml_inside(room,s,&at))continue;
        am_add(room,s,&at,fminf(6.f,fmaxf(1.6f,radius*(.45f+.45f*near))),.35f+.55f*near,1.6f+1.4f*near,fire,(unsigned)(room*131+s*7)*2654435761u^am_serial*40503u);made++;
    }
}
static int warm_am(void){
    if(am_failed)return 0;if(am_program)return 1;
    const char *vs="varying highp vec3 uv;varying mediump vec4 tint;void main(){gl_Position=ftransform();uv=gl_Normal;tint=gl_Color;}";
    const char *fs=
      "precision highp float;varying highp vec3 uv;varying mediump vec4 tint;"
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"
      "float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}"
      "void main(){float r=length(uv.xy);if(r>1.)discard;vec2 q=uv.xy*3.1+vec2(uv.z,uv.z*1.7);float a=atan(uv.y,uv.x);"
      /* A ragged blot, darkest in the middle, with splashes thrown past its rim, and while hot a bright core
       * broken up by cooler crust. */
      "float n=.62*noise(q)+.38*noise(q*2.9),rim=.40+.30*n;float body=1.-smoothstep(rim-.12,rim+.05,r);"
      "float rays=smoothstep(.58,.86,noise(vec2(a*4.7+uv.z,uv.z*.3)))*(1.-smoothstep(.45,1.,r))*step(rim-.12,r);"
      "float soot=max(body*(.58+.42*(1.-r/rim)),rays*.50)*(.78+.22*n);"
      "float core=exp(-r*r*15.)*(.45+.55*smoothstep(.25,.75,noise(q*2.2)))+body*smoothstep(.62,.92,n)*.18;"
      "gl_FragColor=vec4(tint.rgb*core,soot*tint.a);}";
    GLuint v=astra_compile(GL_VERTEX_SHADER,vs),f=astra_compile(GL_FRAGMENT_SHADER,fs);if(!v||!f){am_failed=1;return 0;}
    am_program=glCreateProgram();glAttachShader(am_program,v);glAttachShader(am_program,f);glLinkProgram(am_program);glDeleteShader(v);glDeleteShader(f);
    GLint ok;glGetProgramiv(am_program,GL_LINK_STATUS,&ok);if(!ok){am_failed=1;return 0;}
    return 1;
}
/* Drawn with the face itself (render.c), so robots, glows and smoke in front cover the marks as they should. */
void astra_scorch_face(int room,int side){
    if(!am_on())return;am_reset();
    if(am_bits_frame!=framecount){am_bits_frame=framecount;am_rebuild_bits();}
    int key=am_key(room,side);if(!(am_bits[key>>3]&(1<<(key&7))))return;
    if(!am_program&&!warm_am())return;
    ax_count=0;
    for(int i=0;i<AM_MARKS;i++){
        am_mark *m=&am_marks[i];if(!m->born||m->room!=room||m->side!=side)continue;
        float age=(double)(GameTime64-m->born)/F1_0;if(age<0||age>AM_LIFE)continue;
        g3s_point c;g3_rotate_point(&c,&m->pos);if(c.p3_z<F1_0/2||c.p3_z>i2f(170))continue;
        float fade=age>AM_LIFE-15?(AM_LIFE-age)/15:1,hot=fmaxf(0,1-age/m->heat_life);hot*=hot;
        /* White-hot in the shot's colour at first, then an orange ember, then soot. */
        float early=fmaxf(0,1-age/(m->heat_life*.25f)),glow[3];
        for(int k=0;k<3;k++){float ember=k==0?1:k==1?.36f:.07f,first=.45f+.55f*m->tint[k];glow[k]=(ember*(1-early)+first*early)*hot*1.25f;}
        ax_paint(glow[0],glow[1],glow[2],m->soot*fade*(.35f+.65f*(1-hot)));
        float seed=(m->seed%997)*.1f,s=m->size;g3s_point p[4];
        for(int k=0;k<4;k++){vms_vector q=m->pos;vm_vec_scale_add2(&q,&m->r,fl2f((k==1||k==2?1:-1)*s));vm_vec_scale_add2(&q,&m->u,fl2f((k>=2?1:-1)*s));g3_rotate_point(&p[k],&q);}
        static const int order[6]={0,1,2,0,2,3};
        for(int j=0;j<6;j++){int k=order[j];ax_vertex_add(f2fl(p[k].p3_x),f2fl(p[k].p3_y),-f2fl(p[k].p3_z),k==1||k==2?1:-1,k>=2?1:-1,seed);}
    }
    if(!ax_count)return;
    int fade=grd_curcanv->cv_fade_level,blend=grd_curcanv->cv_blend_func;
    GLboolean cull=glIsEnabled(GL_CULL_FACE),depth=glIsEnabled(GL_DEPTH_TEST),blending=glIsEnabled(GL_BLEND);
    glDisable(GL_CULL_FACE);glEnable(GL_DEPTH_TEST);glEnable(GL_BLEND);glBlendFunc(GL_ONE,GL_ONE_MINUS_SRC_ALPHA);glDepthMask(GL_FALSE);
    glEnable(GL_POLYGON_OFFSET_FILL);glPolygonOffset(-1.f,-2.f);glUseProgram(am_program);
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_NORMAL_ARRAY);glEnableClientState(GL_COLOR_ARRAY);
    glVertexPointer(3,GL_FLOAT,sizeof(ax_vertex),ax_vertices[0].p);glNormalPointer(GL_FLOAT,sizeof(ax_vertex),ax_vertices[0].n);glColorPointer(4,GL_FLOAT,sizeof(ax_vertex),ax_vertices[0].color);
    glDrawArrays(GL_TRIANGLES,0,ax_count);glDisableClientState(GL_VERTEX_ARRAY);glDisableClientState(GL_NORMAL_ARRAY);glDisableClientState(GL_COLOR_ARRAY);
    glUseProgram(0);glPolygonOffset(0,0);glDisable(GL_POLYGON_OFFSET_FILL);glDepthMask(GL_TRUE);
    if(cull)glEnable(GL_CULL_FACE);if(!depth)glDisable(GL_DEPTH_TEST);if(!blending)glDisable(GL_BLEND);gr_settransblend(fade,blend);ax_count=0;
    static int reported=-1;if(framecount-reported>30||framecount<reported){reported=framecount;EM_ASM(Module.scorchMarks=$0;,am_made);}
}

/* Smoke from damaged robots: once a robot is down to 60% of its shields it trails smoke from where it was
 * last struck, thicker and darker as the damage grows, with embers past 70%. */
enum { AK_ROBOTS=12, AK_PUFFS=40 };
typedef struct {int signature;fix64 seen,last;int head,count;vms_vector p[AK_PUFFS];fix64 t[AK_PUFFS];float damage[AK_PUFFS],light[AK_PUFFS];short seg[AK_PUFFS];} ak_trail;
static ak_trail ak_trails[AK_ROBOTS];static unsigned ak_puffs;
static void ak_record(void){
    static fix64 last;if(GameTime64==last||!Viewer)return;last=GameTime64;
    for(int i=0;i<=Highest_object_index;i++){
        object *o=&Objects[i];
        /* pyre116: the ship itself, seen in the chase view, smokes once its shields are below 40%. */
        int ship=o==ConsoleObject&&o->type==OBJ_PLAYER&&!Player_is_dead&&vm_vec_dist_quick(&View_position,&o->pos)>i2f(6);
        if(!ship&&(o->type!=OBJ_ROBOT||o->flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING)||o->ctype.ai_info.CLOAKED||o->segnum<0))continue;
        float damage=ship?fminf(.99f,fmaxf(0,1-f2fl(Players[Player_num].shields)/100)):ac_damage_for(o);if(damage<(ship?.60f:.40f))continue;
        if(vm_vec_dist_quick(&o->pos,&Viewer->pos)>i2f(170))continue;
        ak_trail *tr=NULL;for(int k=0;k<AK_ROBOTS;k++)if(ak_trails[k].count&&ak_trails[k].signature==o->signature){tr=&ak_trails[k];break;}
        if(!tr){int slot=0;for(int k=1;k<AK_ROBOTS;k++)if(ak_trails[k].seen<ak_trails[slot].seen)slot=k;tr=&ak_trails[slot];memset(tr,0,sizeof *tr);tr->signature=o->signature;}
        tr->seen=GameTime64;
        float interval=.12f-.065f*fminf(1,(damage-.40f)/.45f);
        if(tr->count&&(double)(GameTime64-tr->last)/F1_0<interval)continue;
        tr->last=GameTime64;
        /* From the section last struck (ac_region numbering), or the top of the hull. */
        int index=ac_index(o),part=index>=0&&ac_robots[index].signature==o->signature?ac_robots[index].struck_part:0;
        float c[3]={0,.55f,0};if(part==1)c[0]=-.7f;else if(part==2)c[0]=.7f;else if(part==3)c[1]=-.7f;else if(part==4)c[1]=.7f;else if(part==5){c[2]=-.7f;c[1]=.2f;}else if(part==6){c[2]=.7f;c[1]=.2f;}
        polymodel *pm=&Polygon_models[ship?o->rtype.pobj_info.model_num:Robot_info[o->id].model_num];
        float lx=f2fl(pm->maxs.x+pm->mins.x)*.5f+c[0]*f2fl(pm->maxs.x-pm->mins.x)*.5f,ly=f2fl(pm->maxs.y+pm->mins.y)*.5f+c[1]*f2fl(pm->maxs.y-pm->mins.y)*.5f,lz=f2fl(pm->maxs.z+pm->mins.z)*.5f+c[2]*f2fl(pm->maxs.z-pm->mins.z)*.5f;
        if(ship){
            /* From the newest burn on the hull, or above the engines. */
            int best=-1;for(int h=0;h<6;h++)if(astra_ship_hits[h][3]>0&&(best<0||astra_ship_hit_time[h]>astra_ship_hit_time[best]))best=h;
            float s=f2fl(o->size);lx=best>=0?astra_ship_hits[best][0]:0;ly=best>=0?astra_ship_hits[best][1]:s*.25f;lz=best>=0?astra_ship_hits[best][2]:-s*.6f;
        }
        vms_vector at=o->pos;vm_vec_scale_add2(&at,&o->orient.rvec,fl2f(lx));vm_vec_scale_add2(&at,&o->orient.uvec,fl2f(ly));vm_vec_scale_add2(&at,&o->orient.fvec,fl2f(lz));
        tr->p[tr->head]=at;tr->t[tr->head]=GameTime64;tr->damage[tr->head]=damage;tr->seg[tr->head]=o->segnum;
        tr->light[tr->head]=fminf(1,f2fl(Segments[o->segnum].static_light));
        tr->head=(tr->head+1)%AK_PUFFS;if(tr->count<AK_PUFFS)tr->count++;ak_puffs++;
    }
}
static void ak_draw(float clock){
    ax_count=0;int drawn=0;
    for(int k=0;k<AK_ROBOTS;k++){
        ak_trail *tr=&ak_trails[k];
        for(int j=0;j<tr->count;j++){
            int at=(tr->head-tr->count+j+AK_PUFFS*2)%AK_PUFFS;float age=(double)(GameTime64-tr->t[at])/F1_0,damage=tr->damage[at],life=1.3f+.9f*damage;
            if(age<0||age>life)continue;
            g3s_point v;g3_rotate_point(&v,&tr->p[at]);if(v.p3_z<F1_0/2||v.p3_z>i2f(170))continue;
            float u=age/life,grey=(.42f-.18f*damage)*(.35f+.85f*tr->light[at]);
            ax_paint(grey,grey*.97f,grey*.94f,1);
            {float r=(.45f+1.9f*u)*(.75f+.5f*damage),a=1.1f*(.45f+.7f*damage)*(1-u)*(1-u)*fminf(1,age*10);as_soften(tr->seg[at],&tr->p[at],&r,&a);af_particle(f2fl(tr->p[at].x),f2fl(tr->p[at].y),f2fl(tr->p[at].z),r,a,tr->signature*.13f+j*.37f);}drawn++;
            if(ax_count>17000){af_flush(clock,2);ax_count=0;}
        }
    }
    af_flush(clock,2);
    /* Embers from the freshest puffs of badly damaged robots. */
    ax_count=0;
    for(int k=0;k<AK_ROBOTS;k++){
        ak_trail *tr=&ak_trails[k];
        for(int j=0;j<tr->count;j++){
            int at=(tr->head-tr->count+j+AK_PUFFS*2)%AK_PUFFS;float age=(double)(GameTime64-tr->t[at])/F1_0;
            if(tr->damage[at]<.70f||age<0||age>.35f||(tr->signature+j)%3)continue;
            g3s_point v;g3_rotate_point(&v,&tr->p[at]);if(v.p3_z<F1_0/2)continue;
            ax_paint(1,.48f,.13f,1);af_particle(f2fl(tr->p[at].x),f2fl(tr->p[at].y),f2fl(tr->p[at].z),.11f,.9f*(1-age/.35f),tr->signature+j);
        }
    }
    af_flush_tinted(clock,0,1);
    static int reported=-1;if(framecount-reported>30||framecount<reported){reported=framecount;EM_ASM(Module.robotSmoke=$0;Module.robotSmokeShown=$1;,ak_puffs,drawn);}
}

/* Dust in the air around the camera, seen only where the lamps (and shots) around it light it. The
 * motes are fixed in the mine and wrap around the camera in a box 36 units across, so they slide past
 * as the ship moves. */
static void ad_dust(float clock){
    float cinema=astra_cinema();if(cinema<=0||ad_camera_room<0||ad_camera_room>Highest_segment_index)return;
    float lamps[4][4]={{0}},colors[4][4]={{0}};
    if(astra_ov_enabled()){float dir[4][4];ov_nearest_lights(&View_position,ad_camera_room,NULL,lamps,colors,dir);}
    else{object *saved=afx_instance;int previous=aw_room;afx_instance=NULL;astra_fixture_lights(ad_camera_room);memcpy(lamps,afx_lamps,sizeof lamps);memcpy(colors,afx_colors,sizeof colors);afx_instance=saved;aw_room=previous;}
    float live=astra_shots_live();const float S=36,H=18;float eye[3]={f2fl(View_position.x),f2fl(View_position.y),f2fl(View_position.z)};
    float t=f2fl((fix)(GameTime64%(F1_0*4000)));int shown=0;ax_count=0;
    for(int i=0;i<120;i++){
        float w[3],rel[3];
        for(int a=0;a<3;a++){
            float base=pyro_random(0x5eedu,i,a)*S,drift=(pyro_random(0x5eedu,i,a+3)-.5f)*.5f*t+.35f*sinf(t*(.21f+.13f*a)+i*1.7f);
            float r=fmodf(base+drift-eye[a]+H,S);if(r<0)r+=S;rel[a]=r-H;w[a]=eye[a]+rel[a];
        }
        float dist=sqrtf(rel[0]*rel[0]+rel[1]*rel[1]+rel[2]*rel[2]);if(dist>H)continue;
        vms_vector wp={fl2f(w[0]),fl2f(w[1]),fl2f(w[2])};g3s_point v;g3_rotate_point(&v,&wp);if(v.p3_z<F1_0*3/4)continue;
        float vp[3]={f2fl(v.p3_x),f2fl(v.p3_y),-f2fl(v.p3_z)},lit[3]={0,0,0};
        for(int l=0;l<4;l++){
            float d[3]={lamps[l][0]-vp[0],lamps[l][1]-vp[1],lamps[l][2]-vp[2]},dl=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),fall=fmaxf(0,1-dl/fmaxf(1,lamps[l][3]));
            fall*=fall;for(int c=0;c<3;c++)lit[c]+=colors[l][c]*fall;
        }
        if(live>0)for(int l=0;l<4;l++){
            if(astra_shot_col[l][3]<=0)continue;
            float d[3]={astra_shot_pos[l][0]-vp[0],astra_shot_pos[l][1]-vp[1],astra_shot_pos[l][2]-vp[2]},dl=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),fall=fmaxf(0,1-dl/fmaxf(1,astra_shot_pos[l][3]));
            fall*=fall;for(int c=0;c<3;c++)lit[c]+=astra_shot_col[l][c]*fall*.8f;
        }
        float top=fmaxf(lit[0],fmaxf(lit[1],lit[2]));if(top<.03f)continue;
        float edge=1-fmaxf(0,(dist-H*.7f)/(H*.3f)),alpha=fminf(1,top)*.80f*edge*cinema*(.55f+.45f*sinf(clock*1.3f+i));
        ax_paint(lit[0]/top,lit[1]/top,lit[2]/top,1);af_particle(w[0],w[1],w[2],.055f+.05f*pyro_random(0x5eedu,i,7),alpha,i*.71f);shown++;
    }
    af_flush_tinted(clock,0,1);
    static int reported=-1;if(framecount-reported>30||framecount<reported){reported=framecount;EM_ASM(Module.dustMotes=$0;,shown);}
}
void astra_render_sparks(int window_num){
    if(!ax_on())return;
    if(!window_num){as_record_trails();ak_record();}
    float clock=astra_visual_clock();
    as_draw_trails(clock);
    if(!astra_native_compare){ak_draw(clock);if(!window_num)ad_dust(clock);} /* pyre115 */
    for(int i=0;i<AS_SPARKS;i++)as_draw_spark(&as_sparks[i],clock);
}

/* Brief world-space shield/metal streaks. These never spawn smoke, hull chunks,
 * chain sounds, blast lighting or secondary explosions. */
void astra_hull_sparks(vms_vector *where,fix radius,float t,unsigned seed){
    if(t<0||t>=1||!ax_on())return;
    g3s_point point;g3_rotate_point(&point,where);if(point.p3_z<-radius)return;
    float size=f2fl(radius),fade=(1-t)*(1-t);
    g3_start_instance_matrix(where,&vmd_identity_matrix);ax_count=0;
    for(int i=0;i<8+(seed%3);i++){
        float d[3];pyro_dir(seed,i+381,d);
        float travel=size*(.12f+1.75f*t)*(.65f+.65f*pyro_random(seed,i,82));
        float tail=fmaxf(0,travel-size*(.09f+.30f*(1-t)));
        if(i%4==0)ax_paint(.45f,.80f,1,.7f);else ax_paint(1,.62f,.20f,.8f);
        af_beam(d[0]*tail,d[1]*tail,d[2]*tail,d[0]*travel,d[1]*travel,d[2]*travel,
            size*(.012f+.008f*(1-t)),.68f*fade,seed+i);
    }
    af_flush_tinted(t,1,1);g3_done_instance();
    EM_ASM(Module.hullSparkDraws=(Module.hullSparkDraws||0)+1;Module.hullSparkVersion=84;);
}
