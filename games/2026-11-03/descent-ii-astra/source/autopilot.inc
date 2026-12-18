/* Autonomous spectator pilot. Plans over the real mine graph and drives the
 * same Controls used by a human. No teleports, aim snapping or damage cheats. */
#include "fvi.h"
#include "switch.h"
#include "powerup.h"
#include "robot.h"
#include "fuelcen.h"
#include "rle.h"
extern int door_is_wall_switched(int wall_num);
int astra_auto_enabled(void){return EM_ASM_INT(return !!Module.autopilot);}
void astra_auto_pause_frame(void){
    static int paused;
    int want=astra_auto_enabled()&&EM_ASM_INT(return !!Module.autoPaused);
    if(want&&!paused){stop_time();paused=1;}
    if(!want&&paused){start_time();paused=0;}
}
static int aa_arena;
static int aa_kill_total(void){return aa_arena?Players[Player_num].net_kills_total:Players[Player_num].num_kills_total;}
static int aa_player_foe(object *o){return aa_arena&&o->type==OBJ_PLAYER&&o!=ConsoleObject&&o->id<N_players&&Players[o->id].connected==CONNECT_PLAYING&&Players[o->id].shields>0&&!(Players[o->id].flags&PLAYER_FLAGS_CLOAKED);}
static int aa_level=-999,aa_segment=-1,aa_goal=-1,aa_object=-1,aa_wall=-1,aa_mode,aa_route_mode;
static int aa_graph_generation;
static int aa_dist[MAX_SEGMENTS],aa_parent[MAX_SEGMENTS],aa_queue[MAX_SEGMENTS],aa_visits[MAX_SEGMENTS];
static fix64 aa_visit_time[MAX_SEGMENTS];
static fix64 aa_ignore[MAX_OBJECTS],aa_wall_seen[MAX_WALLS],aa_next,aa_stuck_since,aa_level_since,aa_dead_since,aa_status_next;
static vms_vector aa_last,aa_escape_goal;
static fix64 aa_flare_next,aa_door_flare_next;
static int aa_door_flare_wall=-1,aa_door_flare_count;static float aa_door_flare_distance,aa_cruise_pitch;
static fix64 aa_escape_until,aa_blocked[MAX_SEGMENTS][6];
static int aa_escape_count,aa_escape_room=-1;
static int aa_reroutes;
/* Sliding around an opening at speed still counts as getting stuck. Measure
 * progress towards the same exit, independently of the moving steering point. */
static int aa_cross_room=-1,aa_cross_next=-1;
static vms_vector aa_cross_portal;
static float aa_cross_best;
static fix64 aa_cross_since;
static int aa_circling(int room,int next){
    if(next<0){aa_cross_room=-1;return 0;}
    if(room!=aa_cross_room||next!=aa_cross_next){
        int side=0;
        while(side<6&&Segments[room].children[side]!=next)side++;
        if(side==6){aa_cross_room=-1;return 0;}
        compute_center_point_on_side(&aa_cross_portal,&Segments[room],side);
        aa_cross_room=room;aa_cross_next=next;
        aa_cross_best=1e9f;
    }
    float distance=f2fl(vm_vec_dist(&aa_cross_portal,&ConsoleObject->pos));
    if(distance<aa_cross_best-2||aa_cross_since>GameTime64){
        aa_cross_best=distance;aa_cross_since=GameTime64;
    }
    return GameTime64-aa_cross_since>fl2f(2.2f);
}
/* A recovery can put us in the previous room. Keep a few independent
 * attempts so bouncing between two openings cannot erase both failures. */
static struct {int room,side;fix64 until;} aa_retries[8];
static unsigned aa_retry_index;
static int aa_repeated_approach(int room,int side){
    for(int i=0;i<8;i++)if(aa_retries[i].until>GameTime64&&
        aa_retries[i].room==room&&aa_retries[i].side==side){
        aa_retries[i].until=0;return 1;
    }
    unsigned k=aa_retry_index++%8;
    aa_retries[k].room=room;aa_retries[k].side=side;aa_retries[k].until=GameTime64+i2f(20);
    return 0;
}
static float aa_smooth_rate[3],aa_smooth_acceleration[3];
static int aa_ignore_signature[MAX_OBJECTS],aa_pick_object=-1,aa_pick_signature,aa_pick_rejected;
static fix64 aa_pick_progress,aa_pick_contact;
static float aa_pick_distance;
static void aa_skip_pickup(int i,int seconds){
    if(i<0||i>Highest_object_index)return;
    if(aa_ignore_signature[i]==Objects[i].signature&&aa_ignore[i]>GameTime64)return;
    aa_ignore[i]=GameTime64+i2f(seconds);aa_ignore_signature[i]=Objects[i].signature;
    aa_next=0;aa_pick_object=-1;aa_pick_rejected++;
}
static fix64 aa_weapon_next,aa_missile_next,aa_missile_ready;
static int aa_pending_missile=-1,aa_pending_target=-1,aa_pending_signature;
static float aa_facing_velocity;
static fix64 aa_attack_until[MAX_OBJECTS];
static int aa_attack_signature[MAX_OBJECTS],aa_recent_attacker=-1,aa_retaliations,aa_combat_target=-1,aa_combat_signature;
/* Actual contact supplies a frozen bearing, never a hidden robot position.
 * Passive projectile sensing below continues to require cockpit visibility. */
static vms_vector aa_contact_point,aa_contact_direction;
static fix64 aa_contact_until,aa_contact_next,aa_contact_started;
static int aa_contact_ram,aa_contact_count,aa_contact_acquired;
/* Remember where we were caught and the bearing of the hit. Keep this
 * lesson across a respawn in the same mine, never across mines. */
static struct {vms_vector spot,bearing,drift;fix64 time;int checked;} aa_exposure;
static int aa_arsenal_signature=-1;
static fix64 aa_sense_next,aa_evade_until,aa_evade_next,aa_boost_until,aa_boost_next,aa_gaze_until,aa_gaze_next;
static vms_vector aa_evade_direction,aa_gaze_point;
/* Nearest observed crossings, ordered by time. The volley may be wider
 * than the ship: clearing the first shot alone can run into the next. */
typedef struct {float t;vms_vector axis,miss;} aa_crossing;
static aa_crossing aa_volley[6];
static int aa_volley_count,aa_crossfires;
static float aa_incoming_time=2,aa_gaze_clearance,aa_reaction,aa_boost_seconds,aa_evade_seconds;
static int aa_incoming=-1,aa_dodges,aa_bursts,aa_gaze_changes,aa_gaze_room=-1,aa_evading;
static int aa_enemy_shot(int i){
    if(i<0||i>Highest_object_index)return 0;object *o=&Objects[i];
    return o->type==OBJ_WEAPON&&o->movement_type==MT_PHYSICS&&
        (o->ctype.laser_info.parent_type==OBJ_ROBOT||(aa_arena&&o->ctype.laser_info.parent_type==OBJ_PLAYER&&o->ctype.laser_info.parent_num!=ConsoleObject-Objects))&&!(o->flags&OF_SHOULD_BE_DEAD);
}
static int aa_hostile(int i){return i>=0&&i<=Highest_object_index&&!(Objects[i].flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING))&&((Objects[i].type==OBJ_ROBOT&&!Robot_info[Objects[i].id].companion)||aa_player_foe(&Objects[i]));}
/* Perception comes from the main cockpit render, never the object database.
 * Frustum tests use the renderer's actual aspect/zoom. Several body samples
 * allow a partly exposed robot while native ray tests reject walls, closed
 * doors and opaque parts of grates. Extra views and tours cannot grant sight. */
static unsigned char aa_sighted[MAX_OBJECTS];
static int aa_sight_signature[MAX_OBJECTS],aa_sight_active,aa_sight_level,aa_sight_count;
static fix64 aa_sight_time;
static vms_vector aa_sight_eye;
extern vms_vector Viewer_eye;
static int aa_combat_object(int i){return aa_hostile(i)||(!aa_arena&&i>=0&&i<=Highest_object_index&&Objects[i].type==OBJ_CNTRLCEN&&!(Objects[i].flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING)));}
static int aa_perceived(int i){
    return i>=0&&i<=Highest_object_index&&aa_sight_active&&aa_sight_level==Current_level_num&&
        GameTime64>=aa_sight_time&&GameTime64-aa_sight_time<=F1_0/4&&
        aa_sighted[i]&&aa_sight_signature[i]==Objects[i].signature&&
        !(Objects[i].type==OBJ_ROBOT&&Objects[i].ctype.ai_info.CLOAKED);
}
static int aa_can_see(int i){return aa_combat_object(i)&&aa_perceived(i);}
static int aa_rear_count;
/* Supplies also have to be seen, in either view, before a pilot can fetch them. */
static int aa_item_seen[MAX_OBJECTS];
static int aa_in_rear_view(object *ship,vms_vector *point,fix radius){
    vms_vector d;vm_vec_sub(&d,point,&ship->pos);
    fix back=-vm_vec_dot(&d,&ship->orient.fvec);
    /* The rear display is a square canvas at the native render zoom, so a
     * point is on it while its sideways offset is under zoom x its distance
     * behind: about 29 degrees either way. The earlier test divided by the
     * zoom and accepted about 61 degrees, four times the area on the screen.
     * A hull that is partly inside the frame still counts. */
    extern fix Render_zoom;
    fix reach=fixmul(back,Render_zoom)+radius/2;
    return back>0&&abs(vm_vec_dot(&d,&ship->orient.rvec))<reach&&abs(vm_vec_dot(&d,&ship->orient.uvec))<reach;
}
static int aa_optical_clear(object *ship,int i){
    object *o=&Objects[i];
    fvi_query q={&ship->pos,&o->pos,ship->segnum,0,ship-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
    if(find_vector_intersection(&q,&hit)!=HIT_NONE)return 0;
    q.flags|=FQ_CHECK_OBJS|FQ_IGNORE_POWERUPS;int kind=find_vector_intersection(&q,&hit);
    return kind==HIT_NONE||(kind==HIT_OBJECT&&hit.hit_object==i);
}
static void aa_rear_sight(void){
    aa_rear_count=0;if(!aa_sight_active)return;
    for(int i=0;i<=Highest_object_index;i++){
        int item=Objects[i].type==OBJ_POWERUP&&aa_item_seen[i]!=Objects[i].signature;
        if(!item&&!aa_combat_object(i)&&!aa_enemy_shot(i))continue;object *o=&Objects[i];
        if(o->render_type==RT_NONE||(o->type==OBJ_ROBOT&&o->ctype.ai_info.CLOAKED)||vm_vec_dist_quick(&o->pos,&ConsoleObject->pos)>i2f(170))continue;
        if(!aa_in_rear_view(ConsoleObject,&o->pos,o->size)||!aa_optical_clear(ConsoleObject,i))continue;
        if(item){aa_item_seen[i]=o->signature;continue;}
        aa_sighted[i]=2;aa_sight_signature[i]=o->signature;
        if(aa_combat_object(i)){aa_sight_count++;aa_rear_count++;}
    }
}
void astra_auto_sight_begin(int window_num){
    if(window_num)return;
    memset(aa_sighted,0,sizeof aa_sighted);aa_sight_count=0;
    aa_sight_active=astra_auto_enabled()&&Viewer==ConsoleObject&&!Rear_view&&!Player_is_dead&&!Endlevel_sequence;
    aa_sight_level=Current_level_num;aa_sight_time=GameTime64;aa_sight_eye=Viewer_eye;aa_rear_sight();
}
void astra_auto_sight_object(int i,int window_num){
    if(window_num||Viewer!=ConsoleObject||!aa_sight_active)return;
    object *o=&Objects[i];
    if(o->type==OBJ_POWERUP){
        /* Remember a supply once it has been on the cockpit view with a clear line to it. */
        g3s_point view;
        if(aa_item_seen[i]!=o->signature&&vm_vec_dist_quick(&o->pos,&aa_sight_eye)<i2f(210)&&!g3_rotate_point(&view,&o->pos)){
            fvi_query q={&aa_sight_eye,&o->pos,ConsoleObject->segnum,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
            if(find_vector_intersection(&q,&hit)==HIT_NONE)aa_item_seen[i]=o->signature;
        }
        return;
    }
    if(!aa_combat_object(i)&&!aa_enemy_shot(i))return;
    if(o->render_type==RT_NONE||(o->type==OBJ_ROBOT&&o->ctype.ai_info.CLOAKED))return;
    if(vm_vec_dist_quick(&o->pos,&aa_sight_eye)>i2f(210))return;
    for(int sample=0;sample<(aa_enemy_shot(i)?1:5);sample++){
        vms_vector point=o->pos;g3s_point view;
        if(sample)vm_vec_scale_add2(&point,sample<3?&ConsoleObject->orient.rvec:&ConsoleObject->orient.uvec,fixmul(o->size,fl2f((sample%2?.5f:-.5f))));
        if(g3_rotate_point(&view,&point))continue;
        fvi_query q={&aa_sight_eye,&point,ConsoleObject->segnum,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};
        fvi_info hit;
        /* A robot's collision sphere can protrude through a closed door even
         * when its visible hull does not. Test the wall to the body point first. */
        if(find_vector_intersection(&q,&hit)!=HIT_NONE)continue;
        q.flags|=FQ_CHECK_OBJS|FQ_IGNORE_POWERUPS;int result=find_vector_intersection(&q,&hit);
        if(result==HIT_NONE||(result==HIT_OBJECT&&hit.hit_object==i)){
            if(!aa_sighted[i]&&aa_combat_object(i))aa_sight_count++;
            aa_sighted[i]|=1;aa_sight_signature[i]=o->signature;return;
        }
    }
}
void astra_auto_attacked(object *o){
    if(!astra_auto_enabled()||!o)return;
    if(o->type==OBJ_WEAPON){int parent=o->ctype.laser_info.parent_num;if(!aa_hostile(parent)||Objects[parent].signature!=o->ctype.laser_info.parent_signature)return;o=&Objects[parent];}
    int i=o-Objects;if(!aa_hostile(i)||!aa_can_see(i))return;
    if(aa_attack_signature[i]!=o->signature||aa_attack_until[i]<GameTime64){aa_retaliations++;aa_next=0;}
    aa_recent_attacker=i;aa_attack_signature[i]=o->signature;aa_attack_until[i]=GameTime64+i2f(10);
}
static void aa_note_contact(object *source,int ram,int hit){
    if(!astra_auto_enabled()||!ConsoleObject||Player_is_dead||!source)return;
    int attacker=source-Objects;vms_vector direction;
    if(ram){
        if(!aa_hostile(attacker))return;
        vm_vec_sub(&direction,&source->pos,&ConsoleObject->pos);
    }else{
        if(source->type!=OBJ_WEAPON||(source->ctype.laser_info.parent_type!=OBJ_ROBOT&&!(aa_arena&&source->ctype.laser_info.parent_type==OBJ_PLAYER))||source->movement_type!=MT_PHYSICS)return;
        /* The incoming trajectory is physically sensed even if its owner has
         * moved behind cover. Do not read that owner's current coordinates. */
        attacker=source->ctype.laser_info.parent_num;
        if(!aa_hostile(attacker)||Objects[attacker].signature!=source->ctype.laser_info.parent_signature)return;
        vm_vec_copy_scale(&direction,&source->mtype.phys_info.velocity,-F1_0);
    }
    astra_auto_attacked(source);
    if(vm_vec_normalize(&direction)<F1_0/10)return;
    if(hit&&!aa_arena){
        aa_exposure.spot=ConsoleObject->pos;aa_exposure.bearing=direction;
        aa_exposure.drift=ConsoleObject->mtype.phys_info.velocity;
        if(vm_vec_normalize(&aa_exposure.drift)<i2f(6))vm_vec_zero(&aa_exposure.drift);
        aa_exposure.time=GameTime64;aa_exposure.checked=0;
    }
    if(aa_can_see(attacker))return;
    /* Stable bearings under repeated ramming prevent jitter and alternating
     * turns. A fresh impact can interrupt a search after its bounded window. */
    if(GameTime64<aa_contact_next)return;
    if(aa_contact_until>GameTime64&&GameTime64-aa_contact_started<i2f(4))return;
    aa_contact_direction=direction;
    vm_vec_scale_add(&aa_contact_point,&ConsoleObject->pos,&direction,i2f(ram?32:65));
    aa_contact_ram=ram;aa_contact_started=GameTime64;aa_contact_until=GameTime64+i2f(5);
    aa_contact_next=GameTime64+F1_0;aa_contact_count++;
}
void astra_auto_contact(object *source,int ram){aa_note_contact(source,ram,1);}
static int aa_threat(int i){return aa_hostile(i)&&aa_attack_signature[i]==Objects[i].signature&&aa_attack_until[i]>GameTime64;}
/* Closest approach in the moving pilot's frame. Reject shots travelling away
 * or safely past us; world-space projectile speed alone is insufficient. */
static int aa_collision_course(vms_vector offset,vms_vector velocity,float radius,float *time,vms_vector *miss){
    float x=f2fl(offset.x),y=f2fl(offset.y),z=f2fl(offset.z);
    float vx=f2fl(velocity.x),vy=f2fl(velocity.y),vz=f2fl(velocity.z),vv=vx*vx+vy*vy+vz*vz;
    if(vv<1)return 0;
    float t=-(x*vx+y*vy+z*vz)/vv;
    if(t<0||t>1.25f)return 0;
    x+=vx*t;y+=vy*t;z+=vz*t;
    if(x*x+y*y+z*z>radius*radius)return 0;
    *time=t;miss->x=fl2f(x);miss->y=fl2f(y);miss->z=fl2f(z);return 1;
}
static void aa_sense_fire(void){
    /* Bounded sensing: render visibility is refreshed independently. No
     * hidden shooter locations or unrendered projectiles grant knowledge. */
    if(GameTime64<aa_sense_next)return;
    aa_sense_next=GameTime64+F1_0/(aa_arena?24:36);aa_incoming=-1;aa_incoming_time=2;aa_volley_count=0;
    for(int i=0;i<=Highest_object_index;i++){
        if(!aa_enemy_shot(i)||!aa_perceived(i))continue;object *shot=&Objects[i];
        vms_vector offset,relative,miss;float t;
        vm_vec_sub(&offset,&shot->pos,&ConsoleObject->pos);
        vm_vec_sub(&relative,&shot->mtype.phys_info.velocity,&ConsoleObject->mtype.phys_info.velocity);
        if(vm_vec_mag(&offset)>i2f(180))continue;
        float danger=f2fl(ConsoleObject->size+shot->size)+3;
        if(!aa_arena)danger+=fminf(8,.22f*f2fl(Weapon_info[shot->id].damage_radius));
        if(!aa_collision_course(offset,relative,danger+6,&t,&miss))continue;
        if(aa_volley_count<6||t<aa_volley[5].t){
            int j=aa_volley_count<6?aa_volley_count++:5;
            while(j>0&&t<aa_volley[j-1].t){aa_volley[j]=aa_volley[j-1];j--;}
            vm_vec_normalize(&relative);aa_volley[j]=(aa_crossing){t,relative,miss};
        }
        if(f2fl(vm_vec_mag(&miss))>danger)continue;
        astra_auto_attacked(shot);
        if(t<aa_incoming_time){aa_incoming=i;aa_incoming_time=t;}
    }
    /* When the shooter is out of sight, look back along a bolt we actually
     * saw instead of needing to be hit first. No offscreen position is read. */
    if(aa_incoming>=0&&!aa_sight_count&&aa_incoming_time<.9f&&GameTime64>=aa_contact_next)
        aa_note_contact(&Objects[aa_incoming],0,0);
}
static void aa_demo_arsenal(void){
    /* One finite load per campaign ship. Never change a network player, an
     * arena spectator or a normal campaign. Do not grant keys or powerup timers. */
    if((Game_mode&GM_MULTI)||aa_arsenal_signature==ConsoleObject->signature||
       !EM_ASM_INT(return !!Module.demoArsenal))return;
    aa_arsenal_signature=ConsoleObject->signature;player *p=&Players[Player_num];
    p->primary_weapon_flags=((1<<MAX_PRIMARY_WEAPONS)-1)&~(1<<SUPER_LASER_INDEX);
    p->secondary_weapon_flags=(1<<MAX_SECONDARY_WEAPONS)-1;
    p->flags|=PLAYER_FLAGS_QUAD_LASERS|PLAYER_FLAGS_AMMO_RACK|PLAYER_FLAGS_CONVERTER|
              PLAYER_FLAGS_AFTERBURNER|PLAYER_FLAGS_HEADLIGHT;
    p->laser_level=MAX_SUPER_LASER_LEVEL;
    p->primary_ammo[VULCAN_INDEX]=2*VULCAN_AMMO_MAX; /* Shared with Gauss. */
    for(int i=0;i<MAX_SECONDARY_WEAPONS;i++)p->secondary_ammo[i]=2*Secondary_ammo_max[i];
    p->energy=MAX_ENERGY;p->shields=ConsoleObject->shields=MAX_SHIELDS;
    p->afterburner_charge=F1_0;Omega_charge=MAX_OMEGA_CHARGE;
    /* Arm a homing pair on the way in. Normal rearm time still applies. */
    if(p->secondary_weapon!=HOMING_INDEX)select_weapon(HOMING_INDEX,1,0,1);
    update_laser_weapon_info();
    EM_ASM({Module.demoArsenalGranted=true;
        Module.demoLoadout=({grants:(Module.demoLoadout?.grants||0)+1,shields:$0,energy:$1,
            primary:$2,secondary:$3,laser:$4,ammo:$5,missiles:Array.from(HEAPU16.subarray($6>>1,($6>>1)+$7)),
            afterburner:$8,omega:$9,equipment:$10});},
        f2fl(p->shields),f2fl(p->energy),p->primary_weapon_flags,p->secondary_weapon_flags,
        p->laser_level,p->primary_ammo[VULCAN_INDEX],p->secondary_ammo,MAX_SECONDARY_WEAPONS,
        f2fl(p->afterburner_charge),f2fl(Omega_charge),p->flags);
}
static int aa_recover,aa_seen,aa_deaths,aa_kills,aa_collects;
/* Flight-quality measurements for tuning. Read-only: nothing here feeds a
 * pilot's decisions. Sampled at 30 Hz so fixed-point steps do not read as jerk.
 * Index 0 is cruising, 1 is combat. A shot counts as a hit when it ends beside
 * an opponent, which is close enough to compare one build with another.
 * The moments after taking damage are left out of the smoothness sums: being
 * knocked about by a hit is not something the pilot's own control produced. */
typedef struct {
    int ready,sign,reversals,shots,hits,count;
    float clock,quiet,rate[3],accel[3],velocity[3],thrust[3];fix shields;
    double seconds[2],turn_accel[2],turn_jerk[2],move_accel[2],move_jerk[2],turn_mean[2],move_mean[2];int jolts[2];
    int slot[48],signature[48];vms_vector last[48];
} aq_log;
static void aq_sample(aq_log *q,object *ship,int combat,fix shields){
    q->clock+=f2fl(FrameTime);if(q->clock<1/30.f)return;
    float dt=q->clock;q->clock=0;
    if(shields<q->shields)q->quiet=.4f;q->shields=shields;
    if(q->quiet>0){q->quiet-=dt;q->ready=0;}
    physics_info *p=&ship->mtype.phys_info;
    float rate[3]={f2fl(p->rotvel.x)*360,f2fl(p->rotvel.y)*360,f2fl(p->rotvel.z)*360};
    float velocity[3]={f2fl(p->velocity.x),f2fl(p->velocity.y),f2fl(p->velocity.z)};
    if(q->ready&&dt<.2f){
        double a2=0,j2=0,m2=0,k2=0;
        for(int i=0;i<3;i++){
            float a=(rate[i]-q->rate[i])/dt,m=(velocity[i]-q->velocity[i])/dt;
            if(q->ready>1){float j=(a-q->accel[i])/dt,k=(m-q->thrust[i])/dt;j2+=j*j;k2+=k*k;}
            a2+=a*a;m2+=m*m;q->accel[i]=a;q->thrust[i]=m;
        }
        int c=combat?1:0;q->seconds[c]+=dt;q->turn_accel[c]+=a2*dt;q->move_accel[c]+=m2*dt;
        /* Mean magnitudes and a count of outright jolts are reported beside the
         * RMS figures, which a handful of collisions can dominate. */
        if(q->ready>1){q->turn_jerk[c]+=j2*dt;q->move_jerk[c]+=k2*dt;q->turn_mean[c]+=sqrt(j2)*dt;q->move_mean[c]+=sqrt(k2)*dt;}
        if(a2>600.0*600.0)q->jolts[c]++;
        int sign=rate[1]>4?1:rate[1]<-4?-1:0;
        if(sign){if(q->sign&&sign!=q->sign)q->reversals++;q->sign=sign;}
        q->ready=2;
    }else q->ready=1;
    memcpy(q->rate,rate,sizeof rate);memcpy(q->velocity,velocity,sizeof velocity);
}
static void aq_shots(aq_log *q,object *ship,int (*opponent)(int,int),int id){
    int self=ship-Objects;
    for(int n=0;n<q->count;){
        object *o=&Objects[q->slot[n]];
        if(o->type==OBJ_WEAPON&&o->signature==q->signature[n]&&!(o->flags&OF_SHOULD_BE_DEAD)){q->last[n]=o->pos;n++;continue;}
        for(int i=0;i<=Highest_object_index;i++)if(opponent(id,i)&&vm_vec_dist_quick(&Objects[i].pos,&q->last[n])<Objects[i].size+i2f(5)){q->hits++;break;}
        q->count--;q->slot[n]=q->slot[q->count];q->signature[n]=q->signature[q->count];q->last[n]=q->last[q->count];
    }
    for(int i=0;i<=Highest_object_index&&q->count<48;i++){
        object *o=&Objects[i];
        if(o->type!=OBJ_WEAPON||(o->flags&OF_SHOULD_BE_DEAD)||o->id==FLARE_ID||o->ctype.laser_info.parent_num!=self||o->ctype.laser_info.parent_signature!=ship->signature)continue;
        int known=0;for(int n=0;n<q->count;n++)if(q->slot[n]==i&&q->signature[n]==o->signature){known=1;break;}
        if(known)continue;
        q->slot[q->count]=i;q->signature[q->count]=o->signature;q->last[q->count]=o->pos;q->count++;q->shots++;
    }
}
static aq_log aa_quality;
static int aq_pilot_opponent(int id,int i){return aa_combat_object(i);}
static float aa_clamp(float x,float a,float b){return fminf(b,fmaxf(a,x));}
/* Critically damped follower with bounded rate of change and bounded jerk. The
 * earlier limiter cut its acceleration to zero on arrival, which reads as a
 * jolt, and its lag let a turn overshoot and come back. This one eases in and
 * out and settles from one side. Sub-stepped so a slow frame cannot ring it. */
static void aa_follow(float *value,float *rate,float goal,float omega,float limit,float jerk,float dt){
    int steps=1+(int)(omega*dt/.35f);dt/=steps;
    for(int n=0;n<steps;n++){
        float j=aa_clamp(omega*omega*(goal-*value)-2*omega**rate,-jerk,jerk);
        *rate=aa_clamp(*rate+j*dt,-limit,limit);*value+=*rate*dt;
    }
}
/* Flight time for a shot of the given speed to meet a target at `offset`
 * holding `velocity`. Uses only what the pilot can observe of a visible target. */
static float aa_intercept(vms_vector offset,vms_vector velocity,float speed){
    float px=f2fl(offset.x),py=f2fl(offset.y),pz=f2fl(offset.z),vx=f2fl(velocity.x),vy=f2fl(velocity.y),vz=f2fl(velocity.z);
    float a=vx*vx+vy*vy+vz*vz-speed*speed,b=2*(px*vx+py*vy+pz*vz),c=px*px+py*py+pz*pz,direct=sqrtf(c)/fmaxf(1,speed);
    if(a>-1)return direct;
    float root=b*b-4*a*c;if(root<0)return direct;
    float t=(-b-sqrtf(root))/(2*a);
    return t>0?t:direct;
}
static float aa_len(vms_vector *a,vms_vector *b){return f2fl(vm_vec_dist_quick(a,b));}
/* Mission travel must not accidentally leave through a secret warp or an
 * exit before its reactor is cleared. Manual controls retain native triggers. */
static int aa_forbidden_portal(int seg,int side){
    int wi=Segments[seg].sides[side].wall_num;if(wi<0)return 0;
    int trigger= Walls[wi].trigger;if(trigger<0||trigger>=Num_triggers)return 0;
    int type=Triggers[trigger].type;
    if(type==TT_SECRET_EXIT)return Current_level_num>0||!Control_center_destroyed;
    return type==TT_EXIT&&!Control_center_destroyed;
}
/* Sweep the actual hull, including solid objects. A ray that fits through a
 * room can still drive straight into its reactor. Allow a ship already touching
 * an object to back out, but never to cross farther through its collision body. */
static int aa_hull_path(vms_vector *from,int room,vms_vector *to,fix radius){
    fvi_query q={from,to,room,radius,ConsoleObject-Objects,NULL,FQ_GET_SEGLIST};
    fvi_info hit;if(find_vector_intersection(&q,&hit)!=HIT_NONE)return 0;
    vms_vector travel;vm_vec_sub(&travel,to,from);float length=f2fl(vm_vec_normalize(&travel));
    for(int j=0;j<hit.n_segs;j++){
        int seg=hit.seglist[j];
        if(j)for(int side=0;side<6;side++)if(Segments[hit.seglist[j-1]].children[side]==seg&&aa_forbidden_portal(hit.seglist[j-1],side))return 0;
        for(int i=Segments[seg].objects;i>=0;i=Objects[i].next){
            object *o=&Objects[i];if(o==ConsoleObject||(o->flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING)))continue;
            if(o->type!=OBJ_ROBOT&&o->type!=OBJ_CNTRLCEN&&o->type!=OBJ_PLAYER)continue;
            float body=f2fl(o->size);if(o->type==OBJ_ROBOT&&Robot_info[o->id].attack_type)body*=.75f;
            if(o->type==OBJ_PLAYER)body*=.5f;
            float clearance=f2fl(radius)+body+.4f;
            vms_vector offset;vm_vec_sub(&offset,&o->pos,from);
            float along=f2fl(vm_vec_dot(&offset,&travel)),initial=aa_len(from,&o->pos);
            if(initial<clearance&&along<=0&&aa_len(to,&o->pos)>initial)continue;
            vms_vector nearest;vm_vec_scale_add(&nearest,from,&travel,fl2f(aa_clamp(along,0,length)));
            if(aa_len(&nearest,&o->pos)<clearance)return 0;
        }
    }
    return 1;
}
static int aa_visible(vms_vector *p,fix radius){
    if(radius)return aa_hull_path(&ConsoleObject->pos,ConsoleObject->segnum,p,radius);
    fvi_query q={&ConsoleObject->pos,p,ConsoleObject->segnum,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};
    fvi_info hit;return find_vector_intersection(&q,&hit)==HIT_NONE;
}
/* When the middle of a passage is occupied, try going around the
 * obstruction. Check the whole crossing, not just the near threshold. */
static int aa_side_crossings,aa_exit_shots;
static int aa_pass_around(vms_vector *target,int next){
    object *ship=ConsoleObject;
    vms_vector course,right,up,best;
    float reach=f2fl(vm_vec_normalized_dir(&course,target,&ship->pos));
    if(reach<2||reach>48)return 0;
    vm_vec_cross(&right,&ship->orient.uvec,&course);
    if(vm_vec_normalize(&right)<F1_0/10)right=ship->orient.rvec;
    vm_vec_cross(&up,&course,&right);vm_vec_normalize(&up);
    float score=-1e6f;
    for(int i=0;i<8;i++){
        vms_vector p=*target,side=i&2?up:right;
        if(i&1)vm_vec_negate(&side);
        float width=i<4?6:12;
        vm_vec_scale_add2(&p,&side,fl2f(width));
        if(find_point_seg(&p,next)!=next||!aa_visible(&p,ship->size))continue;
        float value=f2fl(vm_vec_dot(&side,&ship->mtype.phys_info.velocity))*.24f-width;
        if(value>score){score=value;best=p;}
    }
    if(score<-1e5f)return 0;
    *target=best;return 1;
}
/* During the countdown maintain the escape course, clearing only what
 * actually blocks it. A pursuer in the rear display can be left behind. */
static int aa_exit_blocker(vms_vector opening){
    object *ship=ConsoleObject;vms_vector course;
    float reach=f2fl(vm_vec_normalized_dir(&course,&opening,&ship->pos));
    float nearest=reach+12;int choice=-1;
    for(int i=0;i<=Highest_object_index;i++){
        if(!aa_can_see(i)||!aa_hostile(i))continue;
        object *foe=&Objects[i];vms_vector delta;
        vm_vec_sub(&delta,&foe->pos,&ship->pos);
        fix along=vm_vec_dot(&course,&delta);
        if(along<=0||f2fl(along)>=nearest)continue;
        vm_vec_scale_add2(&delta,&course,-along);
        if(vm_vec_mag(&delta)>ship->size+foe->size+i2f(3))continue;
        nearest=f2fl(along);choice=i;
    }
    return choice;
}
static int aa_usable(int seg,int side){
    segment *s=&Segments[seg];if(aa_forbidden_portal(seg,side))return 0;
    if(s->children[side]<0)return 0;
    if(WALL_IS_DOORWAY(s,side)&WID_FLY_FLAG)return 1;
    int w=s->sides[side].wall_num;if(w<0)return 1;
    wall *d=&Walls[w];
    if(d->type==WALL_BLASTABLE)return 1;
    if(d->type!=WALL_DOOR || d->flags&WALL_DOOR_LOCKED)return 0;
    return d->keys==KEY_NONE || !d->keys || (Players[Player_num].flags&d->keys)==d->keys;
}
static int aa_pass(int seg,int side){
    return aa_blocked[seg][side]<=GameTime64&&aa_usable(seg,side);
}
static void aa_graph(void){
    aa_graph_generation++;
    for(int i=0;i<=Highest_segment_index;i++){aa_dist[i]=-1;aa_parent[i]=-1;}
    int start=ConsoleObject->segnum,a=0,b=0;aa_dist[start]=0;aa_queue[b++]=start;
    while(a<b){int seg=aa_queue[a++];for(int side=0;side<6;side++){
        int child=Segments[seg].children[side];
        if(child>=0 && aa_dist[child]<0 && aa_pass(seg,side)){
            aa_dist[child]=aa_dist[seg]+1;aa_parent[child]=seg;aa_queue[b++]=child;
        }
    }}
}
static int aa_next_room(int seg){
    int next=aa_goal;
    for(int k=0;k<MAX_SEGMENTS&&next>=0&&aa_parent[next]>=0&&aa_parent[next]!=seg;k++)
        next=aa_parent[next];
    return next;
}
/* A dead end can leave only the very opening we just tried. If all goals
 * are exhausted, retry the least recently blocked usable way out. A locked
 * door, sealed wall or forbidden connection is still rejected by aa_usable. */
static int aa_way_out(int room){
    int chosen=-1;
    for(int side=0;side<6;side++){
        if(aa_usable(room,side)&&(chosen<0||aa_blocked[room][side]<aa_blocked[room][chosen]))
            chosen=side;
    }
    if(chosen<0)return -1;
    aa_blocked[room][chosen]=0;
    aa_graph();
    return Segments[room].children[chosen];
}
/* Read-only counterpart of do_powerup's capacity rules, including ammunition
 * inside Vulcan/Gauss weapons and duplicate equipment's single-player energy. */
static float aa_pickup_need(const player *p,const object *o,fix64 now){
    int id=o->id,rack=(p->flags&PLAYER_FLAGS_AMMO_RACK)?2:1;
    float energy=p->energy<i2f(150)?20:0;
    if((o->ctype.powerup_info.flags&PF_SPAT_BY_PLAYER) && o->ctype.powerup_info.creation_time>0 && now<o->ctype.powerup_info.creation_time+i2f(2))return 0;
    if(id==POW_ENERGY)return p->energy<i2f(160)?(p->energy<i2f(35)?230:60):0;
    if(id==POW_SHIELD_BOOST)return p->shields<i2f(160)?(p->shields<i2f(60)?280:80):0;
    if(id>=POW_KEY_BLUE&&id<=POW_KEY_GOLD)return p->flags&(2<<(id-POW_KEY_BLUE))?0:210;
    if(id==POW_LASER)return p->laser_level<MAX_LASER_LEVEL?100:energy;
    if(id==POW_SUPER_LASER)return p->laser_level<MAX_SUPER_LASER_LEVEL?140:energy;
    if(id==POW_QUAD_FIRE)return p->flags&PLAYER_FLAGS_QUAD_LASERS?energy:130;
    if(id==POW_EXTRA_LIFE)return p->lives<MAX_LIVES?100:0;
    if(id==POW_VULCAN_AMMO)return p->primary_ammo[VULCAN_INDEX]<VULCAN_AMMO_MAX*rack?55:0;
    if(id==POW_VULCAN_WEAPON||id==POW_GAUSS_WEAPON){
        int w=id==POW_VULCAN_WEAPON?VULCAN_INDEX:GAUSS_INDEX;
        if(!(p->primary_weapon_flags&(1<<w)))return 125;
        return o->ctype.powerup_info.count>0 && p->primary_ammo[VULCAN_INDEX]<VULCAN_AMMO_MAX*rack?55:0;
    }
    for(int w=1;w<MAX_PRIMARY_WEAPONS;w++)
        if(w!=SUPER_LASER_INDEX && Primary_weapon_to_powerup[w]==id)return p->primary_weapon_flags&(1<<w)?energy:125;
    int single=id;
    switch(id){
      case POW_MISSILE_4:case POW_HOMING_AMMO_4:case POW_SMISSILE1_4:
      case POW_GUIDED_MISSILE_4:case POW_MERCURY_MISSILE_4:single=id-1;break;
    }
    for(int w=0;w<MAX_SECONDARY_WEAPONS;w++)
        if(Secondary_weapon_to_powerup[w]==single)return p->secondary_ammo[w]<Secondary_ammo_max[w]*rack?55:0;
    int flag=0;
    switch(id){
      case POW_FULL_MAP:flag=PLAYER_FLAGS_MAP_ALL;break;
      case POW_CONVERTER:flag=PLAYER_FLAGS_CONVERTER;break;
      case POW_AMMO_RACK:flag=PLAYER_FLAGS_AMMO_RACK;break;
      case POW_AFTERBURNER:flag=PLAYER_FLAGS_AFTERBURNER;break;
      case POW_HEADLIGHT:flag=PLAYER_FLAGS_HEADLIGHT;break;
      case POW_CLOAK:return p->flags&PLAYER_FLAGS_CLOAKED?0:95;
      case POW_INVULNERABILITY:return p->flags&PLAYER_FLAGS_INVULNERABLE?0:95;
    }
    if(flag)return p->flags&flag?energy:95;
    return 0; // Reserved and multiplayer-only objects cannot help this pilot.
}

/* Route progress is separate from movement. Circling or crossing the same
 * portal cannot indefinitely reset it. Keep a bounded recent-room history. */
static int aa_recent_rooms[48],aa_recent_count,aa_recent_serial;
static fix64 aa_route_sample,aa_progress_time,aa_loop_next,aa_detour_until,aa_tour_next;
static int aa_detour_goal=-1,aa_loop_count,aa_progress_rooms,aa_progress_kills,aa_progress_pickups;
static int aa_progress_target=-1,aa_progress_signature;static fix aa_progress_health;

/* A mission survives combat and supply stops. Only native keys, switches,
 * reactor destruction and the real exit advance it; stalled tours never skip. */
static int aa_mission=-1,aa_mission_object=-1,aa_mission_signature,aa_mission_wall=-1,aa_phase;
static fix64 aa_supply_next,aa_supply_until,aa_mission_since;
/* Remember a failed exploration destination even when backing up changes
 * rooms. This never closes a portal or excludes a mission objective. */
static fix64 aa_explore_defer[MAX_SEGMENTS],aa_explore_retry_until;
static int aa_explore_retry=-1,aa_retry_distance;
static int aa_local_stalls,aa_branch_changes;
static fix64 aa_stall_window;
static vms_vector aa_stall_area;
/* In a densely divided room, choosing the nearest unvisited cell after a
 * failed crossing can send the ship right back to the same obstruction.
 * After three nearby failures, set aside the area for exploration only.
 * All routes remain usable for keys, switches, supplies and the exit. */
static int aa_change_branch(void){
    if(aa_arena)return 0;
    if(!aa_local_stalls||GameTime64>=aa_stall_window||aa_len(&aa_stall_area,&ConsoleObject->pos)>72){
        aa_stall_area=ConsoleObject->pos;aa_local_stalls=0;aa_stall_window=GameTime64+i2f(16);
    }
    if(++aa_local_stalls<3)return 0;
    aa_local_stalls=0;
    int other=0;
    for(int i=0;i<=Highest_segment_index;i++)
        if(i!=aa_goal&&aa_dist[i]>11&&!aa_visits[i]&&aa_explore_defer[i]<=GameTime64){other=1;break;}
    if(!other)return 0;
    fix64 until=GameTime64+i2f(75);
    for(int i=0;i<=Highest_segment_index;i++)
        if((i==aa_goal||(aa_dist[i]>=0&&aa_dist[i]<=11))&&aa_explore_defer[i]<until)aa_explore_defer[i]=until;
    aa_branch_changes++;aa_explore_retry=-1;
    return 1;
}
static int aa_resupply,aa_rescues;
static int aa_return_room=-1;
static int aa_goal_changes,aa_blocked_shots,aa_clear_shots,aa_reposition,aa_lane_reason;
static fix64 aa_lane_since,aa_damage_since,aa_boss_seen;static fix aa_enemy_health;static int aa_boss_room=-1;
static fix64 aa_combat_defer[MAX_OBJECTS];
static int aa_combat_defer_signature[MAX_OBJECTS];
static fix aa_engage_elapsed[MAX_OBJECTS],aa_engage_health[MAX_OBJECTS];
static int aa_engage_signature[MAX_OBJECTS];
static int aa_switch_shootable(int number){
    wall *w=&Walls[number];int tm=Segments[w->segnum].sides[w->sidenum].tmap_num2&0x3fff;
    if(!tm)return 0;int ec=TmapInfo[tm].eclip_num;
    return ec>=0?(Effects[ec].dest_bm_num>=0&&!(Effects[ec].flags&EF_ONE_SHOT)):TmapInfo[tm].destroyed>=0;
}
/* Route through potential gates only to identify the next prerequisite.
 * The flight graph itself still forbids locked and solid walls. */
/* A trigger may name either half of a two-sided gate. Only count it
 * as a dependency here. aa_pass still requires an actual opening. */
static int aa_switched(int wallno,int room,int child){
    if(door_is_wall_switched(wallno)>=0)return 1;
    for(int s=0;s<6;s++)if(Segments[child].children[s]==room){
        int back=Segments[child].sides[s].wall_num;
        if(back>=0&&door_is_wall_switched(back)>=0)return 1;
    }
    return 0;
}
static int aa_gate_to(int destination){
    static int generation=-1,cost[MAX_SEGMENTS],parent[MAX_SEGMENTS];static unsigned char done[MAX_SEGMENTS];
    int start=ConsoleObject->segnum;
    if(generation!=aa_graph_generation){
    generation=aa_graph_generation;memset(done,0,sizeof done);
    for(int i=0;i<=Highest_segment_index;i++){cost[i]=1000000;parent[i]=-1;}
    cost[start]=0;
    for(int step=0;step<=Highest_segment_index;step++){
        int room=-1;for(int i=0;i<=Highest_segment_index;i++)if(!done[i]&&(room<0||cost[i]<cost[room]))room=i;
        if(room<0||cost[room]>=1000000)break;done[room]=1;
        for(int side=0;side<6;side++){
            int child=Segments[room].children[side];if(child<0||aa_forbidden_portal(room,side))continue;
            int w=Segments[room].sides[side].wall_num,extra=aa_pass(room,side)?1:50;
            if(extra>1&&(w<0||(Walls[w].type!=WALL_DOOR&&!aa_switched(w,room,child))))continue;
            if(cost[child]>cost[room]+extra){cost[child]=cost[room]+extra;parent[child]=room;}
        }
    }
    }
    int gate=-1,n=0;while(destination>=0&&destination!=start&&parent[destination]>=0&&n++<MAX_SEGMENTS){
        int from=parent[destination];for(int side=0;side<6;side++)if(Segments[from].children[side]==destination&&!aa_pass(from,side))gate=Segments[from].sides[side].wall_num;
        destination=from;
    }
    return gate;
}
static int aa_required_gate(void){
    for(int i=0;i<=Highest_object_index;i++)if(Objects[i].type==OBJ_CNTRLCEN&&!(Objects[i].flags&(OF_EXPLODING|OF_SHOULD_BE_DEAD)))return aa_gate_to(Objects[i].segnum);
    return -1;
}
static int aa_trigger_links_gate(int number,int gate){
    if(gate<0)return 1;trigger *t=&Triggers[Walls[number].trigger];wall *g=&Walls[gate];
    int other=Segments[g->segnum].children[g->sidenum];
    for(int i=0;i<t->num_links;i++)if((t->seg[i]==g->segnum&&t->side[i]==g->sidenum)||
        (other>=0&&t->seg[i]==other&&Segments[other].children[t->side[i]]==g->segnum))return 1;
    return 0;
}
static int aa_trigger_needed(int number){
    wall *w=&Walls[number];if(w->trigger<0||w->trigger>=Num_triggers)return 0;
    trigger *t=&Triggers[w->trigger];if(t->flags&TF_DISABLED)return 0;
    if(!(WALL_IS_DOORWAY(&Segments[w->segnum],w->sidenum)&WID_FLY_FLAG)&&!aa_switch_shootable(number))return 0;
    if(t->type!=TT_OPEN_DOOR&&t->type!=TT_UNLOCK_DOOR&&t->type!=TT_OPEN_WALL&&t->type!=TT_ILLUSION_OFF)return 0;
    for(int n=0;n<t->num_links;n++){
        int seg=t->seg[n],side=t->side[n];if(seg<0||seg>Highest_segment_index||side<0||side>5)continue;
        int wi=Segments[seg].sides[side].wall_num;if(wi<0)continue;wall *link=&Walls[wi];
        if(t->type==TT_UNLOCK_DOOR){if((link->flags&WALL_DOOR_LOCKED)||(link->keys!=KEY_NONE&&link->keys))return 1;}
        else if(!(WALL_IS_DOORWAY(&Segments[seg],side)&WID_FLY_FLAG)&&!aa_pass(seg,side))return 1;
    }
    return 0;
}
/* Several switches can operate the same self-closing door. Once it opens,
 * spend the short window crossing it. Remember the door, so its other
 * switches do not all become fresh exploration goals when it shuts.
 * Explicit dependencies in aa_resolve_gate can still reopen it at once. */
enum { AA_TIMED_CROSSING=14 };
static fix64 aa_door_retry[MAX_WALLS];
static int aa_timed_from=-1,aa_timed_wall=-1,aa_timed_crossings;
static int aa_timed_link(trigger *t,int n){
    int seg=t->seg[n],side=t->side[n];
    if(seg<0||seg>Highest_segment_index||side<0||side>=6||Segments[seg].children[side]<0)return -1;
    int w=Segments[seg].sides[side].wall_num;
    return w>=0&&Walls[w].type==WALL_DOOR&&(Walls[w].flags&WALL_DOOR_AUTO)?w:-1;
}
static int aa_recent_door(int number){
    trigger *t=&Triggers[Walls[number].trigger];
    if(aa_arena||t->type!=TT_OPEN_DOOR||!t->num_links)return 0;
    for(int n=0;n<t->num_links;n++){
        int w=aa_timed_link(t,n);
        if(w<0||aa_door_retry[w]<=GameTime64)return 0;
    }
    return 1;
}
static int aa_open_passage(int number){
    if(number<0||number>=Num_walls)return -1;
    int i=Walls[number].trigger;
    if(i<0||i>=Num_triggers||Triggers[i].type!=TT_OPEN_DOOR)return -1;
    trigger *t=&Triggers[i];int chosen=-1;
    for(int n=0;n<t->num_links;n++){
        int w=aa_timed_link(t,n);if(w<0)continue;
        int a=t->seg[n],s=t->side[n],b=Segments[a].children[s];
        if(!(WALL_IS_DOORWAY(&Segments[a],s)&WID_FLY_FLAG))continue;
        /* One early retry if a fight costs us the first opening. */
        int recent=aa_door_retry[w]&&aa_door_retry[w]>GameTime64-i2f(60);
        aa_door_retry[w]=GameTime64+i2f(recent?90:22);
        int far=aa_parent[b]==a?b:aa_parent[a]==b?a:-1;
        if(far<0||aa_dist[far]>9)continue;
        if(chosen<0||aa_dist[far]<aa_dist[chosen]){chosen=far;aa_timed_wall=w;}
    }
    if(chosen>=0)aa_timed_from=aa_parent[chosen];
    return chosen;
}
static void aa_switch_point(int number,vms_vector *point){
    wall *w=&Walls[number];segment *seg=&Segments[w->segnum];int side=w->sidenum;
    compute_center_point_on_side(point,seg,side);if(!aa_switch_shootable(number))return;
    int texture=seg->sides[side].tmap_num2,tm=texture&0x3fff;
    PIGGY_PAGE_IN(Textures[tm]);grs_bitmap *bm=&GameBitmaps[Textures[tm].index];
    if(bm->bm_flags&BM_FLAG_RLE)bm=rle_expand_texture(bm);
    if(!bm->bm_data)return;
    int verts[4];get_side_verts(verts,w->segnum,side);float best=1e20f;
    for(int j=0;j<9;j++)for(int i=0;i<9;i++){
        float x=(i+1)/10.f,y=(j+1)/10.f;vms_vector sample={0};
        vm_vec_scale_add2(&sample,&Vertices[verts[0]],fl2f((1-x)*(1-y)));vm_vec_scale_add2(&sample,&Vertices[verts[1]],fl2f(x*(1-y)));
        vm_vec_scale_add2(&sample,&Vertices[verts[2]],fl2f(x*y));vm_vec_scale_add2(&sample,&Vertices[verts[3]],fl2f((1-x)*y));
        fix u,v;find_hitpoint_uv(&u,&v,NULL,&sample,seg,side,0);
        int px=((unsigned)f2i(u*bm->bm_w))%bm->bm_w,py=((unsigned)f2i(v*bm->bm_h))%bm->bm_h,t;
        switch(texture&0xc000){case 0x4000:t=py;py=px;px=bm->bm_w-t-1;break;case 0x8000:py=bm->bm_h-py-1;px=bm->bm_w-px-1;break;case 0xc000:t=px;px=py;py=bm->bm_h-t-1;break;}
        if(bm->bm_data[py*bm->bm_w+px]==TRANSPARENCY_COLOR)continue;
        float score=(x-.5f)*(x-.5f)+(y-.5f)*(y-.5f);if(score<best){best=score;*point=sample;}
    }
}
static int aa_object_available(int i){
    return i>=0&&i<=Highest_object_index&&Objects[i].type!=OBJ_NONE&&Objects[i].type!=OBJ_GHOST&&
        !(Objects[i].flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING))&&
        !(aa_ignore[i]>GameTime64&&aa_ignore_signature[i]==Objects[i].signature);
}
/* Only divert for something the pilot has actually seen. Prioritize a
 * shield or temporary protection above spare ammo when under pressure. */
static int aa_urgent_supply(const player *p,int id){
    if(p->shields<i2f(85)){
        if(id==POW_SHIELD_BOOST||id==POW_INVULNERABILITY)return 3;
        if(id==POW_CLOAK)return 2;
        if(id==POW_ENERGY&&(p->flags&PLAYER_FLAGS_CONVERTER)&&p->energy<i2f(110))return 1;
    }
    return id==POW_ENERGY&&p->energy<i2f(35)?2:0;
}
typedef struct aa_objective {int room,object,wall,phase,cost;} aa_objective;
static unsigned char aa_dependency_visiting[MAX_WALLS];static int aa_dependency_budget;
static int aa_resolve_room(int room,int object,int wallno,int phase,int depth,aa_objective *out);
static int aa_resolve_gate(int gate,int depth,aa_objective *out){
    if(gate<0||gate>=Num_walls||depth>12||aa_dependency_visiting[gate]||--aa_dependency_budget<0)return 0;
    aa_dependency_visiting[gate]=1;wall *w=&Walls[gate];int found=0;aa_objective best={.cost=1000000},candidate;
    int missing=w->keys&~Players[Player_num].flags&14;
    if(missing)for(int i=0;i<=Highest_object_index;i++){
        object *o=&Objects[i];if(!aa_object_available(i)||o->type!=OBJ_POWERUP||o->id<POW_KEY_BLUE||o->id>POW_KEY_GOLD||!(missing&(2<<(o->id-POW_KEY_BLUE))))continue;
        if(aa_resolve_room(o->segnum,i,-1,1,depth+1,&candidate)&&candidate.cost<best.cost){best=candidate;found=1;}
    }
    for(int i=0;i<Num_walls;i++){
        wall *source=&Walls[i];if(source->trigger<0||source->trigger>=Num_triggers||aa_wall_seen[i]>GameTime64)continue;
        trigger *t=&Triggers[source->trigger];if(t->flags&TF_DISABLED)continue;
        if(t->type!=TT_OPEN_DOOR&&t->type!=TT_UNLOCK_DOOR&&t->type!=TT_OPEN_WALL&&t->type!=TT_ILLUSION_OFF)continue;
        if(!aa_trigger_links_gate(i,gate))continue;
        if(aa_trigger_needed(i)){
            if(aa_resolve_room(source->segnum,-1,i,4,depth+1,&candidate)&&candidate.cost<best.cost){best=candidate;found=1;}
        }else if(!(WALL_IS_DOORWAY(&Segments[source->segnum],source->sidenum)&WID_FLY_FLAG)&&!aa_switch_shootable(i)){
            /* Some triggers live on a sealed passage. Open that passage first,
             * instead of firing at its inert face or abandoning the puzzle. */
            if(aa_resolve_gate(i,depth+1,&candidate)&&candidate.cost<best.cost){best=candidate;found=1;}
        }
    }
    aa_dependency_visiting[gate]=0;if(found)*out=best;return found;
}
/* A switch behind a grate can be shot from the adjacent room even
 * though the ship cannot enter the recess.  Keep the switch's own
 * segment for aiming and impact checks. */
static int aa_switch_approach(int number){
    wall *w=&Walls[number];int room=w->segnum;
    if(aa_dist[room]>=0||!aa_switch_shootable(number))return room;
    int best=-1;
    for(int s=0;s<6;s++){
        int from=Segments[room].children[s];if(from<0)continue;
        for(int side=0;side<6;side++)if(Segments[from].children[side]==room){
            int type=WALL_IS_DOORWAY(&Segments[from],side);
            if(!(type&WID_RENDPAST_FLAG)||(type&WID_FLY_FLAG))continue;
            if(best<0||(aa_dist[from]>=0&&(aa_dist[best]<0||aa_dist[from]<aa_dist[best])))best=from;
        }
    }
    return best>=0?best:room;
}
static int aa_resolve_room(int room,int object,int wallno,int phase,int depth,aa_objective *out){
    if(room<0||room>Highest_segment_index||depth>12)return 0;
    if(phase==4&&wallno>=0)room=aa_switch_approach(wallno);
    if(aa_dist[room]>=0){*out=(aa_objective){room,object,wallno,phase,aa_dist[room]+depth*3};return 1;}
    return aa_resolve_gate(aa_gate_to(room),depth+1,out);
}
static void aa_mission_set(int room,int object,int wall,int phase){
    if(room!=aa_mission||object!=aa_mission_object||wall!=aa_mission_wall||phase!=aa_phase){aa_goal_changes++;aa_mission_since=GameTime64;}
    aa_mission=room;aa_mission_object=object;aa_mission_wall=wall;aa_phase=phase;
    if(object>=0)aa_mission_signature=Objects[object].signature;
}
#include "astra_guide.inc"
static void aa_plan(void){
    aa_graph();ag_update();player *p=&Players[Player_num];int current=ConsoleObject->segnum;
    /* The room being flown through and the ones opening off it have been looked over. */
    for(int i=0;i<=Highest_segment_index;i++)if(aa_dist[i]>=0&&aa_dist[i]<=2)aa_visit_time[i]=GameTime64;
    int valid=aa_mission>=0&&aa_dist[aa_mission]>=0;
    if(valid&&aa_phase==0&&aa_explore_defer[aa_mission]>GameTime64)valid=0;
    if(aa_mission_object>=0)valid=valid&&aa_object_available(aa_mission_object)&&Objects[aa_mission_object].signature==aa_mission_signature;
    /* A script can hide a key immediately after the mine is loaded while
     * keeping its slot, signature and item id. Revalidate its live type. */
    if(aa_phase==1&&valid)valid=aa_mission_object>=0&&Objects[aa_mission_object].type==OBJ_POWERUP&&
        Objects[aa_mission_object].segnum==aa_mission&&aa_pickup_need(p,&Objects[aa_mission_object],GameTime64)>0;
    if(aa_phase==4&&valid)valid=aa_trigger_needed(aa_mission_wall)&&aa_wall_seen[aa_mission_wall]<=GameTime64;
    if(aa_phase==AA_TIMED_CROSSING&&valid){
        if(current==aa_mission){
            aa_door_retry[aa_timed_wall]=GameTime64+i2f(90);
            aa_timed_crossings++;valid=0;
        }
        else if(aa_parent[aa_mission]!=aa_timed_from||GameTime64-aa_mission_since>i2f(6))valid=0;
    }
    if(aa_phase==0&&current==aa_mission){vms_vector c;compute_segment_center(&c,&Segments[current]);if(aa_len(&c,&ConsoleObject->pos)<9)valid=0;}
    if(aa_phase==0&&aa_arena&&valid&&aa_dist[aa_mission]<=1)valid=0;
    if(aa_phase==6&&p->energy>=i2f(95))valid=0;
    if(aa_phase==11&&(GameTime64-aa_boss_seen>i2f(8)||aa_boss_room<0))valid=0;
    if(aa_phase==5&&!Control_center_destroyed)valid=0;
    if(Control_center_destroyed&&aa_phase!=5)valid=0;
    int reactor=-1;
    if(!aa_arena&&!Control_center_destroyed)for(int i=0;i<=Highest_object_index;i++)if(aa_object_available(i)&&Objects[i].type==OBJ_CNTRLCEN&&aa_dist[Objects[i].segnum]>=0){
        if(reactor<0||aa_dist[Objects[i].segnum]<aa_dist[Objects[reactor].segnum])reactor=i;
    }
    /* Reachable reactor takes precedence over further exploration. Emergency
     * energy recovery is retained until recharged, rather than oscillating. */
    if(reactor>=0&&aa_phase!=3&&aa_phase!=6)valid=0;
    if(reactor<0&&aa_boss_room>=0&&GameTime64-aa_boss_seen<i2f(8)&&aa_phase==0)valid=0;
    if(!valid){
        ag.linked=0;
        int goal=-1,obj=-1,wallno=-1,phase=0;float best=1e20f;int gate=aa_arena||Control_center_destroyed?-1:aa_required_gate();
        if(Control_center_destroyed){
            for(int i=0;i<Num_walls;i++){
                wall *w=&Walls[i];if(w->trigger<0||w->trigger>=Num_triggers||aa_dist[w->segnum]<0)continue;
                trigger *t=&Triggers[w->trigger];if(t->flags&TF_DISABLED)continue;
                if(t->type!=TT_EXIT&&!(Current_level_num<0&&t->type==TT_SECRET_EXIT))continue;
                float cost=aa_dist[w->segnum];if(cost<best){best=cost;goal=w->segnum;wallno=i;phase=5;}
            }
        }else if(reactor>=0){goal=Objects[reactor].segnum;obj=reactor;phase=3;}
        if(goal<0&&!aa_arena&&!Control_center_destroyed&&aa_phase==4){
            goal=aa_open_passage(aa_mission_wall);
            if(goal>=0)phase=AA_TIMED_CROSSING;
        }
        if(goal<0&&!Control_center_destroyed){
            aa_objective step,chosen={.cost=1000000};aa_dependency_budget=64;memset(aa_dependency_visiting,0,sizeof aa_dependency_visiting);
            /* Resolve reactor -> required key -> its gate -> its switch as a
             * chain. Unrelated optional switches are not equivalent progress. */
            for(int i=0;i<=Highest_object_index;i++)if(!aa_arena&&aa_object_available(i)&&Objects[i].type==OBJ_CNTRLCEN){
                if(aa_resolve_room(Objects[i].segnum,i,-1,3,0,&step)&&step.cost<chosen.cost)chosen=step;
            }
            if(chosen.cost==1000000)for(int i=0;i<=Highest_object_index;i++){
                object *o=&Objects[i];if(!aa_object_available(i)||o->type!=OBJ_POWERUP||o->id<POW_KEY_BLUE||o->id>POW_KEY_GOLD||!aa_pickup_need(p,o,GameTime64))continue;
                if(aa_resolve_room(o->segnum,i,-1,1,0,&step)&&step.cost<chosen.cost)chosen=step;
            }
            if(chosen.cost<1000000){ag.linked=1;goal=chosen.room;obj=chosen.object;wallno=chosen.wall;phase=chosen.phase;}
        }
        if(goal<0&&!Control_center_destroyed){
            /* Keys and useful switch links unlock new portions of the mine.
             * Enemy locations are never consulted by this route planner. */
            for(int i=0;i<=Highest_object_index;i++){
                object *o=&Objects[i];if(!aa_object_available(i)||o->type!=OBJ_POWERUP||o->id<POW_KEY_BLUE||o->id>POW_KEY_GOLD||!aa_pickup_need(p,o,GameTime64)||aa_dist[o->segnum]<0)continue;
                float cost=aa_dist[o->segnum]+aa_len(&o->pos,&ConsoleObject->pos)*.01f;
                if(gate>=0&&(Walls[gate].keys&(2<<(o->id-POW_KEY_BLUE))))cost-=1000;
                if(cost<best){best=cost;goal=o->segnum;obj=i;phase=1;}
            }
            for(int i=0;i<Num_walls;i++)if(aa_wall_seen[i]<=GameTime64&&aa_trigger_needed(i)){
                int approach=aa_switch_approach(i);if(aa_dist[approach]<0)continue;
                if(aa_recent_door(i)&&(gate<0||!aa_trigger_links_gate(i,gate)))continue;
                float cost=aa_dist[approach]+2;
                if(!aa_trigger_links_gate(i,gate))cost+=100;
                if(cost<best){best=cost;goal=approach;obj=-1;wallno=i;phase=4;}
            }
        }
        if(goal<0&&!Control_center_destroyed&&aa_boss_room>=0&&GameTime64-aa_boss_seen<i2f(8)&&aa_dist[aa_boss_room]>=0){goal=aa_boss_room;phase=11;}
        /* After a campaign respawn, retrace the flight to the last known
         * room before looking for optional side passages near the start.
         * Only try once, and only if no actual objective takes precedence. */
        if(aa_return_room>=0){
            if(goal<0&&!Control_center_destroyed&&aa_dist[aa_return_room]>2&&aa_explore_defer[aa_return_room]<=GameTime64)
                goal=aa_return_room;
            aa_return_room=-1;
        }
        if(goal<0){
            /* Nothing in particular to do: explore, or in an arena patrol.
             * The old rule took the nearest room least often visited. Once an
             * arena had been seen that was nearly always the room next door,
             * so the pilot flew one room, picked again, and as often as not
             * came straight back: a change of direction every few seconds.
             * An arena patrol now goes for the part of the mine left longest
             * unwatched, a good ten rooms off where there is one, and both it and campaign
             * exploring prefer a way that leads on from the present heading
             * over one that doubles back. */
            best=-1;
            for(int i=0;i<=Highest_segment_index;i++)if(aa_dist[i]>=0&&i!=current&&aa_explore_defer[i]<=GameTime64){
                float score=(aa_visits[i]?1.f/(1+aa_visits[i]):100.f)/(1+aa_dist[i]*.15f);
                /* Choose a stretch to explore rather than stopping at the
                 * centre of every tiny cell or doubling back for a niche. */
                if(!aa_arena&&!aa_visits[i]&&aa_dist[i]<=16){
                    int exits=0;
                    for(int s=0;s<6;s++)if(Segments[i].children[s]>=0&&
                        !aa_visits[Segments[i].children[s]]&&aa_pass(i,s))exits++;
                    vms_vector end;compute_segment_center(&end,&Segments[i]);
                    float reach=fminf(1,aa_len(&end,&ConsoleObject->pos)/95.f);
                    score*=(.64f+.14f*min(9,aa_dist[i]))*(.84f+.09f*min(exits,3))*(.56f+.44f*reach);
                    if(!aa_visit_time[i])score*=1.45f;
                }
                if(aa_arena){
                    float unwatched=aa_visit_time[i]?fminf(60,(float)((GameTime64-aa_visit_time[i])/F1_0)):75;
                    score=(1+unwatched)*fminf(1,aa_dist[i]/10.f);
                }
                int step=i,guard=0;while(aa_parent[step]>=0&&aa_parent[step]!=current&&guard++<MAX_SEGMENTS)step=aa_parent[step];
                vms_vector way;compute_segment_center(&way,&Segments[step]);vm_vec_sub2(&way,&ConsoleObject->pos);vm_vec_normalize(&way);
                score*=1+(aa_arena?.6f:.35f)*f2fl(vm_vec_dot(&way,&ConsoleObject->orient.fvec));
                if(score>best){best=score;goal=i;obj=wallno=-1;phase=0;}
            }
        }
        if(goal<0&&!aa_arena){
            goal=aa_way_out(current);
            if(goal>=0){aa_explore_defer[goal]=0;phase=0;obj=wallno=-1;}
        }
        aa_mission_set(goal,obj,wallno,phase);
    }
    if(!Control_center_destroyed&&p->energy<i2f(18)&&aa_phase!=6){
        int fuel=-1;for(int i=0;i<=Highest_segment_index;i++)if(aa_dist[i]>=0&&Segment2s[i].special==SEGMENT_IS_FUELCEN&&(fuel<0||aa_dist[i]<aa_dist[fuel]))fuel=i;
        if(fuel>=0)aa_mission_set(fuel,-1,-1,6);
    }
    if(ag_plan()){aa_resupply=0;return;}
    int previous=aa_object;aa_goal=aa_mission;aa_object=aa_phase==1?aa_mission_object:-1;aa_wall=aa_mission_wall;
    aa_mode=aa_phase==6?9:aa_phase==3?10:aa_phase;
    /* Optional supplies are short, local stops; they cannot replace the
     * mission repeatedly or lure the pilot back to a full death-drop pile. */
    int last_resupply=aa_resupply;aa_resupply=0;
    if(!Control_center_destroyed&&aa_phase!=6&&aa_phase!=AA_TIMED_CROSSING){
        int supply=-1;float best=0;
        if(!aa_arena&&(p->shields<i2f(85)||p->energy<i2f(35))){
            for(int i=0;i<=Highest_object_index;i++){
                object *o=&Objects[i];
                if(!aa_object_available(i)||o->type!=OBJ_POWERUP||aa_item_seen[i]!=o->signature||
                   aa_dist[o->segnum]<0||aa_dist[o->segnum]>3)continue;
                int need=aa_urgent_supply(p,o->id);
                if(!need||!aa_pickup_need(p,o,GameTime64))continue;
                float distance=aa_len(&o->pos,&ConsoleObject->pos);
                if(distance>78)continue;
                float value=need*45-distance-aa_dist[o->segnum]*9+(i==previous?18:0);
                if(value>best){best=value;supply=i;}
            }
        }
        if(supply>=0){
            aa_resupply=1;if(!last_resupply||supply!=previous)aa_rescues++;
        }else if(GameTime64<aa_supply_until&&aa_object_available(previous)&&Objects[previous].type==OBJ_POWERUP&&aa_pickup_need(p,&Objects[previous],GameTime64)>0&&aa_dist[Objects[previous].segnum]>=0)supply=previous;
        else if(GameTime64>=aa_supply_next){
            for(int i=0;i<=Highest_object_index;i++){
                object *o=&Objects[i];if(!aa_object_available(i)||o->type!=OBJ_POWERUP||aa_item_seen[i]!=o->signature||aa_dist[o->segnum]<0||aa_dist[o->segnum]>1)continue;
                float need=aa_pickup_need(p,o,GameTime64),distance=aa_len(&o->pos,&ConsoleObject->pos);
                if(need<=0||distance>65)continue;
                /* Spare ammunition and the like are taken when they lie ahead.
                 * Leaving the route for them and coming back to it was two
                 * changes of direction for very little. */
                vms_vector bearing;vm_vec_normalized_dir(&bearing,&o->pos,&ConsoleObject->pos);
                if(need<100&&distance>12&&vm_vec_dot(&bearing,&ConsoleObject->orient.fvec)<fl2f(.75f))continue;
                float score=need/(1+distance*.06f);if(score>best){best=score;supply=i;}
            }
            if(supply>=0){aa_supply_until=GameTime64+i2f(8);aa_supply_next=GameTime64+i2f(16);}
        }
        if(supply>=0){aa_goal=Objects[supply].segnum;aa_object=supply;aa_wall=-1;aa_mode=1;}
    }
    aa_route_mode=aa_mode;aa_next=GameTime64+F1_0/2;
}
/* A short, hull-checked flight line rounds open portal bends. Rebuild at 4 Hz,
 * not every frame; pursuit and the curvature speed limit use the same line. */
#define AA_LINE_POINTS 36
static vms_vector aa_line[AA_LINE_POINTS];
static int aa_line_count,aa_line_room=-1,aa_line_goal=-1,aa_line_builds,aa_line_rounds,aa_line_active,aa_line_cruising;
static fix64 aa_line_next;
static float aa_line_limit=52,aa_line_distance,aa_straight;
static vms_vector aa_lerp(vms_vector a,vms_vector b,float t){
    vms_vector d;vm_vec_sub(&d,&b,&a);vm_vec_scale_add2(&a,&d,fl2f(t));return a;
}
static void aa_line_append(vms_vector point){
    if(aa_line_count<AA_LINE_POINTS&&(!aa_line_count||aa_len(&point,&aa_line[aa_line_count-1])>.5f))aa_line[aa_line_count++]=point;
}
static int aa_line_clear(vms_vector *points,int count){
    int room=ConsoleObject->segnum;
    for(int i=1;i<count;i++){
        if(!aa_hull_path(&points[i-1],room,&points[i],ConsoleObject->size))return 0;
        room=find_point_seg(&points[i],room);if(room<0)return 0;
    }
    return count>1;
}
static int aa_route_pulls;
/* Off unless Module.routePull is true: in a 20-phase hands-free comparison (Counterstrike 1, alternating every
 * 26 s) it was not shown to reduce turning (ship 615 vs 538 degrees per phase, chase picture 386 vs 444). */
static int aa_route_pull(void){static int on,calls;if(calls++%30==0)on=EM_ASM_INT(return Module.routePull===true?1:0);if(calls%20==1)EM_ASM(Module.routePulls=$0;,aa_route_pulls);return on;}
static void aa_line_build(void){
    aa_line_builds++;aa_line_count=0;aa_line_next=GameTime64+F1_0/4;
    int seg=ConsoleObject->segnum;aa_line_room=seg;aa_line_goal=aa_goal;
    if(aa_goal<0||aa_goal==seg)return;
    int path[MAX_SEGMENTS],count=0,at=aa_goal;
    while(at>=0&&at!=seg&&count<MAX_SEGMENTS){path[count++]=at;at=aa_parent[at];}
    if(at!=seg||!count)return;
    vms_vector nodes[8];int n=1,from=seg;nodes[0]=ConsoleObject->pos;
    for(int p=count-1;p>=0&&n<(aa_arena?5:7);p--){
        int next=path[p],side=-1;for(int j=0;j<6;j++)if(Segments[from].children[j]==next){side=j;break;}
        if(side<0||aa_forbidden_portal(from,side)||!(WALL_IS_DOORWAY(&Segments[from],side)&WID_FLY_FLAG))break;
        compute_center_point_on_side(&nodes[n],&Segments[from],side);
        if(aa_len(&nodes[n],&nodes[0])>(aa_arena?145:195))break;
        n++;from=next;
    }
    if(n<2)return;
    compute_segment_center(&nodes[n++],&Segments[from]);
    /* pyre114: pull the route straight past doorway centres it can skip with room to spare (two and a
     * half hull radii), and round the remaining corners more widely, so the ship stops weaving through
     * the middle of every doorway. The exact centre route below still takes over if this one is blocked. */
    int pulled=aa_route_pull();
    if(pulled){
        vms_vector keep[8];int m=0,i=0,room=ConsoleObject->segnum;keep[m++]=nodes[0];fix margin=fixmul(ConsoleObject->size,fl2f(2.5f));
        while(i<n-1&&room>=0){int j=n-1;while(j>i+1&&!aa_hull_path(&nodes[i],room,&nodes[j],margin))j--;room=find_point_seg(&nodes[j],room);keep[m++]=nodes[j];i=j;}
        if(room>=0&&m>=2){if(m<n)aa_route_pulls++;memcpy(nodes,keep,m*sizeof *nodes);n=m;}
    }
    aa_line_append(nodes[0]);
    for(int i=1;i<n-1;i++){
        float before=aa_len(&nodes[i-1],&nodes[i]),after=aa_len(&nodes[i],&nodes[i+1]);
        float cut=pulled?fminf(18,fminf(before,after)*.40f):fminf(12,fminf(before,after)*.30f);
        if(cut<1){aa_line_append(nodes[i]);continue;}
        vms_vector entry=aa_lerp(nodes[i],nodes[i-1],cut/before),leave=aa_lerp(nodes[i],nodes[i+1],cut/after);
        aa_line_append(entry);
        for(int k=1;k<=(pulled?4:3);k++){
            float t=k/(pulled?4.f:3.f);vms_vector a=aa_lerp(entry,nodes[i],t),b=aa_lerp(nodes[i],leave,t);
            aa_line_append(aa_lerp(a,b,t));
        }
    }
    aa_line_append(nodes[n-1]);
    if(aa_line_clear(aa_line,aa_line_count)){aa_line_rounds++;return;}
    /* Narrow or irregular portals retain the exact center route. If even that
     * cannot fit, use the existing ledge/door approach and recovery planner. */
    aa_line_count=0;for(int i=0;i<n;i++)aa_line_append(nodes[i]);
    if(!aa_line_clear(aa_line,aa_line_count))aa_line_count=0;
}
static float aa_bend_speed(vms_vector a,vms_vector b,vms_vector c){
    vms_vector incoming,outgoing;float x=f2fl(vm_vec_normalized_dir(&incoming,&b,&a)),y=f2fl(vm_vec_normalized_dir(&outgoing,&c,&b));
    float dot=aa_clamp(f2fl(vm_vec_dot(&incoming,&outgoing)),-1,1);
    /* Collinear samples one unit apart are still a straight. A short
     * subdivision at a portal must not force the ship to brake there. */
    if(!aa_arena&&dot>.998f)return 76;
    float radius=fminf(x,y)/fmaxf(.04f,2*sinf(acosf(dot)*.5f));
    return aa_arena?aa_clamp(sqrtf(24*radius),12,52):aa_clamp(sqrtf(81*radius),21,76);
}
static int aa_flight_line(vms_vector *target){
    if(aa_line_room!=ConsoleObject->segnum||aa_line_goal!=aa_goal||GameTime64>=aa_line_next)aa_line_build();
    if(aa_line_count<2)return 0;
    /* Project onto the nearest forward portion; never jump to a distant loop. */
    float best=1e9f;int first=0;vms_vector start=aa_line[0];
    for(int i=0;i<aa_line_count-1&&i<7;i++){
        vms_vector d,o;vm_vec_sub(&d,&aa_line[i+1],&aa_line[i]);vm_vec_sub(&o,&ConsoleObject->pos,&aa_line[i]);
        float length=f2fl(vm_vec_normalize(&d)),t=aa_clamp(f2fl(vm_vec_dot(&o,&d)),0,length);
        vms_vector p;vm_vec_scale_add(&p,&aa_line[i],&d,fl2f(t));float distance=aa_len(&p,&ConsoleObject->pos);
        if(distance<best){best=distance;first=i;start=p;}
    }
    if(best>12){aa_line_next=0;return 0;}
    float velocity=f2fl(vm_vec_mag(&ConsoleObject->mtype.phys_info.velocity));
    float look=aa_arena?aa_clamp(10+velocity*.42f,12,31):aa_clamp(13+velocity*.46f,15,41),walk=0;
    aa_line_limit=aa_arena?52:76;aa_straight=0;
    int straight=1;
    vms_vector from=start,pursuit=aa_line[aa_line_count-1];int picked=0;
    for(int i=first+1;i<aa_line_count;i++){
        float length=aa_len(&from,&aa_line[i]);
        if(!picked&&walk+length>=look){pursuit=aa_lerp(from,aa_line[i],(look-walk)/fmaxf(.01f,length));picked=1;}
        walk+=length;
        if(i<aa_line_count-1){
            float corner=aa_bend_speed(aa_line[i-1],aa_line[i],aa_line[i+1]);
            aa_line_limit=fminf(aa_line_limit,sqrtf(corner*corner+(aa_arena?48:153)*fmaxf(0,walk-5)));
        }
        /* Pursuit steers at a nearby point. Measure the actual clear run
         * along the nose separately, stopping at the first bend or door. */
        if(!aa_arena&&straight){
            vms_vector offset;vm_vec_sub(&offset,&aa_line[i],&ConsoleObject->pos);
            fix ahead=vm_vec_dot(&offset,&ConsoleObject->orient.fvec);
            vm_vec_scale_add2(&offset,&ConsoleObject->orient.fvec,-ahead);
            if(ahead<-i2f(2)||vm_vec_mag(&offset)>i2f(7)+max(0,ahead)/9)straight=0;
            else aa_straight=fmaxf(aa_straight,f2fl(ahead));
        }
        from=aa_line[i];
    }
    if(!aa_visible(&pursuit,ConsoleObject->size)){
        int found=0;
        for(int i=first+1;i<aa_line_count;i++){
            if(aa_len(&ConsoleObject->pos,&aa_line[i])>look+5)break;
            if(!aa_visible(&aa_line[i],ConsoleObject->size))break;
            pursuit=aa_line[i];found=1;
        }
        if(!found){aa_line_next=0;return 0;}
    }
    aa_line_distance=walk;*target=pursuit;return 1;
}

/* Cruising gaze. The nose holds a heading and turns only when it has to.
 * The first version looked at a mark a fixed way along the route. That is
 * right in a bend and wrong everywhere else: every supply the ship went for
 * dragged the nose a few degrees toward it and back, about once every two
 * seconds in an arena. Now the heading is held while the mark stays inside a
 * cone that widens as the mark gets nearer (a nearby supply is collected by
 * sliding over it), it drifts slowly toward a distant mark, and it is given
 * up at once for a real change of course or when it has come to face a wall
 * close by while the route lies in the open. */
static vms_vector aa_up;static int aa_up_ready;
static float aa_view_depth(vms_vector direction);
static vms_vector aa_look;static fix64 aa_look_time,aa_look_check;static int aa_look_turning,aa_look_turns,aa_look_item;
static vms_vector aa_flat(vms_vector direction){
    if(!aa_up_ready)return direction;
    vms_vector flat=direction;vm_vec_scale_add2(&flat,&aa_up,-vm_vec_dot(&flat,&aa_up));
    return vm_vec_normalize(&flat)<F1_0/5?direction:flat;
}
/* The furthest room on the planned route that can be seen from here. A route
 * threads the middle of every doorway, so its first few lengths zigzag even
 * where the way ahead is plainly straight on; steering the eyes by those
 * swung the nose from side to side through every chicane. Looking at the
 * furthest visible part of the route keeps the nose on where the ship will
 * be in a few seconds, and a real corner shows up as that point moving round
 * it. A new point has to be seen twice running before it is taken, so one
 * that flickers at the edge of a doorway cannot wag the nose. */
static int aa_far_room=-1,aa_far_candidate=-1,aa_far_from=-1,aa_far_goal=-2;
static fix64 aa_far_next;
static int aa_far_point(vms_vector *mark){
    object *ship=ConsoleObject;int seg=ship->segnum;
    if(aa_goal<0||aa_goal==seg||aa_dist[aa_goal]<0){aa_far_room=aa_far_candidate=-1;return 0;}
    if(aa_far_goal!=aa_goal){aa_far_room=aa_far_candidate=-1;aa_far_goal=aa_goal;aa_far_next=0;}
    if(GameTime64>=aa_far_next||GameTime64<aa_far_next-F1_0||aa_far_from!=seg){
        aa_far_next=GameTime64+F1_0/5;aa_far_from=seg;
        int path[MAX_SEGMENTS],count=0,at=aa_goal;
        while(at>=0&&at!=seg&&count<MAX_SEGMENTS){path[count++]=at;at=aa_parent[at];}
        int best=-1,held=0,misses=0;
        if(at==seg)for(int q=count-1,n=0;q>=0&&n<12;q--,n++){
            vms_vector c;compute_segment_center(&c,&Segments[path[q]]);
            float d=aa_len(&c,&ship->pos);if(d>140)break;
            if(d<18)continue;
            if(aa_visible(&c,0)){best=path[q];misses=0;if(path[q]==aa_far_room)held=1;}
            else if(++misses>=3)break;
        }
        if(best!=aa_far_room&&(best==aa_far_candidate||!held))aa_far_room=best;
        aa_far_candidate=best;
    }
    if(aa_far_room<0)return 0;
    compute_segment_center(mark,&Segments[aa_far_room]);return 1;
}
static vms_vector aa_route_gaze(vms_vector target){
    object *ship=ConsoleObject;vms_vector mark=target;
    if(aa_line_active&&aa_line_count>1){
        /* A fixed distance further along the line than the steering point,
         * interpolated between its corners so the mark glides rather than
         * hopping from corner to corner, and never past a corner out of sight. */
        float base=aa_len(&target,&ship->pos),walk=0;vms_vector from=target;
        for(int i=0;i<aa_line_count;i++){
            if(aa_len(&aa_line[i],&ship->pos)<=base)continue;
            if(!aa_visible(&aa_line[i],0))break;
            float length=aa_len(&from,&aa_line[i]);
            if(walk+length>=28){mark=aa_lerp(from,aa_line[i],(28-walk)/fmaxf(.01f,length));break;}
            walk+=length;from=mark=aa_line[i];
        }
    }
    {vms_vector far;if(aa_far_point(&far))mark=far;}
    /* Coming back from a fight or a door, start from the heading we have. */
    if(GameTime64-aa_look_time>F1_0/3||GameTime64<aa_look_time){aa_look=ship->orient.fvec;aa_look_turning=0;aa_look_check=0;}
    aa_look_time=GameTime64;
    vms_vector toward;float reach=f2fl(vm_vec_normalized_dir(&toward,&mark,&ship->pos));
    if(aa_up_ready&&abs(vm_vec_dot(&toward,&aa_up))>fl2f(.7f)){
        /* A shaft. A mark nearly overhead has no compass bearing worth the
         * name, and turning to whichever one it happened to have swung the
         * nose right round on the way up and back again at the top. Keep the
         * heading the ship arrived with, tilt it toward a long climb or drop,
         * and fly a short one on thrust alone. */
        if(reach>=30){
            vms_vector held=aa_flat(aa_look);fix rise=vm_vec_dot(&toward,&aa_up)>0?fl2f(.64f):-fl2f(.64f);
            vm_vec_copy_scale(&aa_look,&held,fl2f(.77f));vm_vec_scale_add2(&aa_look,&aa_up,rise);vm_vec_normalize(&aa_look);
            aa_look_turning=0;
        }
    }else if(aa_look_item&&reach<40){
        /* The last few lengths to a supply are a slide, whichever side it is
         * on. Following it with the nose swung the view round as it went by. */
        aa_look_turning=0;
    }else if(reach>=10){
        vms_vector level=aa_flat(toward),held=aa_flat(aa_look);
        float off=acosf(aa_clamp(f2fl(vm_vec_dot(&level,&held)),-1,1))*57.29578f;
        if(!aa_look_turning){
            if(off>aa_clamp(16+(48-reach)*1.6f,16,60)){aa_look_turning=1;aa_look_turns++;}
            else if(off>10&&GameTime64>=aa_look_check){
                aa_look_check=GameTime64+F1_0/4;float ahead=aa_view_depth(held);
                if(ahead<22&&aa_view_depth(level)>ahead+15){aa_look_turning=1;aa_look_turns++;}
            }
            if(!aa_look_turning&&reach>30){
                vms_vector change;vm_vec_sub(&change,&toward,&aa_look);
                vm_vec_scale_add2(&aa_look,&change,fl2f(1-expf(-f2fl(FrameTime)/1.5f)));
                if(vm_vec_normalize(&aa_look)<F1_0/10)aa_look=toward;
            }
        }
        if(aa_look_turning){
            /* Follow the mark until the nose has arrived, so a long bend is
             * one continuous turn, then hold again. */
            if(reach>=18)aa_look=toward;
            vms_vector nose=aa_flat(ship->orient.fvec),settled=aa_flat(aa_look);
            if(vm_vec_dot(&settled,&nose)>fl2f(.9945f))aa_look_turning=0;
        }
    }
    vms_vector gaze;vm_vec_scale_add(&gaze,&ship->pos,&aa_look,i2f(40));
    return gaze;
}
/* Share of cruise speed allowed on the present heading: all of it with the
 * nose within about 45 degrees of the course, a crawl when side-on or facing
 * away. The ship turns and then goes, instead of setting off sideways or
 * backwards and bringing the nose round afterwards. Compared over the horizon,
 * so a climb or drop in a shaft, flown with the nose level, is not slowed. */
static float aa_heading_share(vms_vector course){
    if(!aa_up_ready)return 1;
    vms_vector flat=course,nose=ConsoleObject->orient.fvec;
    vm_vec_scale_add2(&flat,&aa_up,-vm_vec_dot(&flat,&aa_up));vm_vec_scale_add2(&nose,&aa_up,-vm_vec_dot(&nose,&aa_up));
    if(vm_vec_normalize(&flat)<F1_0*2/5||vm_vec_normalize(&nose)<F1_0/5)return 1;
    float share=(f2fl(vm_vec_dot(&flat,&nose))+.15f)/.85f;
    /* A six-axis ship can keep accelerating through the exit while its
     * pilot looks across the room. Retain a margin for a full reversal. */
    return aa_clamp(share,aa_arena?.2f:.83f,1);
}
static float aa_command_velocity[3],aa_command_accel[3],aa_fly_through;
static int aa_motion_ready;
static vms_vector aa_cruise;
static fix64 aa_avoid_next;
/* Same acceleration-limited world-space controller as the other AI pilots.
 * Only thrust inputs change; collision, mass, drag and maximum thrust stay native. */
static void aa_velocity_control(object *ship,float command[3],float accel[3],vms_vector desired){
    float values[3]={f2fl(desired.x),f2fl(desired.y),f2fl(desired.z)},dt=aa_clamp(f2fl(FrameTime),0,.05f);
    int quick=command==aa_command_velocity&&!aa_arena;
    for(int i=0;i<3;i++)aa_follow(&command[i],&accel[i],values[i],quick?15:8,quick?123:45,quick?940:220,dt);
    desired=(vms_vector){fl2f(command[0]),fl2f(command[1]),fl2f(command[2])};
    float speed=f2fl(vm_vec_mag(&desired));
    if(speed>1){
        vms_vector direction=desired,end;vm_vec_normalize(&direction);vm_vec_scale_add(&end,&ship->pos,&direction,fl2f(8+speed*speed/90));
        fvi_query q={&ship->pos,&end,ship->segnum,ship->size,ship-Objects,NULL,0};fvi_info hit;
        if(find_vector_intersection(&q,&hit)==HIT_WALL&&aa_len(&ship->pos,&hit.hit_pnt)<5){
            fix into=vm_vec_dot(&desired,&hit.hit_wallnorm);
            if(into<0)vm_vec_scale_add2(&desired,&hit.hit_wallnorm,-into);
            command[0]=f2fl(desired.x);command[1]=f2fl(desired.y);command[2]=f2fl(desired.z);
        }
    }
    vms_vector axes[3]={ship->orient.rvec,ship->orient.uvec,ship->orient.fvec};
    fix *outputs[3]={&Controls.sideways_thrust_time,&Controls.vertical_thrust_time,&Controls.forward_thrust_time};
    for(int i=0;i<3;i++){
        float goal=f2fl(vm_vec_dot(&desired,&axes[i])),velocity=f2fl(vm_vec_dot(&ship->mtype.phys_info.velocity,&axes[i]));
        float drag=f2fl(ship->mtype.phys_info.drag),mass=f2fl(ship->mtype.phys_info.mass);
        float hold=goal*mass*drag/fmaxf(.01f,(1-drag)*f2fl(Player_ship->max_thrust));
        *outputs[i]=fl2f(aa_clamp(hold+(goal-velocity)*(quick?.15f:.12f),-1,1)*f2fl(FrameTime));
    }
}
static float aa_travel_clearance(vms_vector direction,float range,fvi_info *result){
    if(vm_vec_normalize(&direction)<F1_0/100)return 0;
    vms_vector end;vm_vec_scale_add(&end,&ConsoleObject->pos,&direction,fl2f(range));
    fvi_query q={&ConsoleObject->pos,&end,ConsoleObject->segnum,ConsoleObject->size,ConsoleObject-Objects,NULL,0};fvi_info hit;
    int kind=find_vector_intersection(&q,&hit);if(result)*result=hit;
    return kind==HIT_NONE?range:kind==HIT_BAD_P0?0:aa_len(&ConsoleObject->pos,&hit.hit_pnt);
}
static int aa_sliding,aa_slide_count;
static float aa_drive_intent;
static vms_vector aa_slide_heading;
static fix64 aa_slide_until;
static int aa_slide_goal=-2;
static void aa_move(vms_vector target,float speed){
    object *ship=ConsoleObject;vms_vector delta;vm_vec_sub(&delta,&target,&ship->pos);
    float distance=f2fl(vm_vec_mag(&delta));if(distance>.01f)vm_vec_normalize(&delta);
    if(!aa_motion_ready){
        aa_command_velocity[0]=f2fl(ship->mtype.phys_info.velocity.x);aa_command_velocity[1]=f2fl(ship->mtype.phys_info.velocity.y);aa_command_velocity[2]=f2fl(ship->mtype.phys_info.velocity.z);
        memset(aa_command_accel,0,sizeof aa_command_accel);aa_cruise=ship->orient.fvec;aa_avoid_next=0;aa_motion_ready=1;
    }
    /* A supply is collected in passing; only a place to stop is braked for. */
    float remaining=(aa_line_cruising?aa_line_distance:distance)+aa_fly_through;
    float desired=fminf(fabsf(speed),sqrtf((aa_arena?65:165)*fmaxf(0,remaining-.65f)));
    /* Damp sideways drift on the last few metres of a short approach.
     * A through route or pickup should still carry speed across the line. */
    if(!aa_arena&&speed>0&&remaining<10&&!aa_fly_through&&!aa_line_cruising)
        desired=fminf(desired,distance*3.f);
    if(speed<0)vm_vec_scale(&delta,-F1_0);
    /* Translation remains independent of gaze, including broad turns and
     * side pickups. Slow for geometry, not because the camera looks elsewhere. */
    float look=aa_arena?aa_clamp(12+desired*.3f+desired*desired/100,14,55):
                        aa_clamp(7+desired*.17f+desired*desired/162,10,61);
    /* If the chosen waypoint is attainable, a wall beyond it isn't a
     * reason to turn away from the doorway or the pickup in front of it. */
    if(!aa_arena&&speed>0&&distance<look&&aa_visible(&target,ship->size))
        look=fminf(look,distance+1);
    fvi_info obstruction;float clearance=aa_travel_clearance(delta,look,&obstruction);
    if(clearance<look-1&&GameTime64<aa_avoid_next){
        float held=aa_travel_clearance(aa_cruise,look,NULL);
        if(held>clearance+2){delta=aa_cruise;clearance=held;}
    }else if(clearance<look-1&&desired>1){
        aa_avoid_next=GameTime64+F1_0/5;vms_vector best=delta;float quality=-1e9f;
        for(int candidate=0;candidate<9;candidate++){
            vms_vector d=delta;
            if(candidate==0){if(obstruction.hit_type!=HIT_WALL)continue;vm_vec_scale_add2(&d,&obstruction.hit_wallnorm,-vm_vec_dot(&d,&obstruction.hit_wallnorm));}
            else if(candidate==1)d=aa_cruise;
            else if(candidate==2){vms_vector center;compute_segment_center(&center,&Segments[ship->segnum]);vm_vec_normalized_dir(&d,&center,&ship->pos);}
            else {int side=candidate-3;if(Segments[ship->segnum].children[side]<0||aa_forbidden_portal(ship->segnum,side)||!(WALL_IS_DOORWAY(&Segments[ship->segnum],side)&WID_FLY_FLAG))continue;vms_vector portal;compute_center_point_on_side(&portal,&Segments[ship->segnum],side);vm_vec_normalized_dir(&d,&portal,&ship->pos);}
            if(vm_vec_normalize(&d)<F1_0/100)continue;
            float space=aa_travel_clearance(d,look,NULL),score=space+f2fl(vm_vec_dot(&d,&delta))*16+f2fl(vm_vec_dot(&d,&aa_cruise))*5;
            if(space>6&&score>quality){quality=score;best=d;}
        }
        if(quality>-1e8f){delta=best;clearance=aa_travel_clearance(delta,look,NULL);}
    }
    aa_cruise=delta;
    desired=fminf(desired,sqrtf((aa_arena?70:165)*fmaxf(0,clearance-(aa_arena?1.5f:.65f))));
    aa_drive_intent=desired;
    vms_vector velocity;vm_vec_copy_scale(&velocity,&delta,fl2f(desired));
    aa_velocity_control(ship,aa_command_velocity,aa_command_accel,velocity);
}
/* Aim and level through the original rotational thrust controls. Rates are
 * turns/second in D2; angular errors below are radians. */
static vms_vector aa_watch_point,aa_last_foe,aa_target_velocity,aa_commit_point;
static int aa_film_cruise;
static fix64 aa_commit_time,aa_lock_seen;static int aa_commit_live,aa_commit_object,aa_commit_signature,aa_commit_turns;
static int aa_last_kills,aa_watch_count,aa_switches,aa_last_target=-1;
static fix64 aa_watch_until,aa_target_since,aa_weapon_changed;
static float aa_roll_error,aa_aim_error,aa_turn_side=1;
static float aa_view_depth(vms_vector direction);
static int aa_arc_active,aa_arc_room=-1,aa_arc_plans,aa_open_turns;
static fix64 aa_arc_until;
static vms_vector aa_arc_goal;
static float aa_arc_left,aa_arc_right;
/* Score the view throughout a turn, not just its destination. Rays inspect
 * mine geometry only; they never discover unrendered robots or projectiles. */
static float aa_arc_score(float angle,float rise){
    object *ship=ConsoleObject;float total=0,nearest=100;
    for(int n=1;n<=5;n++){
        float t=n/6.f,a=angle*t;vms_vector d;
        vm_vec_copy_scale(&d,&ship->orient.fvec,fl2f(cosf(a)));
        vm_vec_scale_add2(&d,&ship->orient.rvec,fl2f(sinf(a)));
        vm_vec_scale_add2(&d,&ship->orient.uvec,fl2f(rise*t));
        float depth=aa_view_depth(d);nearest=fminf(nearest,depth);total+=fminf(depth,65);
    }
    /* A small view fan rejects a narrow slit that looks open down one ray. */
    for(int sign=-1;sign<=1;sign+=2){
        float a=angle*.5f+sign*.18f;vms_vector d;
        vm_vec_copy_scale(&d,&ship->orient.fvec,fl2f(cosf(a)));vm_vec_scale_add2(&d,&ship->orient.rvec,fl2f(sinf(a)));
        nearest=fminf(nearest,aa_view_depth(d));
    }
    return total/5+fminf(nearest,40)*.65f-fabsf(angle)*7;
}
static float aa_open_turn(float yaw,float rise,vms_vector goal){
    object *ship=ConsoleObject;float forward=f2fl(vm_vec_dot(&goal,&ship->orient.fvec));
    /* Near-vertical goals have no useful yaw bearing until pitch catches up. */
    if(fabsf(rise)>.94f){aa_arc_active=0;return 0;}
    if(aa_arc_active&&(forward>.76f||GameTime64>=aa_arc_until||aa_arc_room!=ship->segnum||vm_vec_dot(&goal,&aa_arc_goal)<fl2f(.68f)))aa_arc_active=0;
    if(!aa_arc_active&&fabsf(yaw)>1.80f){
        float left=yaw<0?yaw:yaw-6.2831853f,right=yaw>0?yaw:yaw+6.2831853f;
        aa_arc_left=aa_arc_score(left,rise);aa_arc_right=aa_arc_score(right,rise);
        int shorter=yaw<0?-1:1;
        aa_arc_active=fabsf(aa_arc_right-aa_arc_left)>9?(aa_arc_right>aa_arc_left?1:-1):shorter;
        if(aa_arc_active!=shorter)aa_open_turns++;
        aa_turn_side=aa_arc_active;aa_arc_room=ship->segnum;aa_arc_goal=goal;aa_arc_until=GameTime64+i2f(6);aa_arc_plans++;
    }
    /* Commit through the ambiguous rear bearing; otherwise tiny goal changes
     * repeatedly reverse the turn. Release early enough to brake normally. */
    if(aa_arc_active>0&&yaw<0)yaw+=6.2831853f;
    if(aa_arc_active<0&&yaw>0)yaw-=6.2831853f;
    return yaw;
}
static float aa_rotation_control(float error,float rate,float limit,float feedforward,int axis,int focus){
    float smooth=EM_ASM_DOUBLE(return Math.max(0,Math.min(1,Module.comfort?.smooth||0)));
    /* Cruise, combat and deliberate aim (doors, switches, searching). Each gain
     * times its follower lag (2/omega) stays under a quarter, so the nose
     * settles onto its mark from one side instead of crossing and returning.
     * The cruise set has to be brisk enough for the nose to keep up with the
     * route: a gentler one left the ship sliding sideways through every bend. */
    static const float gains[3]={2.8f,4.7f,3.5f},omegas[3]={24,39,29},accels[3]={.24f,.54f,.34f},jerks[3]={1.5f,4.4f,2.5f};
    float stiffness=axis==2?3.1f:gains[focus],omega=axis==2?12:omegas[focus];
    float acceleration=(axis==2?.045f:accels[focus])*(1-.55f*smooth),dt=aa_clamp(f2fl(FrameTime),0,.1f);limit*=1-.25f*smooth;
    float jerk=(axis==2?.25f:jerks[focus])*(1-.4f*smooth);
    if(!aa_arena&&axis!=2){
        float gain=focus==1?1.64f:1.54f;
        stiffness*=gain;omega*=gain;acceleration*=1.94f;jerk*=2.78f;
    }
    /* Brake a little early: the follower needs room to ease off. */
    float brake=sqrtf(2*.7f*acceleration*fabsf(error)/6.2831853f);
    float wanted=copysignf(fminf(fabsf(error)*stiffness/6.2831853f,brake),error)+(axis==2?0:feedforward)/6.2831853f;
    wanted=aa_clamp(wanted,-limit,limit);
    if(!aa_up_ready){aa_smooth_rate[axis]=rate;aa_smooth_acceleration[axis]=0;}
    aa_follow(&aa_smooth_rate[axis],&aa_smooth_acceleration[axis],wanted,omega,acceleration,jerk,dt);
    wanted=aa_smooth_rate[axis];
    /* Roll feed-forward cancels the roll induced by inclined yaw. Filtering
     * that compensation as a new maneuver lets the cockpit tip before it acts. */
    if(axis==2)wanted=aa_clamp(wanted+feedforward/6.2831853f,-.18f,.18f);
    physics_info *p=&ConsoleObject->mtype.phys_info;
    float drag=aa_clamp(f2fl(p->drag)*2.5f,.01f,.90f);
    float gain=64*(1-drag)*f2fl(Player_ship->max_rotthrust)/fmaxf(.01f,f2fl(p->mass));
    return aa_clamp((64*drag*wanted+(wanted-rate)*8)/fmaxf(.01f,gain),-1,1);
}
/* Keep one gravity-free orientation reference for the whole mine. Following
 * each segment's nearest wall normal slowly ratchets the cockpit onto its side.
 * Respawn may reset rate control, but must not redefine the mine's horizon. */
static int aa_horizon_level=-999,aa_horizon_polar,aa_horizon_transitions;
static vms_vector aa_horizon_up,aa_horizon_right;
static float aa_horizon_projection=1,aa_bank_feed;
static void aa_level_up(void){
    object *ship=ConsoleObject;
    if(aa_horizon_level!=Current_level_num){
        aa_horizon_level=Current_level_num;aa_horizon_up=ship->orient.uvec;
        vm_vec_normalize(&aa_horizon_up);aa_horizon_right=ship->orient.rvec;
        aa_horizon_polar=0;aa_horizon_transitions=0;
    }
    aa_up=aa_horizon_up;
    if(!aa_up_ready){
        aa_up_ready=1;aa_arc_active=0;aa_horizon_polar=0;
        physics_info *p=&ship->mtype.phys_info;
        aa_smooth_rate[0]=f2fl(p->rotvel.x);aa_smooth_rate[1]=f2fl(p->rotvel.y);aa_smooth_rate[2]=f2fl(p->rotvel.z);
        memset(aa_smooth_acceleration,0,sizeof aa_smooth_acceleration);
    }
}
static float aa_horizon_roll(void){
    object *ship=ConsoleObject;
    float ux=f2fl(vm_vec_dot(&aa_up,&ship->orient.rvec)),uy=f2fl(vm_vec_dot(&aa_up,&ship->orient.uvec));
    float projection=sqrtf(ux*ux+uy*uy);aa_horizon_projection=projection;
    if(!aa_horizon_polar&&projection<.36f){aa_horizon_polar=1;aa_horizon_transitions++;}
    if(aa_horizon_polar&&projection>.62f){aa_horizon_polar=0;aa_horizon_transitions++;}
    float roll;
    if(aa_horizon_polar){
        /* Parallel transport the last reliable right axis through a vertical
         * climb. The tiny world-up projection there cannot choose a new bank. */
        vms_vector right=aa_horizon_right;
        vm_vec_scale_add2(&right,&ship->orient.fvec,-vm_vec_dot(&right,&ship->orient.fvec));
        if(vm_vec_normalize(&right)<F1_0/10)right=ship->orient.rvec;
        aa_horizon_right=right;
        roll=atan2f(f2fl(vm_vec_dot(&right,&ship->orient.uvec)),f2fl(vm_vec_dot(&right,&ship->orient.rvec)));
        aa_bank_feed=0;
    }else{
        vm_vec_cross(&aa_horizon_right,&aa_up,&ship->orient.fvec);vm_vec_normalize(&aa_horizon_right);
        roll=atan2f(-ux,uy);
        /* Yaw at an incline has a roll component relative to the remembered
         * horizon. Anticipate it instead of letting a large bank accumulate. */
        float rise=f2fl(vm_vec_dot(&aa_up,&ship->orient.fvec));
        float pitch=f2fl(ship->mtype.phys_info.rotvel.x),yaw=f2fl(ship->mtype.phys_info.rotvel.y);
        aa_bank_feed=aa_clamp(6.2831853f*rise*(yaw*uy+pitch*ux)/fmaxf(.1296f,projection*projection),-.85f,.85f);
        aa_bank_feed*=aa_clamp((projection-.36f)/.26f,0,1);
    }
    aa_roll_error=roll*57.29578f;
    /* Tolerate tiny banks. Damping still arrests residual spin inside this band. */
    return copysignf(fmaxf(0,fabsf(roll)-.02618f),roll);
}

/* Sliding holds a heading, not an accidental nose-up attitude. Small vertical
 * offsets use translation; only real climbs/shafts tilt the cruise camera. */
static void aa_cruise_direction(vms_vector *direction){
    fix rise=vm_vec_dot(direction,&aa_up);vms_vector flat=*direction;
    vm_vec_scale_add2(&flat,&aa_up,-rise);fix horizontal=vm_vec_normalize(&flat);
    float vertical=f2fl(rise);
    if(!aa_sliding&&horizontal<F1_0/10)return;
    if(horizontal<F1_0/10){flat=ConsoleObject->orient.fvec;vm_vec_scale_add2(&flat,&aa_up,-vm_vec_dot(&flat,&aa_up));if(vm_vec_normalize(&flat)<F1_0/10)return;}
    vertical*=aa_sliding?0:aa_clamp((fabsf(vertical)-.38f)/.42f,0,1);
    /* Tilt toward a climb or drop, but never swing the camera to the vertical
     * and back: thrust does the climbing. About 37 degrees at most. */
    vertical=aa_clamp(vertical,-.6f,.6f);
    vm_vec_copy_scale(direction,&flat,fl2f(sqrtf(fmaxf(0,1-vertical*vertical))));vm_vec_scale_add2(direction,&aa_up,fl2f(vertical));vm_vec_normalize(direction);
}
static float aa_aim(vms_vector target,int focus){
    object *ship=ConsoleObject;vms_vector d;vm_vec_sub(&d,&target,&ship->pos);
    float distance=f2fl(vm_vec_normalize(&d));if(distance<.01f)d=ship->orient.fvec;
    aa_level_up();if(!focus){
        vms_vector unflattened=d;aa_cruise_direction(&d);
        /* A level attitude must not redirect a real climb into its end wall. */
        if(vm_vec_dot(&unflattened,&d)<fl2f(.995f)){
            vms_vector ahead;vm_vec_scale_add(&ahead,&ship->pos,&d,i2f(16));
            if(!aa_visible(&ahead,0)&&distance>30)d=unflattened;
        }
    }
    /* Ease the line of sight toward a new mark instead of stepping to it.
     * Route and survey points change several times a second; the step each
     * time is what made the nose twitch. A target under fire is tracked
     * directly, and a turn of more than about 80 degrees is left to the turn
     * planner below. The reported alignment is always to the true mark. */
    static vms_vector eased;static fix64 eased_time;
    float alignment=f2fl(vm_vec_dot(&d,&ship->orient.fvec));aa_aim_error=acosf(aa_clamp(alignment,-1,1))*57.29578f;
    if(focus==1||!aa_up_ready||GameTime64-eased_time>F1_0/4||GameTime64<eased_time||vm_vec_dot(&d,&eased)<F1_0/5)eased=d;
    else {
        vms_vector change;vm_vec_sub(&change,&d,&eased);
        vm_vec_scale_add2(&eased,&change,fl2f(1-expf(-f2fl(FrameTime)/(aa_arena?(focus==2?.10f:.14f):(focus==2?.072f:.105f)))));
        if(vm_vec_normalize(&eased)<F1_0/10)eased=d;
        d=eased;
    }
    eased_time=GameTime64;
    float x=f2fl(vm_vec_dot(&d,&ship->orient.rvec)),y=f2fl(vm_vec_dot(&d,&ship->orient.uvec)),z=f2fl(vm_vec_dot(&d,&ship->orient.fvec));
    if(!focus){
        vms_vector travel=ship->mtype.phys_info.velocity;fix motion=vm_vec_mag(&travel),ahead=vm_vec_dot(&travel,&ship->orient.fvec);
        vms_vector aheadpoint;vm_vec_scale_add(&aheadpoint,&ship->pos,&ship->orient.fvec,i2f(35));
        if(motion>i2f(28)&&z<.45f&&ahead>fixmul(motion,fl2f(.75f))&&aa_visible(&aheadpoint,ship->size)){
            vm_vec_normalize(&travel);aa_cruise_direction(&travel);d=travel;x=f2fl(vm_vec_dot(&travel,&ship->orient.rvec));y=f2fl(vm_vec_dot(&travel,&ship->orient.uvec));z=f2fl(vm_vec_dot(&travel,&ship->orient.fvec));
        }
    }
    float yaw=atan2f(x,z),pitch=-atan2f(y,sqrtf(x*x+z*z));
    float roll=aa_horizon_roll();
    if(!aa_horizon_polar){
        /* Turn around the mine's horizon, with elevation controlled separately.
         * Local pitch-to-target otherwise loops over the pole when a target is
         * behind and above, even if both bearings have the same elevation. */
        vms_vector flat=ship->orient.fvec;
        float rise=f2fl(vm_vec_dot(&aa_up,&flat));
        vm_vec_scale_add2(&flat,&aa_up,-fl2f(rise));vm_vec_normalize(&flat);
        float bearing=atan2f(f2fl(vm_vec_dot(&d,&aa_horizon_right)),f2fl(vm_vec_dot(&d,&flat)));
        float elevation=asinf(aa_clamp(rise,-1,1))-asinf(aa_clamp(f2fl(vm_vec_dot(&d,&aa_up)),-.9986f,.9986f));
        bearing=aa_open_turn(bearing,y,d);
        float ux=f2fl(vm_vec_dot(&aa_up,&ship->orient.rvec)),uy=f2fl(vm_vec_dot(&aa_up,&ship->orient.uvec));
        yaw=bearing*uy-elevation*ux/aa_horizon_projection;
        pitch=bearing*ux+elevation*uy/aa_horizon_projection;
    }else yaw=aa_open_turn(yaw,y,d);
    float dt=f2fl(FrameTime),limit=aa_arena?.20f+.09f*aa_reaction:.31f+.13f*aa_reaction,feed_yaw=0,feed_pitch=0;
    if(focus==1&&distance>4){
        vms_vector relative;vm_vec_sub(&relative,&aa_target_velocity,&ship->mtype.phys_info.velocity);
        float weight=aa_clamp(z,0,1);weight=weight*weight/distance;
        feed_yaw=f2fl(vm_vec_dot(&relative,&ship->orient.rvec))*weight;
        feed_pitch=-f2fl(vm_vec_dot(&relative,&ship->orient.uvec))*weight;
    }
    float heading_limit=limit,pitch_limit=limit;
    if(!aa_horizon_polar){
        float rise=fabsf(f2fl(vm_vec_dot(&aa_up,&ship->orient.fvec)))/fmaxf(.1296f,aa_horizon_projection*aa_horizon_projection);
        float yaw_coupling=rise*fabsf(f2fl(vm_vec_dot(&aa_up,&ship->orient.uvec)));
        float pitch_coupling=rise*fabsf(f2fl(vm_vec_dot(&aa_up,&ship->orient.rvec)));
        float budget=yaw_coupling>.2f&&pitch_coupling>.2f?.06f:.085f;
        heading_limit=fminf(heading_limit,budget/fmaxf(.2f,yaw_coupling));
        pitch_limit=fminf(pitch_limit,budget/fmaxf(.2f,pitch_coupling));
        heading_limit*=1-.55f*aa_clamp((fabsf(aa_roll_error)-15)/45,0,1);
    }
    Controls.heading_time=fl2f(aa_rotation_control(yaw,f2fl(ship->mtype.phys_info.rotvel.y),heading_limit,feed_yaw,1,focus)*dt);
    Controls.pitch_time=fl2f(aa_rotation_control(pitch,f2fl(ship->mtype.phys_info.rotvel.x),pitch_limit,feed_pitch,0,focus)*dt);
    aa_cruise_pitch=asinf(aa_clamp(f2fl(vm_vec_dot(&ship->orient.fvec,&aa_up)),-1,1))*57.29578f;
    Controls.bank_time=fl2f(aa_rotation_control(roll,f2fl(ship->mtype.phys_info.rotvel.z),aa_horizon_polar?.025f:.045f,aa_bank_feed,2,focus)*dt);
    return alignment;
}
/* Survey openings independently of short position corrections. A stable
 * world-space interest point prevents staring at a wall for a four-second
 * slide, without adding a continual camera sweep or x-ray target search. */
static float aa_view_depth(vms_vector direction){
    if(vm_vec_normalize(&direction)<F1_0/100)return 0;
    vms_vector end;vm_vec_scale_add(&end,&ConsoleObject->pos,&direction,i2f(100));
    fvi_query q={&ConsoleObject->pos,&end,ConsoleObject->segnum,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
    return find_vector_intersection(&q,&hit)==HIT_NONE?100:aa_len(&hit.hit_pnt,&ConsoleObject->pos);
}
static vms_vector aa_survey(vms_vector route,int searching){
    object *ship=ConsoleObject;int seg=ship->segnum;vms_vector held;
    vms_vector route_direction;vm_vec_normalized_dir(&route_direction,&route,&ship->pos);
    if(aa_gaze_room==seg&&GameTime64<aa_gaze_next)return aa_gaze_point;
    aa_gaze_next=GameTime64+F1_0/6;
    aa_gaze_clearance=aa_view_depth(ship->orient.fvec);
    float held_distance=f2fl(vm_vec_normalized_dir(&held,&aa_gaze_point,&ship->pos));
    if(aa_gaze_room>=0&&GameTime64<aa_gaze_until&&held_distance>10&&
        (searching||vm_vec_dot(&held,&route_direction)>F1_0/4)&&
        aa_view_depth(held)>23&&aa_visible(&aa_gaze_point,0))return aa_gaze_point;
    vms_vector best=route;float score=-1000;
    int next=aa_next_room(seg);
    for(int n=-2;n<6+aa_line_count;n++){
        vms_vector point,direction;
        if(n==-2)point=route;
        else if(n==-1)vm_vec_scale_add(&point,&ship->pos,&ship->orient.fvec,i2f(65));
        else if(n>=6)point=aa_line[n-6];
        else{
            int child=Segments[seg].children[n];
            if(child<0||!(WALL_IS_DOORWAY(&Segments[seg],n)&WID_FLY_FLAG)||aa_forbidden_portal(seg,n))continue;
            compute_center_point_on_side(&point,&Segments[seg],n);
            vm_vec_scale_add2(&point,&Segments[seg].sides[n].normals[0],-i2f(7));
        }
        float distance=f2fl(vm_vec_normalized_dir(&direction,&point,&ship->pos));
        if(distance<5||!aa_visible(&point,0))continue;
        float depth=aa_view_depth(direction),forward=f2fl(vm_vec_dot(&direction,&ship->orient.fvec));
        float vertical=fabsf(f2fl(vm_vec_dot(&direction,aa_up_ready?&aa_up:&ship->orient.uvec)));
        float width=depth;
        vms_vector lateral;vm_vec_cross(&lateral,&direction,aa_up_ready?&aa_up:&ship->orient.uvec);vm_vec_normalize(&lateral);
        for(int sign=-1;sign<=1;sign+=2){vms_vector edge=direction;vm_vec_scale_add2(&edge,&lateral,fl2f(sign*.22f));width=fminf(width,aa_view_depth(edge));}
        float value=fminf(depth,80)*.34f+fminf(width,45)*.28f+forward*9-vertical*11;
        if(!searching)value+=f2fl(vm_vec_dot(&direction,&route_direction))*14;
        /* Stay with the current line of sight unless another is clearly better. */
        if(!searching&&aa_gaze_room>=0&&held_distance>10)value+=f2fl(vm_vec_dot(&direction,&held))*10;
        if(n>=0&&n<6){int child=Segments[seg].children[n];value+=18+(child==next?28:0)+(aa_visits[child]?0:5);}
        else if(n==-2)value+=searching?-12:26;
        if(depth<18)value-=40;if(width<9)value-=14;
        if(searching&&aa_gaze_room==seg&&vm_vec_dot(&direction,&held)>fl2f(.9f))value-=22;
        if(value>score){score=value;vm_vec_scale_add(&best,&ship->pos,&direction,fl2f(fmaxf(4,fminf(70,depth-2))));}
    }
    /* Enclosed rooms still need a deliberate survey, including their upper
     * recesses. Choose clearance instead of rotating blindly into a wall. */
    if(searching&&score<25){
        for(int side=0;side<6;side++){
            vms_vector point,direction;compute_center_point_on_side(&point,&Segments[seg],side);
            vm_vec_normalized_dir(&direction,&point,&ship->pos);
            float value=aa_view_depth(direction)*.5f+f2fl(vm_vec_dot(&direction,&ship->orient.fvec))*8;
            if(aa_gaze_room==seg&&vm_vec_dot(&direction,&held)>fl2f(.9f))value-=35;
            if(value>score){score=value;best=point;}
        }
    }
    if(aa_gaze_room!=seg||aa_len(&best,&aa_gaze_point)>6)aa_gaze_changes++;
    aa_gaze_point=best;aa_gaze_room=seg;aa_gaze_until=GameTime64+(searching?F1_0*3/4:F1_0*5/4);
    return best;
}
/* Test the room needed for a full jink, then a shorter one if the
 * tunnel is narrow. A small correction beats abandoning a dodge. */
static float aa_jink_space(object *ship,vms_vector dir,float normal,float time){
    vms_vector point;
    for(int n=0;n<(aa_arena?1:3);n++){
        float part=n==0?1:n==1?.65f:.42f;
        vm_vec_scale_add(&point,&ship->pos,&dir,fl2f(normal*part));
        vm_vec_scale_add2(&point,&ship->mtype.phys_info.velocity,fl2f(time*part));
        if(aa_visible(&point,ship->size))return part;
    }
    return 0;
}
static int aa_dodge_fire(int allowed){
    aa_evading=0;
    if(!allowed){aa_evade_until=0;return 0;}
    object *ship=ConsoleObject;
    if(aa_incoming>=0&&GameTime64>=aa_evade_next&&(!aa_arena||GameTime64>=aa_evade_until)){
        float best=-1e6f;vms_vector chosen;
        for(int side=-1;side<=1;side++)for(int up=-1;up<=1;up++){
            if(!side&&!up)continue;
            vms_vector dir;vm_vec_copy_scale(&dir,&ship->orient.rvec,i2f(side));
            vm_vec_scale_add2(&dir,&ship->orient.uvec,i2f(up));vm_vec_normalize(&dir);
            /* Include existing forward drift when checking where the hull
             * will be during the dodge, not just an empty side ray. */
            float space=aa_jink_space(ship,dir,11,.22f);
            if(!space)continue;
            float worst=100,combined=0;
            for(int j=0;j<aa_volley_count;j++){
                aa_crossing *shot=aa_volley+j;
                vms_vector miss=shot->miss,perp=dir;
                vm_vec_scale_add2(&perp,&shot->axis,-vm_vec_dot(&dir,&shot->axis));
                float shift=aa_arena?aa_clamp(shot->t*22,2,10):aa_clamp(shot->t*31,1,12)*space;
                vm_vec_scale_add2(&miss,&perp,-fl2f(shift));
                float room=fminf(14,f2fl(vm_vec_mag(&miss)));
                worst=fminf(worst,room);combined+=room/(1+shot->t);
            }
            float score=worst+.28f*combined+(up==0?.85f:0)+f2fl(vm_vec_dot(&dir,&aa_evade_direction))+
                .055f*f2fl(vm_vec_dot(&dir,&ship->mtype.phys_info.velocity));
            if(!aa_arena)score+=space*2+f2fl(vm_vec_dot(&dir,&aa_evade_direction))*.7f;
            if(score>best){best=score;chosen=dir;}
        }
        if(best>-1e5f){
            aa_evade_direction=chosen;aa_evade_until=GameTime64+fl2f(aa_clamp(aa_incoming_time+.11f,.27f,.53f));
            aa_dodges++;if(aa_volley_count>1)aa_crossfires++;
        }
        aa_evade_next=GameTime64+F1_0/(aa_arena?5:9);
    }
    if(GameTime64>=aa_evade_until)return 0;
    float space=aa_jink_space(ship,aa_evade_direction,9,.18f);
    if(!space){aa_evade_until=0;return 0;}
    vms_vector axes[2]={ship->orient.rvec,ship->orient.uvec};
    fix *out[2]={&Controls.sideways_thrust_time,&Controls.vertical_thrust_time};
    for(int k=0;k<2;k++){
        float desired=f2fl(vm_vec_dot(&aa_evade_direction,&axes[k]))*(aa_arena?26:42*sqrtf(space));
        float velocity=f2fl(vm_vec_dot(&ship->mtype.phys_info.velocity,&axes[k]));
        float drag=f2fl(ship->mtype.phys_info.drag),mass=f2fl(ship->mtype.phys_info.mass);
        float hold=desired*mass*drag/fmaxf(.01f,(1-drag)*f2fl(Player_ship->max_thrust));
        *out[k]=fl2f(aa_clamp(hold+(desired-velocity)*.16f,-1,1)*f2fl(FrameTime));
    }
    aa_evading=1;aa_evade_seconds+=f2fl(FrameTime);return 1;
}
static void aa_afterburner(vms_vector target,int allowed){
    object *ship=ConsoleObject;player *p=&Players[Player_num];vms_vector direction,clear;
    float distance=f2fl(vm_vec_normalized_dir(&direction,&target,&ship->pos));
    float speed=f2fl(vm_vec_dot(&ship->mtype.phys_info.velocity,&ship->orient.fvec));
    if(!aa_arena){
        int running=GameTime64<aa_boost_until;
        float length=aa_line_active?aa_straight:distance;
        float brake=12+fmaxf(0,speed)*.15f+speed*speed/145;
        if(!allowed||aa_evading||aa_incoming>=0||!(p->flags&PLAYER_FLAGS_AFTERBURNER)||
           p->afterburner_charge<F1_0/5||speed<4||speed>83||aa_drive_intent<30||
           length<fmaxf(running?23:35,brake)||vm_vec_dot(&direction,&ship->orient.fvec)<fl2f(.934f)||
           (!running&&(GameTime64<aa_boost_next||p->afterburner_charge<F1_0/3||Controls.forward_thrust_time<=0))){
            aa_boost_until=0;return;
        }
        /* Test both the actual drift and the forward burst. Leave enough
         * space to brake even if the door ahead shuts on the next frame. */
        float look=fmaxf(running?26:37,brake+5);
        vm_vec_scale_add(&clear,&ship->pos,&ship->orient.fvec,fl2f(look));
        if(!aa_visible(&clear,ship->size)){aa_boost_until=0;return;}
        vms_vector drift=ship->mtype.phys_info.velocity;
        vm_vec_scale_add2(&drift,&ship->orient.fvec,-fl2f(speed));
        vm_vec_scale_add2(&clear,&drift,fl2f(.27f));
        if(!aa_visible(&clear,ship->size)){aa_boost_until=0;return;}
        if(!running){
            aa_boost_until=GameTime64+fl2f(aa_clamp((length-19)/104,.19f,.64f));
            aa_boost_next=GameTime64+fl2f(.96f);aa_bursts++;
        }
        Controls.afterburner_state=1;aa_boost_seconds+=f2fl(FrameTime);return;
    }
    float look=fmaxf(55,25+fmaxf(0,speed)*.5f+speed*speed/100);
    vm_vec_scale_add(&clear,&ship->pos,&ship->orient.fvec,fl2f(look));
    int safe=allowed&&!aa_evading&&aa_incoming<0&&(p->flags&PLAYER_FLAGS_AFTERBURNER)&&
        p->afterburner_charge>F1_0/6&&speed>8&&distance>32&&
        vm_vec_dot(&direction,&ship->orient.fvec)>fl2f(.975f)&&
        (GameTime64<aa_boost_until||Controls.forward_thrust_time>0)&&aa_visible(&clear,ship->size);
    if(!safe){aa_boost_until=0;return;}
    if(GameTime64>=aa_boost_next&&GameTime64>=aa_boost_until&&distance>44&&p->afterburner_charge>F1_0/2){
        aa_boost_until=GameTime64+fl2f(.45f);aa_boost_next=GameTime64+i2f(6);aa_bursts++;
    }
    if(GameTime64<aa_boost_until){Controls.afterburner_state=1;aa_boost_seconds+=f2fl(FrameTime);}
}
/* Only fire at a native, reachable door. Keys and locks still belong to D2.
 * The second ray starts at the real flare barrel and follows its firing axis. */
static int aa_flare_door(int number,int firing){
    if(number<0||number>=Num_walls)return 0;wall *door=&Walls[number];
    if(door->type!=WALL_DOOR||!aa_pass(door->segnum,door->sidenum)||
       (door->state!=WALL_DOOR_CLOSED&&door->state!=WALL_DOOR_CLOSING))return 0;
    vms_vector center,start=ConsoleObject->pos,end,d;compute_center_point_on_side(&center,&Segments[door->segnum],door->sidenum);
    float distance=aa_len(&center,&start);if(distance>100||distance<f2fl(ConsoleObject->size)*1.2f)return 0;
    int room=ConsoleObject->segnum;
    if(firing){vms_matrix inverse;vm_copy_transpose_matrix(&inverse,&ConsoleObject->orient);vm_vec_rotate(&d,&Player_ship->gun_points[6],&inverse);vm_vec_add2(&start,&d);
        room=find_point_seg(&start,room);if(room<0)return 0;d=ConsoleObject->orient.fvec;
    }else vm_vec_normalized_dir(&d,&center,&start);
    vm_vec_scale_add(&end,&start,&d,fl2f(distance+4));fvi_query q={&start,&end,room,0,ConsoleObject-Objects,NULL,0};fvi_info hit;
    return find_vector_intersection(&q,&hit)==HIT_WALL&&hit.hit_side_seg==door->segnum&&hit.hit_side==door->sidenum;
}
/* Recovery uses collision-tested clearance and normal translational thrust.
 * It also runs during combat; seeing an enemy no longer suppresses recovery. */
static int aa_escape_pick(vms_vector target,int next){
    object *o=ConsoleObject;float best=-1;vms_vector selected=o->pos,toward;
    vm_vec_normalized_dir(&toward,&target,&o->pos);
    vms_vector beyond;
    if(next>=0)compute_segment_center(&beyond,&Segments[next]);
    for(int i=0;i<27;i++){
        int n=(i+aa_recover*7)%27,x=n%3-1,y=(n/3)%3-1,z=n/9-1;if(!x&&!y&&!z)continue;
        vms_vector direction={0};vm_vec_scale_add2(&direction,&o->orient.rvec,i2f(x));vm_vec_scale_add2(&direction,&o->orient.uvec,i2f(y));vm_vec_scale_add2(&direction,&o->orient.fvec,i2f(z));vm_vec_normalize(&direction);
        for(int step=0;step<2;step++){
            float distance=step?6:12;vms_vector candidate;vm_vec_scale_add(&candidate,&o->pos,&direction,fl2f(distance));
            if(!aa_visible(&candidate,fixmul(o->size,fl2f(.92f))))continue;
            float score=distance+f2fl(vm_vec_dot(&direction,&toward))*2.f+f2fl(vm_vec_dot(&direction,&o->orient.uvec))*.8f;
            if(next>=0){
                int room=find_point_seg(&candidate,o->segnum);
                if(room==next)score+=65;
                else if(room>=0&&aa_hull_path(&candidate,room,&beyond,o->size))score+=35;
            }
            if(score>best){best=score;selected=candidate;}break;
        }
    }
    if(best<0){compute_segment_center(&selected,&Segments[o->segnum]);if(!aa_visible(&selected,0))return 0;}
    aa_escape_goal=selected;aa_escape_until=GameTime64+F1_0*7/2;aa_escape_count++;aa_recover++;return 1;
}
static void aa_escape_move(void){
    object *o=ConsoleObject;vms_vector d;vm_vec_sub(&d,&aa_escape_goal,&o->pos);float distance=f2fl(vm_vec_normalize(&d));
    float speed=fminf(aa_arena?12:21,sqrtf(fmaxf(0,distance-.5f)*(aa_arena?35:70)));
    vms_vector axes[3]={o->orient.rvec,o->orient.uvec,o->orient.fvec};fix *out[3]={&Controls.sideways_thrust_time,&Controls.vertical_thrust_time,&Controls.forward_thrust_time};
    for(int k=0;k<3;k++){
        float goal=f2fl(vm_vec_dot(&d,&axes[k]))*speed,velocity=f2fl(vm_vec_dot(&o->mtype.phys_info.velocity,&axes[k]));
        float drag=f2fl(o->mtype.phys_info.drag),mass=f2fl(o->mtype.phys_info.mass);
        float hold=goal*mass*drag/fmaxf(.01f,(1-drag)*f2fl(Player_ship->max_thrust));
        *out[k]=fl2f(aa_clamp(hold+(goal-velocity)*.14f,-1,1)*f2fl(FrameTime));
    }
}
static int aa_primary_safe(int w,float distance){
    float blast=f2fl(Weapon_info[Primary_weapon_to_weapon_info[w]].damage_radius);
    if(blast<=0)return 1;
    float clearance=blast+f2fl(ConsoleObject->size)+4;
    if(distance<clearance)return 0;
    vms_vector ahead;vm_vec_scale_add(&ahead,&ConsoleObject->pos,&ConsoleObject->orient.fvec,fl2f(clearance));
    return aa_visible(&ahead,fixmul(ConsoleObject->size,fl2f(.7f)));
}
/* Test the native barrels and their actual forward trajectory, not the
 * camera-to-target visibility ray. A visible wing behind a corner isn't a
 * clear firing lane. Switch/door shots must hit the intended wall side. */
static int aa_guns(int missile,int *guns){
    int count=0,w=Players[Player_num].primary_weapon;
    if(missile){int g=Secondary_weapon_to_gun_num[Players[Player_num].secondary_weapon];guns[count++]=g;if(g==4)guns[count++]=5;}
    else if(w==VULCAN_INDEX||w==GAUSS_INDEX||w==SPREADFIRE_INDEX||w==HELIX_INDEX)guns[count++]=6;
    else if(w==OMEGA_INDEX)guns[count++]=1;
    else {guns[count++]=0;guns[count++]=1;if(w==LASER_INDEX&&(Players[Player_num].flags&PLAYER_FLAGS_QUAD_LASERS)){guns[count++]=2;guns[count++]=3;}}
    return count;
}
static int aa_projectile_type(int missile){
    int w=missile?Secondary_weapon_to_weapon_info[Players[Player_num].secondary_weapon]:Primary_weapon_to_weapon_info[Players[Player_num].primary_weapon];
    if(!missile&&Players[Player_num].primary_weapon==LASER_INDEX){int l=Players[Player_num].laser_level;w=l<=MAX_LASER_LEVEL?LASER_ID+l:SUPER_LASER_ID+l-MAX_LASER_LEVEL-1;}
    return w;
}
static fix aa_projectile_radius(int w){
    weapon_info *info=&Weapon_info[w];
    if(info->render_type==WEAPON_RENDER_POLYMODEL)return fixdiv(Polygon_models[info->model_num].rad,info->po_len_to_width_ratio);
    return info->render_type==WEAPON_RENDER_NONE?F1_0:info->blob_size;
}
/* Check the complete native projectile path, not a shortened camera ray or
 * an approximate screen-space aiming circle. At least one barrel must actually
 * hit the intended object; no barrel may be buried in a nearby wall. */
static int aa_lane_from(vms_vector *position,int segment,vms_matrix *orientation,int enemy,int wallno,vms_vector *aim,int missile){
    int guns[4],count=aa_guns(missile,guns),hits=0;
    vms_matrix inverse;vm_copy_transpose_matrix(&inverse,orientation);
    int projectile=aa_projectile_type(missile);
    fix radius=aa_projectile_radius(projectile);
    fix blast=Weapon_info[projectile].damage_radius;
    if(blast>0&&ag_alive()&&vm_vec_dist(&Objects[ag.bot].pos,aim)<blast+Objects[ag.bot].size+i2f(4))return 7;
    for(int n=0;n<count;n++){
        vms_vector offset,start,end,delta;vm_vec_rotate(&offset,&Player_ship->gun_points[guns[n]],&inverse);vm_vec_add(&start,position,&offset);
        fvi_info hit;fvi_query q={position,&start,segment,radius,ConsoleObject-Objects,NULL,0};
        if(find_vector_intersection(&q,&hit)!=HIT_NONE)return 1;
        int room=find_point_seg(&start,segment);if(room<0)return 2;
        vm_vec_sub(&delta,aim,&start);float along=f2fl(vm_vec_dot(&delta,&orientation->fvec));if(along<=0)return 3;
        float body=enemy>=0?f2fl(Objects[enemy].size):0;
        vm_vec_scale_add(&end,&start,&orientation->fvec,fl2f(along+body+8));
        q.p0=&start;q.p1=&end;q.startseg=room;q.flags=FQ_TRANSPOINT|FQ_CHECK_OBJS|FQ_IGNORE_POWERUPS;
        int result=find_vector_intersection(&q,&hit);
        /* The query uses the ship as its owner. A bolt that can hit the
         * ship is not necessarily solid to another bolt (collide.c).
         * Retrace past only mutually non-colliding shots, still checking
         * every wall, ship, mine and destructible projectile behind them. */
        int pass[9],skipped=0;
        while(result==HIT_OBJECT&&skipped<8&&!Weapon_info[projectile].destroyable){
            object *block=&Objects[hit.hit_object];
            if(block->type!=OBJ_WEAPON||Weapon_info[block->id].destroyable)break;
            pass[skipped++]=hit.hit_object;pass[skipped]=-1;q.ignore_obj_list=pass;
            result=find_vector_intersection(&q,&hit);
        }
        if(result==HIT_OBJECT&&ag_companion(hit.hit_object))return 7;
        if(enemy>=0){
            if(result==HIT_OBJECT&&hit.hit_object==enemy)hits++;
            else if(result!=HIT_NONE&&aa_len(&start,&hit.hit_pnt)<fmaxf(4,along-body*.9f))return 4;
            else {
                /* A led shot is aimed where a moving target will be. Accept a
                 * barrel whose path is clear to that point and passes well
                 * inside the hull that will be there. */
                vms_vector meeting;vm_vec_scale_add(&meeting,&start,&orientation->fvec,fl2f(along));
                if(aa_len(&meeting,aim)<body*.55f)hits++;
            }
        }else if(wallno>=0&&result==HIT_WALL&&hit.hit_side_seg==Walls[wallno].segnum&&hit.hit_side==Walls[wallno].sidenum)hits++;
    }
    return hits?0:5;
}
static int aa_shot_lane(int enemy,int wallno,vms_vector *aim,int missile){
    aa_lane_reason=enemy>=0&&!aa_can_see(enemy)?6:aa_lane_from(&ConsoleObject->pos,ConsoleObject->segnum,&ConsoleObject->orient,enemy,wallno,aim,missile);
    if(aa_lane_reason){aa_blocked_shots++;return 0;}aa_clear_shots++;return 1;
}
static int aa_weapon_effective(int info,int enemy){
    if(!aa_hostile(enemy)||Objects[enemy].type!=OBJ_ROBOT)return 1;
    int boss=Robot_info[Objects[enemy].id].boss_flag-BOSS_D2;
    if(boss<0||boss>=NUM_D2_BOSSES||Boss_invulnerable_spot[boss])return 1;
    return !(Weapon_info[info].matter?Boss_invulnerable_matter[boss]:Boss_invulnerable_energy[boss]);
}
static float aa_weapon_score(int w,float distance,int enemy){
    if((enemy<0&&(w==OMEGA_INDEX||w==FUSION_INDEX))||w==SUPER_LASER_INDEX||player_has_weapon(Player_num,w,0)!=HAS_ALL||!aa_primary_safe(w,distance)||!aa_weapon_effective(Primary_weapon_to_weapon_info[w],enemy))return -100;
    float shields=enemy>=0?f2fl(Objects[enemy].shields):0,score=1;
    switch(w){
      case LASER_INDEX:
        score=Players[Player_num].laser_level>=MAX_LASER_LEVEL?2.35f:1.8f;
        if(Players[Player_num].flags&PLAYER_FLAGS_QUAD_LASERS)
            score+=Players[Player_num].laser_level==MAX_SUPER_LASER_LEVEL?.76f:.35f;
        break;
      case VULCAN_INDEX:score=distance>75?2.45f:1.5f;break;
      case GAUSS_INDEX:score=distance>65?3.3f:2.15f;break;
      case SPREADFIRE_INDEX:score=distance<40?2.65f:1.2f;break;
      case HELIX_INDEX:score=distance<48?3.1f:1.8f;break;
      case PLASMA_INDEX:score=distance<95?2.85f:1.5f;break;
      case PHOENIX_INDEX:score=distance>45&&distance<100?2.4f:.7f;break;
      case FUSION_INDEX:score=shields>140&&distance>55?3.4f:1.1f;if(distance<35)score=-10;break;
      case OMEGA_INDEX:score=distance<48?3.2f:1.5f;if(distance>65||Omega_charge<MAX_OMEGA_CHARGE/8)score=-10;break;
    }
    if(aa_hostile(enemy)&&Objects[enemy].movement_type==MT_PHYSICS){
        vms_vector line;vm_vec_normalized_dir(&line,&Objects[enemy].pos,&ConsoleObject->pos);
        vms_vector lateral=Objects[enemy].mtype.phys_info.velocity;
        vm_vec_scale_add2(&lateral,&line,-vm_vec_dot(&lateral,&line));
        float crossing=f2fl(vm_vec_mag(&lateral));
        if(w==OMEGA_INDEX&&distance<48&&crossing>10&&Omega_charge>MAX_OMEGA_CHARGE/2)score+=.95f;
        if(w==GAUSS_INDEX&&distance>65&&(crossing>8||distance>95))score+=.85f;
        if(w==HELIX_INDEX&&distance<42&&aa_sight_count>1)score+=.88f;
    }
    if(Players[Player_num].energy<i2f(35))score+=(w==VULCAN_INDEX||w==GAUSS_INDEX)?1.5f:-1.2f;
    if(aa_hostile(enemy)&&Objects[enemy].type==OBJ_ROBOT){
        int boss=Robot_info[Objects[enemy].id].boss_flag-BOSS_D2;
        if(boss>=0&&boss<NUM_D2_BOSSES){
            int matter=Weapon_info[Primary_weapon_to_weapon_info[w]].matter;
            if(matter?Boss_spews_bots_matter[boss]:Boss_spews_bots_energy[boss])score-=1.3f;
        }
    }
    return score;
}
static void aa_choose_weapon(float distance,int enemy){
    player *p=&Players[Player_num];int current=p->primary_weapon;
    int unavailable=player_has_weapon(Player_num,current,0)!=HAS_ALL;
    int unsafe=!aa_primary_safe(current,distance);
    if(!aa_arena&&enemy>=0&&!unavailable&&unsafe){
        /* During a turn the nose may point at a nearby wall for a few
         * frames. The trigger checks every frame, but swapping guns on
         * that transient obstruction would waste a full rearm cycle. */
        float splash=f2fl(Weapon_info[Primary_weapon_to_weapon_info[current]].damage_radius);
        if(splash>0&&distance>splash+f2fl(ConsoleObject->size)+6&&
            (!aa_lane_since||GameTime64-aa_lane_since<F1_0/3))unsafe=0;
    }
    if(enemy<0&&!unavailable&&!unsafe&&current!=OMEGA_INDEX&&current!=FUSION_INDEX)return; /* Keep a safe gun for doors/switches. */
    int unsuitable=unsafe||(enemy<0&&(current==OMEGA_INDEX||current==FUSION_INDEX))||!aa_weapon_effective(Primary_weapon_to_weapon_info[current],enemy)||(current==OMEGA_INDEX&&distance>75)||(current==FUSION_INDEX&&distance<24);
    if(current==OMEGA_INDEX&&Omega_charge<MAX_OMEGA_CHARGE/8&&p->energy>i2f(5))unsuitable=1;
    if(!unavailable&&!unsuitable&&GameTime64<aa_weapon_next)return;
    float present=aa_weapon_score(current,distance,enemy),best=present;int selected=current;
    for(int w=0;w<MAX_PRIMARY_WEAPONS;w++){float score=aa_weapon_score(w,distance,enemy);if(score>best){best=score;selected=w;}}
    /* Changing weapons costs a full second of fire. Finish a good burst
     * before rearming, especially against a nearly defeated opponent. */
    int finishing=enemy>=0&&Objects[enemy].shields<i2f(24)&&GameTime64-aa_damage_since<F1_0/2;
    if(!aa_arena&&enemy>=0&&!unavailable&&!unsuitable){
        vms_vector line;vm_vec_normalized_dir(&line,&Objects[enemy].pos,&ConsoleObject->pos);
        int on_target=vm_vec_dot(&line,&ConsoleObject->orient.fvec)>fl2f(.965f);
        /* Keep a good firing solution on weak targets and quick passes.
         * Avoid cycling straight from one short-range gun to another. */
        if(present>1.5f&&(GameTime64-aa_weapon_changed<i2f(2)||
            (on_target&&Objects[enemy].shields<i2f(56))||
            (GameTime64-aa_target_since<F1_0/5&&distance<90)))finishing=1;
        if(selected==OMEGA_INDEX&&distance>36)finishing=1;
    }
    if(selected!=current&&(unavailable||unsuitable||(!finishing&&!Fusion_charge&&best>present+.55f))){
        select_weapon(selected,0,0,1);aa_switches++;aa_weapon_changed=GameTime64;
        aa_weapon_next=GameTime64+i2f(5);
    }else aa_weapon_next=GameTime64+F1_0/2;
}

/* Trigger discipline uses elapsed time in this engagement, never a global
 * clock phase. Native fire rates, charge, energy and damage are unchanged. */
static int aa_fire_weapon=-1,aa_fire_enemy=-2,aa_fire_signature,aa_fire_bursts,aa_fusion_releases,aa_fusion_aborts;
static fix64 aa_fire_until,aa_fire_rest,aa_fire_lost;
static float aa_fusion_goal;
static void aa_fire_reset(void){aa_fire_weapon=-1;aa_fire_enemy=-2;aa_fire_until=aa_fire_rest=aa_fire_lost=0;}
static int aa_trigger_rhythm(int enemy,float distance,int permitted){
    int weapon=Players[Player_num].primary_weapon,signature=enemy>=0?Objects[enemy].signature:0;
    if(weapon!=aa_fire_weapon||enemy!=aa_fire_enemy||signature!=aa_fire_signature){
        aa_fire_reset();aa_fire_weapon=weapon;aa_fire_enemy=enemy;aa_fire_signature=signature;
    }
    if(!permitted){
        if(!aa_fire_lost)aa_fire_lost=GameTime64;
        if(GameTime64-aa_fire_lost>F1_0/4)aa_fire_until=0;
        /* Releasing Fusion fires it. A human can cancel an unsafe charge by
         * selecting a different gun; use that native action, with no refund. */
        if(weapon==FUSION_INDEX&&Fusion_charge>0){
            for(int w=0;w<MAX_PRIMARY_WEAPONS;w++)if(w!=FUSION_INDEX&&w!=SUPER_LASER_INDEX&&player_has_weapon(Player_num,w,0)==HAS_ALL){
                select_weapon(w,0,0,1);aa_weapon_changed=GameTime64;aa_weapon_next=GameTime64+i2f(4);aa_switches++;aa_fusion_aborts++;break;
            }
        }
        return 0;
    }
    aa_fire_lost=0;
    if(enemy<0)return 1; /* Doors and switches should not inherit combat pauses. */
    if(GameTime64<aa_fire_rest&&(aa_arena||weapon==FUSION_INDEX||Objects[enemy].shields>i2f(30)))return 0;
    if(weapon==FUSION_INDEX){
        if(!aa_fire_until){
            aa_fusion_goal=aa_clamp(.45f+f2fl(Objects[enemy].shields)*.003f,.55f,1.35f);
            aa_fire_until=GameTime64+i2f(2);aa_fire_bursts++;
        }
        if(f2fl(Fusion_charge)>=aa_fusion_goal||GameTime64>=aa_fire_until){
            aa_fire_until=0;aa_fire_rest=GameTime64+F1_0*3/5;aa_fusion_releases++;return 0;
        }
        return 1;
    }
    float burst=1.8f,rest=.12f;
    if(weapon==VULCAN_INDEX||weapon==GAUSS_INDEX){burst=distance>75?.42f:.7f;rest=distance>75?.18f:.12f;}
    else if(weapon==SPREADFIRE_INDEX||weapon==HELIX_INDEX){burst=.85f;rest=.16f;}
    else if(weapon==PHOENIX_INDEX){burst=.65f;rest=.25f;}
    else if(weapon==OMEGA_INDEX){burst=.75f;rest=.16f;}
    if(!aa_arena){burst*=1.25f;rest*=.58f;}
    if(!aa_fire_until){aa_fire_until=GameTime64+fl2f(burst);aa_fire_bursts++;}
    if(GameTime64>=aa_fire_until){aa_fire_until=0;aa_fire_rest=GameTime64+fl2f(rest);return 0;}
    return 1;
}
static int aa_missile_opportunity(int enemy,int weapon,float distance){
    if(enemy<0||!aa_can_see(enemy))return 0;
    object *foe=&Objects[enemy];int clustered=0;
    if(weapon==SMART_INDEX||weapon==SMISSILE5_INDEX){
        for(int i=0;i<=Highest_object_index;i++)if(aa_hostile(i)&&aa_can_see(i)&&aa_len(&Objects[i].pos,&foe->pos)<45)clustered++;
    }
    float health=f2fl(foe->shields);
    if(!aa_arena){
        int id=Secondary_weapon_to_weapon_info[weapon];
        float blast=f2fl(Weapon_info[id].damage_radius);
        vms_vector toward;vm_vec_normalized_dir(&toward,&foe->pos,&ConsoleObject->pos);
        float closing=f2fl(vm_vec_dot(&toward,&ConsoleObject->mtype.phys_info.velocity));
        if(distance<blast+f2fl(ConsoleObject->size)+5+.3f*fmaxf(closing,0))return 0;
        if(ag_alive()&&aa_len(&foe->pos,&Objects[ag.bot].pos)<blast+10)return 0;
    }
    if(weapon==SMART_INDEX)return distance>80&&(clustered>=2||health>180);
    if(weapon==MEGA_INDEX||weapon==SMISSILE5_INDEX)return distance>115&&(health>180||clustered>=3);
    if(health<18&&distance<80&&aa_primary_safe(Players[Player_num].primary_weapon,distance))return 0;
    /* Fast lateral targets suit homing weapons. Unguided missiles wait for a
     * steady shot instead of being launched solely because a timer expired. */
    if((weapon==CONCUSSION_INDEX||weapon==SMISSILE1_INDEX)&&foe->movement_type==MT_PHYSICS){
        vms_vector line;vm_vec_normalized_dir(&line,&foe->pos,&ConsoleObject->pos);
        vms_vector lateral=foe->mtype.phys_info.velocity;fix along=vm_vec_dot(&lateral,&line);vm_vec_scale_add2(&lateral,&line,-along);
        if(foe->movement_type==MT_PHYSICS&&f2fl(vm_vec_mag(&lateral))*distance/160>f2fl(foe->size)*.8f)return 0;
    }
    return GameTime64-aa_target_since>(aa_arena?F1_0/2:F1_0/7);
}

static void aa_route_reset(void){
    ag_reset();
    aa_local_stalls=0;
    aa_mission=-1;aa_mission_object=aa_mission_wall=-1;aa_boss_room=-1;aa_boss_seen=0;aa_supply_next=aa_supply_until=0;
    aa_recent_count=aa_recent_serial=0;aa_route_sample=aa_loop_next=aa_detour_until=aa_tour_next=0;
    aa_progress_time=GameTime64;aa_detour_goal=-1;aa_loop_count=0;aa_progress_target=-1;
    aa_progress_rooms=aa_seen;aa_progress_kills=aa_kill_total();aa_progress_pickups=aa_collects;
}
static int aa_recent_has(int room){for(int i=0;i<aa_recent_count;i++)if(aa_recent_rooms[i]==room)return 1;return 0;}
static void aa_route_watch(void){
    if(aa_seen!=aa_progress_rooms||aa_kill_total()!=aa_progress_kills||aa_collects!=aa_progress_pickups){
        aa_progress_time=GameTime64;aa_progress_rooms=aa_seen;aa_progress_kills=aa_kill_total();aa_progress_pickups=aa_collects;
    }
    int enemy=aa_combat_target;
    if(aa_combat_object(enemy)&&aa_can_see(enemy)){
        if(enemy!=aa_progress_target||Objects[enemy].signature!=aa_progress_signature){aa_progress_target=enemy;aa_progress_signature=Objects[enemy].signature;aa_progress_health=Objects[enemy].shields;}
        else if(Objects[enemy].shields<aa_progress_health-i2f(4)){aa_progress_time=GameTime64;aa_progress_health=Objects[enemy].shields;}
    }
    if(aa_detour_goal==ConsoleObject->segnum||GameTime64>=aa_detour_until)aa_detour_goal=-1;
    if(GameTime64<aa_route_sample)return;aa_route_sample=GameTime64+F1_0;
    aa_recent_rooms[aa_recent_serial++%48]=ConsoleObject->segnum;if(aa_recent_count<48)aa_recent_count++;
    int distinct=0;for(int i=0;i<aa_recent_count;i++){int first=1;for(int j=0;j<i;j++)if(aa_recent_rooms[j]==aa_recent_rooms[i]){first=0;break;}distinct+=first;}
    float quiet=(double)(GameTime64-aa_progress_time)/F1_0;
    if(!ag.routed&&quiet>28&&aa_recent_count>=24&&GameTime64>=aa_loop_next&&(distinct<=7||quiet>70)){
        if(aa_object>=0&&!aa_combat_object(aa_object)){aa_ignore[aa_object]=GameTime64+i2f(80);aa_ignore_signature[aa_object]=Objects[aa_object].signature;}
        if(aa_wall>=0)aa_wall_seen[aa_wall]=GameTime64+i2f(90);
        aa_graph();float best=-1;int destination=-1;
        for(int room=0;room<=Highest_segment_index;room++)if(aa_dist[room]>1&&room!=ConsoleObject->segnum&&aa_explore_defer[room]<=GameTime64){
            float score=(aa_visits[room]?50.f/(1+aa_visits[room]):600.f)/(1+aa_dist[room]*.12f);
            if(aa_recent_has(room))score*=.025f;
            if(score>best){best=score;destination=room;}
        }
        aa_detour_goal=destination;aa_detour_until=GameTime64+i2f(35);
        if(aa_phase==0)aa_mission_set(destination,-1,-1,0);aa_loop_next=GameTime64+i2f(35);aa_loop_count++;
        aa_next=0;aa_pick_object=-1;aa_sliding=0;aa_slide_goal=-2;
    }
    EM_ASM(Module.autoNavigation=({version:41,distinct:$0,quiet:$1,reroutes:$2,detour:$3});,distinct,quiet,aa_loop_count,aa_detour_goal);
}

/* Deliberate local combat positioning. The mission graph still chooses the
 * route; this bounded planner finds hull-clear firing positions around visible
 * obstacles, including a reactor directly below the ship. */
static int aa_attack_active,aa_attack_object=-1,aa_position_signature,aa_attack_plans,aa_attack_moves,aa_attack_failures;
static vms_vector aa_attack_point,aa_attack_observed,aa_attack_visited[8];
static fix64 aa_attack_next,aa_position_until,aa_attack_progress,aa_attack_seen,aa_attack_visited_time[8];
static float aa_attack_distance;
static int aa_attack_serial;
static void aa_attack_reset(void){
    aa_attack_active=0;aa_attack_object=-1;aa_attack_next=aa_position_until=aa_attack_seen=0;
    memset(aa_attack_visited_time,0,sizeof aa_attack_visited_time);
}
static void aa_attack_remember(void){
    int slot=aa_attack_serial++%8;aa_attack_visited[slot]=aa_attack_point;aa_attack_visited_time[slot]=GameTime64;
}
static int aa_aim_lane(vms_vector *point,int room,int enemy,int wallno,vms_vector *aim){
    vms_vector forward;vm_vec_normalized_dir(&forward,aim,point);
    vms_matrix facing,inverse;int guns[4];aa_guns(0,guns);
    /* Account for the offset barrel before scoring a hypothetical position. */
    for(int i=0;i<2;i++){
        vm_vector_2_matrix(&facing,&forward,&ConsoleObject->orient.uvec,NULL);
        vm_copy_transpose_matrix(&inverse,&facing);vms_vector offset,corrected=*aim;
        vm_vec_rotate(&offset,&Player_ship->gun_points[guns[0]],&inverse);vm_vec_sub2(&corrected,&offset);
        vm_vec_normalized_dir(&forward,&corrected,point);
    }
    vm_vector_2_matrix(&facing,&forward,&ConsoleObject->orient.uvec,NULL);
    return aa_lane_from(point,room,&facing,enemy,wallno,aim,0)==0;
}
static int aa_attack_lane(vms_vector *point,int room,int enemy,vms_vector *aim){
    return aa_aim_lane(point,room,enemy,-1,aim);
}
/* Look through actual texture openings with the selected gun. Offset
 * the whole ship if the muzzle would strike a bar. Hold a clear angle. */
static vms_vector aa_switch_stance(int wallno,vms_vector *aim){
    int room=ConsoleObject->segnum;
    static int last=-1;static fix64 next;static vms_vector held;
    if(wallno==last&&next>GameTime64&&next-GameTime64<=F1_0/3)return held;
    last=wallno;next=GameTime64+F1_0/4;
    vms_vector center;compute_segment_center(&center,&Segments[room]);
    held=center;
    if(aa_aim_lane(&ConsoleObject->pos,room,-1,wallno,aim)){
        held=ConsoleObject->pos;return held;
    }
    for(int n=-1;n<24;n++){
        vms_vector point=center;
        if(n>=0){
            vms_vector edge=Vertices[Segments[room].verts[n%8]];
            point=aa_lerp(center,edge,.21f+.14f*(n/8));
        }
        if(aa_visible(&point,ConsoleObject->size)&&aa_aim_lane(&point,room,-1,wallno,aim)){
            held=point;break;
        }
    }
    return held;
}
/* Safety is evaluated only for a small shortlist. Geometry rays rank dodge
 * space and escape routes; only currently observed opponents count as threats. */
static float aa_position_quality(vms_vector point,int room,vms_vector observed,int *exits){
    vms_vector away,right,up=aa_up_ready?aa_up:ConsoleObject->orient.uvec;
    vm_vec_normalized_dir(&away,&point,&observed);vm_vec_cross(&right,&up,&away);
    if(vm_vec_normalize(&right)<F1_0/10)right=ConsoleObject->orient.rvec;
    vms_vector dirs[5]={right,right,up,up,away};vm_vec_negate(&dirs[1]);vm_vec_negate(&dirs[3]);
    float quality=0;*exits=0;
    for(int j=0;j<5;j++){
        vms_vector end;vm_vec_scale_add(&end,&point,&dirs[j],i2f(j==4?18:12));
        if(aa_hull_path(&point,room,&end,ConsoleObject->size)){quality+=j==4?15:8;(*exits)++;}
    }
    /* Penalize crossfire, using a bounded sample of rendered enemies only. */
    int checked=0;
    for(int i=0;i<=Highest_object_index&&checked<4;i++)if(i!=aa_combat_target&&aa_hostile(i)&&aa_can_see(i)){
        checked++;fvi_query q={&point,&Objects[i].pos,room,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
        if(find_vector_intersection(&q,&hit)==HIT_NONE)quality-=12;
    }
    return quality;
}
static int aa_position_exits,aa_position_checks;
static float aa_position_safety;
static fix aa_pressure_shields;
static fix64 aa_pressure_until;
static void aa_pressure_update(void){
    fix shields=Players[Player_num].shields;
    if(aa_pressure_shields-shields>F1_0/2)aa_pressure_until=GameTime64+F1_0*5/2;
    aa_pressure_shields=shields;
}

static int aa_attack_position(int enemy,vms_vector *aim,vms_vector *target,float *speed){
    object *ship=ConsoleObject,*foe=&Objects[enemy];
    if(enemy!=aa_attack_object||foe->signature!=aa_position_signature){aa_attack_reset();aa_attack_object=enemy;aa_position_signature=foe->signature;}
    aa_attack_observed=*aim;aa_attack_seen=GameTime64;
    float distance=aa_len(&ship->pos,&foe->pos),minimum=f2fl(foe->size+ship->size)+10;
    int weapon=Players[Player_num].primary_weapon;
    float ideal=weapon==OMEGA_INDEX?36:weapon==HELIX_INDEX||weapon==SPREADFIRE_INDEX?42:weapon==GAUSS_INDEX||weapon==VULCAN_INDEX||weapon==FUSION_INDEX?70:55;
    float preferred=fmaxf(ideal,minimum+16);int close=distance<minimum;
    if(aa_attack_active){
        float remaining=aa_len(&ship->pos,&aa_attack_point);
        if(remaining<aa_attack_distance-1){aa_attack_distance=remaining;aa_attack_progress=GameTime64;}
        if(remaining<3||GameTime64>aa_position_until||GameTime64-aa_attack_progress>F1_0*5/2||!aa_visible(&aa_attack_point,ship->size)){
            aa_attack_remember();aa_attack_active=0;aa_attack_next=GameTime64+F1_0/2;
        }
    }
    if(!aa_attack_active&&GameTime64>=aa_attack_next){
        aa_attack_next=GameTime64+F1_0;
        int clear=aa_attack_lane(&ship->pos,ship->segnum,enemy,aim);
        int stalled=GameTime64-aa_damage_since>i2f(3)||
                    (aa_lane_since&&GameTime64-aa_lane_since>F1_0*4/5);
        int pressured=aa_pressure_until>GameTime64||aa_incoming>=0;
        int exits;float present=aa_position_quality(ship->pos,ship->segnum,*aim,&exits);aa_position_checks++;
        aa_position_safety=present;aa_position_exits=exits;
        if(close||!clear||stalled||(pressured&&exits<3)){
            aa_attack_plans++;float best=-1e9f;vms_vector selected=ship->pos;
            vms_vector shortlist[5];float shortlist_score[5];int shortlist_room[5],shortlist_lane[5],shortlist_count=0;
            vms_vector outward,up=aa_up_ready?aa_up:ship->orient.uvec,right;
            vm_vec_normalized_dir(&outward,&ship->pos,&foe->pos);vm_vec_cross(&right,&up,&outward);
            if(vm_vec_normalize(&right)<F1_0/10)right=ship->orient.rvec;
            vms_vector forward;vm_vec_cross(&forward,&right,&up);vm_vec_normalize(&forward);
            for(int ring=0;ring<3;ring++)for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
                if(!(x||y||z))continue;
                vms_vector direction={0,0,0};vm_vec_scale_add2(&direction,&right,i2f(x));vm_vec_scale_add2(&direction,&up,i2f(y));vm_vec_scale_add2(&direction,&forward,i2f(z));vm_vec_normalize(&direction);
                vms_vector candidate;vm_vec_scale_add(&candidate,ring==2?&foe->pos:&ship->pos,&direction,fl2f(ring==2?preferred:ring==1?26:12));
                float travel=aa_len(&candidate,&ship->pos),range=aa_len(&candidate,&foe->pos);
                if(travel<6||range<minimum-3||travel>95)continue;
                int room=find_point_seg(&candidate,ship->segnum);if(room<0||!aa_visible(&candidate,ship->size))continue;
                int lane=aa_attack_lane(&candidate,room,enemy,aim);
                vms_vector bearing;vm_vec_normalized_dir(&bearing,&foe->pos,&candidate);
                float score=(lane?150:0)-fabsf(range-preferred)*.65f-travel*.24f-fabsf(f2fl(vm_vec_dot(&bearing,&up)))*20;
                if(!lane&&!close)score-=40;
                for(int k=0;k<8;k++)if(aa_attack_visited_time[k]&&GameTime64-aa_attack_visited_time[k]<i2f(18)&&aa_len(&candidate,&aa_attack_visited[k])<9)score-=90;
                if(shortlist_count==5&&score<=shortlist_score[4])continue;
                int slot=shortlist_count<5?shortlist_count++:4;
                while(slot>0&&score>shortlist_score[slot-1]){
                    shortlist[slot]=shortlist[slot-1];shortlist_score[slot]=shortlist_score[slot-1];shortlist_room[slot]=shortlist_room[slot-1];shortlist_lane[slot]=shortlist_lane[slot-1];slot--;
                }
                shortlist[slot]=candidate;shortlist_score[slot]=score;shortlist_room[slot]=room;shortlist_lane[slot]=lane;
            }
            for(int j=0;j<shortlist_count;j++){
                int escapes;float safety=aa_position_quality(shortlist[j],shortlist_room[j],*aim,&escapes);aa_position_checks++;
                if(!close&&clear&&!stalled&&safety<present+10)continue;
                float score=shortlist_score[j]+safety*(pressured?1.3f:.8f)-(escapes==0?55:0);
                if(score>best){best=score;selected=shortlist[j];aa_position_safety=safety;aa_position_exits=escapes;}
            }
            if(best>-1e8f){aa_attack_point=selected;aa_attack_distance=aa_len(&ship->pos,&selected);aa_position_until=GameTime64+fl2f(aa_clamp(aa_attack_distance/17+.45f,1.1f,3.5f));aa_attack_progress=GameTime64;aa_attack_active=1;aa_attack_moves++;aa_reposition++;}
            else {aa_attack_failures++;aa_attack_next=GameTime64+F1_0;}
        }
    }
    if(aa_attack_active){*target=aa_attack_point;*speed=aa_arena?(close?20:17):(close?34:28);}
    if(GameTime64>=aa_status_next)EM_ASM(Module.autoAttack=({version:82,active:!!$0,target:$1,plans:$2,moves:$3,failures:$4,range:$5,minimum:$6,waypoint:[$7,$8,$9]});,aa_attack_active,enemy,aa_attack_plans,aa_attack_moves,aa_attack_failures,distance,minimum,f2fl(aa_attack_point.x),f2fl(aa_attack_point.y),f2fl(aa_attack_point.z));
    return aa_attack_active;
}

/* One cover maneuver: retreat -> brief shelter -> peek -> committed volley.
 * Its remembered bearing is frozen when sight is lost. The native sight and
 * barrel checks still authorize every shot independently. */
static int aa_cover_phase,aa_cover_enemy=-1,aa_cover_signature,aa_cover_count,aa_cover_peeks,aa_cover_returns;
static vms_vector aa_cover_hide,aa_cover_peek,aa_cover_observed;
static fix64 aa_cover_until,aa_cover_next,aa_cover_started,aa_cover_seen;
static int aa_cover_returned;
static void aa_cover_reset(void){aa_cover_phase=0;aa_cover_enemy=-1;aa_cover_next=GameTime64+i2f(3);}
/* Choose a sustained pass across the opponent's view. A closing rammer
 * calls for space immediately, even before the first hit. Otherwise keep
 * a good firing lane and use the least exposed side of the room. */
static vms_vector aa_pass_end,aa_pass_direction,aa_observed_motion;
static int aa_pass_enemy=-1,aa_pass_signature,aa_pass_kind,aa_pass_count,aa_breaks,aa_checks,aa_reacquired;
static fix64 aa_pass_until,aa_pass_next,aa_observed_time;
static int aa_checking;
/* Brief visual memory of the whole group, not just the current target.
 * An entry can inform a glance, never a shot or a route to a hidden robot. */
typedef struct {
    int id,signature,threat;
    fix64 seen,checked;
    vms_vector point,velocity;
} aa_glimpse;
static aa_glimpse aa_glimpses[8];
static vms_vector aa_glance_point;
static fix64 aa_glance_until,aa_glance_next,aa_last_hit_turn;
static int aa_glance_id=-1,aa_glance_sig,aa_glances,aa_found_again,aa_returns,aa_changes,aa_followups;
static int aa_glance_kind;
static void aa_observe(int id){
    object *o=&Objects[id];aa_glimpse *track=aa_glimpses;
    for(int j=0;j<8;j++){
        aa_glimpse *g=aa_glimpses+j;
        if(g->id==id&&g->signature==o->signature){track=g;break;}
        if(g->seen<track->seen)track=g;
    }
    if(track->id!=id||track->signature!=o->signature)track->checked=0;
    if(aa_glance_until>GameTime64&&aa_glance_id==id&&aa_glance_sig==o->signature){
        aa_found_again++;aa_glance_until=0;
    }
    track->id=id;track->signature=o->signature;track->point=o->pos;
    track->seen=GameTime64;track->threat=aa_threat(id);
    if(o->movement_type==MT_PHYSICS)track->velocity=o->mtype.phys_info.velocity;
    else vm_vec_zero(&track->velocity);
}
static int aa_check_flank(vms_vector route,vms_vector *aim){
    object *ship=ConsoleObject;
    if(GameTime64<aa_glance_until){
        vms_vector look;vm_vec_normalized_dir(&look,&aa_glance_point,&ship->pos);
        if(vm_vec_dot(&look,&ship->orient.fvec)<fl2f(.955f)&&aa_visible(&aa_glance_point,0)){
            *aim=aa_glance_point;return aa_glance_kind;
        }
        aa_glance_until=0;
    }
    if(GameTime64<aa_glance_next)return 0;
    aa_glance_next=GameTime64+F1_0/6;
    vms_vector course;vm_vec_normalized_dir(&course,&route,&ship->pos);
    float best=0;int choice=-1;vms_vector point;
    for(int j=0;j<8;j++){
        aa_glimpse *g=aa_glimpses+j;
        if(!g->seen||g->checked>=g->seen||GameTime64<g->seen)continue;
        float age=(double)(GameTime64-g->seen)/F1_0;
        if(age<.16f||age>(g->threat?4.2f:2.6f))continue;
        vms_vector p=g->point,dir;
        vm_vec_scale_add2(&p,&g->velocity,fl2f(fminf(.46f,age)));
        if(!aa_visible(&p,0))p=g->point;
        float distance=f2fl(vm_vec_normalized_dir(&dir,&p,&ship->pos));
        float turn=f2fl(vm_vec_dot(&dir,&ship->orient.fvec)),along=f2fl(vm_vec_dot(&dir,&course));
        if(distance<12||distance>106||turn>.91f||turn<-.28f||along<-.55f||!aa_visible(&p,0))continue;
        float value=1.3f+(g->threat?1.6f:0)+along+.6f*turn-.34f*age-.009f*distance;
        if(value>best){choice=j;point=p;best=value;}
    }
    if(choice>=0){
        aa_glimpse *g=aa_glimpses+choice;g->checked=GameTime64;
        aa_glance_id=g->id;aa_glance_sig=g->signature;aa_glance_kind=1;aa_glances++;
    }else{
        /* On the way back to a place where a shot landed, check the
         * approach it came from before crossing the same opening. */
        if(!aa_exposure.time||aa_exposure.checked||GameTime64-aa_exposure.time<i2f(6)||
           GameTime64-aa_exposure.time>i2f(90))return 0;
        vms_vector approach;float distance=f2fl(vm_vec_normalized_dir(&approach,&aa_exposure.spot,&ship->pos));
        if(distance<8||distance>60||vm_vec_dot(&course,&approach)<fl2f(.55f))return 0;
        vm_vec_scale_add(&point,&aa_exposure.spot,&aa_exposure.bearing,i2f(25));
        if(!aa_visible(&point,0))return 0;
        aa_exposure.checked=1;aa_glance_id=-1;aa_glance_kind=2;aa_returns++;
    }
    aa_glance_point=*aim=point;
    aa_glance_until=GameTime64+fl2f(.72f);aa_glance_next=GameTime64+fl2f(1.9f);
    return aa_glance_kind;
}
static void aa_end_pass(void){
    aa_pass_enemy=-1;aa_pass_until=aa_pass_next=0;aa_pass_kind=0;
}
static int aa_cross_pass(int enemy,vms_vector *target,float *speed){
    object *ship=ConsoleObject,*foe=&Objects[enemy];
    vms_vector line;float range=f2fl(vm_vec_normalized_dir(&line,&foe->pos,&ship->pos));
    float closing=foe->movement_type==MT_PHYSICS?-f2fl(vm_vec_dot(&line,&foe->mtype.phys_info.velocity)):0;
    int rushed=range<(aa_arena?27:22)||range-fmaxf(0,closing)*.75f<(aa_arena?32:27);
    int pressure=aa_pressure_until>GameTime64||aa_threat(enemy)||aa_sight_count>1;
    if(enemy!=aa_pass_enemy||foe->signature!=aa_pass_signature){
        aa_end_pass();aa_pass_enemy=enemy;aa_pass_signature=foe->signature;
        vm_vec_zero(&aa_pass_direction);
    }
    if(!rushed&&(range>96||(!pressure&&range>(aa_arena?55:68))||vm_vec_dot(&line,&ship->orient.fvec)<F1_0/2))return 0;
    /* If this pass just got us hit, break the pattern. A short cooldown
     * prevents a stream of impacts from making us change sides every frame. */
    int exposed=!aa_arena&&aa_exposure.time&&GameTime64>=aa_exposure.time&&
        GameTime64-aa_exposure.time<i2f(3)&&vm_vec_dot(&line,&aa_exposure.bearing)>F1_0/3;
    if(exposed&&aa_pass_kind==1&&aa_exposure.time>aa_last_hit_turn&&
       GameTime64-aa_last_hit_turn>F1_0*3/4&&vm_vec_dot(&aa_pass_direction,&aa_exposure.drift)>F1_0/2){
        aa_last_hit_turn=GameTime64;aa_pass_kind=0;aa_pass_next=0;
    }
    if(aa_pass_kind&&(GameTime64>=aa_pass_until||aa_len(&aa_pass_end,&ship->pos)<4||
        (rushed&&aa_pass_kind==1)||!aa_visible(&aa_pass_end,ship->size))){
        aa_pass_kind=0;aa_pass_next=GameTime64+(rushed?0:aa_arena?F1_0/6:F1_0/15);
    }
    if(!aa_pass_kind&&GameTime64>=aa_pass_next){
        aa_pass_next=GameTime64+F1_0/5;
        vms_vector right,up;
        vm_vec_cross(&right,&ship->orient.uvec,&line);
        if(vm_vec_normalize(&right)<F1_0/8)right=ship->orient.rvec;
        vm_vec_cross(&up,&line,&right);vm_vec_normalize(&up);
        float best=-1e6f;vms_vector selected,heading;
        vms_vector crossing=aa_observed_motion;
        vm_vec_scale_add2(&crossing,&line,-vm_vec_dot(&crossing,&line));
        float weight=aa_clamp(f2fl(vm_vec_normalize(&crossing))/20,0,1);
        /* Test a small fan, including climbs and descents in narrow shafts.
         * Prefer continuing an open pass over reversing at every update. */
        for(int i=0;i<9;i++){
            if(i==8&&!rushed)break;
            static const int dx[]={-1,1,-1,1,-1,1,0,0,0},dy[]={0,0,1,1,-1,-1,1,-1,0};
            vms_vector d;vm_vec_copy_scale(&d,&right,i2f(dx[i]));
            vm_vec_scale_add2(&d,&up,i2f(dy[i]));vm_vec_normalize(&d);
            float radial=rushed?-.95f:aa_arena?aa_clamp((range-52)*.021f,-.5f,.68f):aa_clamp((range-36)*.037f,-.42f,1.58f);
            vm_vec_scale_add2(&d,&line,fl2f(radial));vm_vec_normalize(&d);
            float length=aa_travel_clearance(d,aa_arena?(rushed?24:19):(rushed?35:33),NULL)-1.5f;
            if(length<7)continue;
            vms_vector candidate;vm_vec_scale_add(&candidate,&ship->pos,&d,fl2f(length));
            if(!aa_visible(&candidate,ship->size))continue;
            int room=find_point_seg(&candidate,ship->segnum);if(room<0)continue;
            fvi_query q={&candidate,&foe->pos,room,0,ship-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
            if(find_vector_intersection(&q,&hit)!=HIT_NONE)continue;
            int exits;float safety=aa_position_quality(candidate,room,foe->pos,&exits);
            float score=length+safety*.42f+(dy[i]?0:3)+f2fl(vm_vec_dot(&d,&aa_pass_direction))*6+
                f2fl(vm_vec_dot(&d,&ship->mtype.phys_info.velocity))*.22f;
            if(rushed)score+=.54f*aa_len(&candidate,&foe->pos);
            if(!aa_arena){
                /* Match a crossing contact's drift to keep it in view, or
                 * slip out of the direction that was just intercepted. */
                if(!rushed)score+=weight*10*f2fl(vm_vec_dot(&d,&crossing));
                if(exposed)score-=22*f2fl(vm_vec_dot(&d,&aa_exposure.drift));
            }
            if(score>best){best=score;selected=candidate;heading=d;}
        }
        if(best>-1e5f){
            if(exposed&&vm_vec_dot(&heading,&aa_exposure.drift)<-F1_0/4)aa_changes++;
            aa_pass_direction=heading;aa_pass_end=selected;aa_pass_kind=rushed?2:1;
            aa_pass_until=GameTime64+fl2f(rushed?1.05f:1.45f);aa_pass_count++;
            if(rushed)aa_breaks++;
        }
    }
    if(!aa_pass_kind)return 0;
    *target=aa_pass_end;
    *speed=aa_arena?(aa_pass_kind==2?27:pressure?18:13):(aa_pass_kind==2?44:pressure?41:37);
    return aa_pass_kind;
}
static int aa_sheltered(vms_vector point,int room,vms_vector observed){
    fvi_query q={&point,&observed,room,0,ConsoleObject-Objects,NULL,FQ_TRANSPOINT};fvi_info hit;
    if(find_vector_intersection(&q,&hit)!=HIT_WALL)return 0;
    /* A wall at the far end is not nearby cover. */
    return aa_len(&point,&hit.hit_pnt)<28;
}
static int aa_cover_plan(int enemy,vms_vector observed){
    if(GameTime64<aa_cover_next)return 0;aa_cover_next=GameTime64+F1_0;
    object *ship=ConsoleObject;vms_vector away,right,up=aa_up_ready?aa_up:ship->orient.uvec;
    vm_vec_normalized_dir(&away,&ship->pos,&observed);vm_vec_cross(&right,&up,&away);
    if(vm_vec_normalize(&right)<F1_0/10)right=ship->orient.rvec;
    vms_vector peek=ship->pos;int peekroom=ship->segnum;
    if(!aa_attack_lane(&peek,peekroom,enemy,&observed)){
        if(!aa_attack_active)return 0;peek=aa_attack_point;peekroom=find_point_seg(&peek,peekroom);
        if(peekroom<0||!aa_attack_lane(&peek,peekroom,enemy,&observed))return 0;
    }
    float best=-1e9f;vms_vector chosen=peek;
    for(int axis=0;axis<2;axis++)for(int sign=-1;sign<=1;sign+=2)for(int step=0;step<3;step++){
        vms_vector hide=peek;vm_vec_scale_add2(&hide,axis?&up:&right,i2f(sign*(10+step*7)));
        vm_vec_scale_add2(&hide,&away,i2f(6));
        int room=find_point_seg(&hide,peekroom);
        if(room<0||!aa_visible(&hide,ship->size)||!aa_hull_path(&hide,room,&peek,ship->size)||!aa_sheltered(hide,room,observed))continue;
        int exits;float quality=aa_position_quality(hide,room,observed,&exits);
        float value=quality-aa_len(&ship->pos,&hide)*.8f-(axis?8:0);
        if(exits&&value>best){best=value;chosen=hide;}
    }
    if(best<-1e8f)return 0;
    aa_cover_hide=chosen;aa_cover_peek=peek;aa_cover_observed=observed;
    aa_cover_enemy=enemy;aa_cover_signature=Objects[enemy].signature;
    aa_cover_phase=1;aa_cover_started=aa_cover_seen=GameTime64;aa_cover_until=GameTime64+i2f(3);
    aa_cover_returned=0;aa_cover_count++;aa_attack_active=0;return 1;
}
static int aa_cover_step(int enemy,vms_vector *target,vms_vector *aim,float *speed){
    if(!aa_cover_phase)return 0;
    if(!aa_combat_object(aa_cover_enemy)||Objects[aa_cover_enemy].signature!=aa_cover_signature||
       Control_center_destroyed||GameTime64-aa_cover_started>i2f(7)||GameTime64-aa_cover_seen>i2f(4)||
       (enemy>=0&&enemy!=aa_cover_enemy)) {aa_cover_reset();return 0;}
    if(enemy==aa_cover_enemy&&aa_can_see(enemy)){aa_cover_observed=Objects[enemy].pos;aa_cover_seen=GameTime64;}
    vms_vector point=aa_cover_phase<=2?aa_cover_hide:aa_cover_peek;
    if(!aa_visible(&point,ConsoleObject->size)){aa_cover_reset();return 0;}
    float remaining=aa_len(&point,&ConsoleObject->pos);
    if(aa_cover_phase==1&&(remaining<3||GameTime64>=aa_cover_until)){
        if(remaining>=5||!aa_sheltered(ConsoleObject->pos,ConsoleObject->segnum,aa_cover_observed)){aa_cover_reset();return 0;}
        aa_cover_phase=2;
        aa_cover_until=GameTime64+fl2f(aa_arena?.40f:aa_incoming>=0?aa_clamp(aa_incoming_time+.07f,.16f,.5f):.16f);
    }
    if(aa_cover_phase==2&&GameTime64>=aa_cover_until){aa_cover_phase=3;aa_cover_until=GameTime64+i2f(2);aa_cover_peeks++;remaining=aa_len(&aa_cover_peek,&ConsoleObject->pos);}
    if(aa_cover_phase==3&&(remaining<3||GameTime64>=aa_cover_until)){
        if(remaining>=5){aa_cover_reset();return 0;}
        aa_cover_phase=4;aa_cover_until=GameTime64+fl2f(aa_arena?1.2f:.82f);
    }
    if(aa_cover_phase==4){
        if(aa_incoming>=0&&aa_incoming_time<.7f&&!aa_cover_returned){
            aa_cover_phase=1;aa_cover_returned=1;aa_cover_returns++;aa_cover_until=GameTime64+i2f(2);
        }else if(GameTime64>=aa_cover_until){aa_cover_reset();return 0;}
    }
    *target=aa_cover_phase<=2?aa_cover_hide:aa_cover_peek;*speed=aa_cover_phase==2||aa_cover_phase==4?0:aa_arena?18:29;
    /* Watch the exposed corner while tucked, not the opponent through a wall. */
    static fix64 settle;static int corner;
    if(enemy>=0&&aa_visible(&aa_cover_observed,0)){corner=0;settle=GameTime64+F1_0/2;}
    else if(GameTime64>=settle||GameTime64<settle-F1_0)corner=1;
    *aim=corner?aa_cover_peek:aa_cover_observed;
    /* Nothing to look at yet: hold the heading rather than hunt about. */
    if(aa_len(aim,&ConsoleObject->pos)<5||!aa_visible(aim,0))vm_vec_scale_add(aim,&ConsoleObject->pos,&ConsoleObject->orient.fvec,i2f(40));
    return 1;
}

/* Keep the perch inside the room and clear of the core's collision
 * sphere. A lateral retreat may take us behind an opaque illusion. */
static void aa_core_stance(object *core,vms_vector *target,float *speed){
    int room=ConsoleObject->segnum;
    vms_vector center,axis,perch;
    compute_segment_center(&center,&Segments[room]);
    fix reach=core->size+ConsoleObject->size;
    if(vm_vec_normalized_dir(&axis,&center,&core->pos)<F1_0)
        vm_vec_normalized_dir(&axis,&ConsoleObject->pos,&core->pos);
    for(int gap=15;gap>=3;gap-=3){
        vm_vec_scale_add(&perch,&core->pos,&axis,reach+i2f(gap));
        if(find_point_seg(&perch,room)!=room||!aa_visible(&perch,ConsoleObject->size))continue;
        *target=perch;*speed=aa_len(&perch,&ConsoleObject->pos)>2?24:0;return;
    }
    *speed=0;
}

void astra_auto_frame(void){
    if(!astra_auto_enabled()||!ConsoleObject)return;
    aa_arena=EM_ASM_INT(return !!Module.arenaDemo)&&(Game_mode&GM_MULTI)&&!(Game_mode&GM_MULTI_COOP);
    memset(&Controls,0,sizeof Controls);
    if(Player_is_dead||aa_level!=Current_level_num){
        aa_cross_room=-1;
        if(aa_level!=Current_level_num)memset(&aa_exposure,0,sizeof aa_exposure);
        if(!aa_dead_since||aa_level!=Current_level_num)memset(aa_glimpses,0,sizeof aa_glimpses);
        aa_glance_until=aa_glance_next=aa_last_hit_turn=0;aa_glance_id=-1;
        if(!aa_dead_since||aa_level!=Current_level_num)memset(aa_retries,0,sizeof aa_retries);
        aa_end_pass();aa_observed_time=0;aa_checking=0;aa_lock_seen=0;
        aa_last_target=-1;aa_lane_since=0;
    }
    if(Player_is_dead){
        aa_motion_ready=0;aa_line_count=0;aa_line_room=-1;aa_line_next=0;aa_cover_reset();aa_fire_reset();aa_pressure_until=0;aa_pressure_shields=Players[Player_num].shields;
        aa_sense_next=aa_evade_next=aa_gaze_next=aa_evade_until=aa_boost_until=aa_gaze_until=0;aa_incoming=-1;aa_gaze_room=-1;aa_reaction=0;
        aa_contact_until=aa_contact_next=0;aa_commit_live=0;aa_pending_missile=-1;aa_weapon_next=aa_missile_next=0;aa_watch_until=0;aa_up_ready=0;
        if(!aa_dead_since){aa_dead_since=GameTime64;aa_deaths++;}
        /* Let the explosion play, then get the pilot back into the action. */
        if(Player_exploded&&GameTime64-aa_dead_since>i2f(5))Death_sequence_aborted=1;
        EM_ASM(window.astraAutoStatus?.("Ship lost - relaunching",$0,$1,$2,$3);,aa_seen,aa_deaths,aa_kills,aa_collects);
        return;
    }
    if(aa_dead_since){
        aa_return_room=!aa_arena&&aa_level==Current_level_num?aa_segment:-1;
        aa_attack_reset();aa_route_reset();aa_flare_next=GameTime64+i2f(3);aa_door_flare_next=0;aa_door_flare_wall=-1;
    }
    if(aa_dead_since){aa_sliding=0;aa_slide_until=0;aa_slide_goal=-2;aa_escape_until=0;aa_escape_room=-1;aa_arsenal_signature=-1;aa_combat_target=-1;aa_next=0;aa_pick_object=aa_object=aa_goal=-1;aa_up_ready=0;aa_last_kills=aa_kill_total();aa_weapon_next=GameTime64+F1_0;}
    aa_dead_since=0;if(Endlevel_sequence)return;
    if(aa_level!=Current_level_num){
        aa_motion_ready=0;aa_line_count=0;aa_line_room=-1;aa_line_next=0;aa_cover_reset();aa_fire_reset();aa_pressure_until=0;aa_pressure_shields=Players[Player_num].shields;
        aa_attack_reset();
        aa_sense_next=aa_evade_next=aa_gaze_next=aa_evade_until=aa_boost_until=aa_boost_next=aa_gaze_until=0;aa_incoming=-1;aa_gaze_room=-1;
        aa_sliding=0;aa_slide_until=0;aa_slide_goal=-2;aa_escape_until=0;aa_escape_room=-1;memset(aa_blocked,0,sizeof aa_blocked);
        aa_weapon_next=GameTime64+F1_0;aa_missile_next=0;aa_pending_missile=-1;aa_watch_until=0;aa_up_ready=0;
        aa_last_target=-1;aa_last_kills=aa_kill_total();aa_weapon_changed=GameTime64;
        aa_arsenal_signature=-1;aa_recent_attacker=aa_combat_target=-1;memset(aa_attack_until,0,sizeof aa_attack_until);
        memset(aa_combat_defer,0,sizeof aa_combat_defer);memset(aa_engage_signature,255,sizeof aa_engage_signature);memset(aa_engage_elapsed,0,sizeof aa_engage_elapsed);
        aa_flare_next=GameTime64+i2f(2);aa_door_flare_next=0;aa_door_flare_wall=-1;
        aa_contact_until=aa_contact_next=0;aa_commit_live=0;aa_level=Current_level_num;aa_level_since=GameTime64;aa_next=aa_status_next=0;aa_segment=-1;aa_seen=0;
        memset(aa_visits,0,sizeof aa_visits);memset(aa_visit_time,0,sizeof aa_visit_time);memset(aa_ignore,0,sizeof aa_ignore);memset(aa_wall_seen,0,sizeof aa_wall_seen);
        memset(aa_item_seen,0,sizeof aa_item_seen);
        memset(aa_explore_defer,0,sizeof aa_explore_defer);aa_explore_retry=aa_return_room=-1;
        memset(aa_door_retry,0,sizeof aa_door_retry);
        aa_last=ConsoleObject->pos;aa_stuck_since=GameTime64;aa_route_reset();
    }
    aa_demo_arsenal();aa_sense_fire();aa_pressure_update();
    /* Keep a confirmed destruction in frame before moving to the next target.
     * This is a short tactical pause, cancelled by an immediate close threat. */
    int confirmed=0;
    if(aa_kill_total()>aa_last_kills && aa_combat_target>=0){
        object *last=&Objects[aa_combat_target];
        if(last->signature!=aa_combat_signature || !aa_hostile(aa_combat_target) || last->shields<0){
            /* A glance at the wreck, not a stare: a second and a half after every
             * kill had the ship idling through a good part of each fight. */
            confirmed=1;
            aa_watch_point=aa_last_foe;aa_watch_until=GameTime64+fl2f(aa_arena?.6f:.14f);aa_watch_count++;aa_pending_missile=-1;
            for(int i=0;i<8;i++)if(aa_glimpses[i].id==aa_combat_target)aa_glimpses[i].seen=0;
        }
    }
    aa_last_kills=aa_kill_total();
    int seg=ConsoleObject->segnum;
    if(seg!=aa_segment){if(!aa_visits[seg])aa_seen++;aa_visits[seg]++;aa_segment=seg;aa_next=0;}
    aa_route_watch();
    if(GameTime64>=aa_next||aa_goal<0)aa_plan();
    aa_mode=aa_route_mode;vm_vec_zero(&aa_target_velocity);
    vms_vector target;compute_segment_center(&target,&Segments[seg]);
    int door=-1,obstructed=0,side_crossing=0,route_next=-1;
    vms_vector opening=target;
    if(aa_goal>=0){
        if(seg==aa_goal){
            if(aa_object>=0 && Objects[aa_object].type!=OBJ_NONE)target=Objects[aa_object].pos;
            if(aa_wall>=0){
                int side=Walls[aa_wall].sidenum;aa_switch_point(aa_wall,&target);
                if(WALL_IS_DOORWAY(&Segments[Walls[aa_wall].segnum],side)&WID_FLY_FLAG)
                    vm_vec_scale_add2(&target,&Segments[seg].sides[side].normals[0],-ConsoleObject->size-i2f(8));
            }
        }else{
            int next=aa_next_room(seg);
            route_next=next;
            for(int s=0;s<6;s++)if(Segments[seg].children[s]==next){
                compute_center_point_on_side(&target,&Segments[seg],s);
                vms_vector beyond,dir;compute_segment_center(&beyond,&Segments[next]);vm_vec_sub(&dir,&beyond,&target);vm_vec_normalize(&dir);
                if(!(WALL_IS_DOORWAY(&Segments[seg],s)&WID_FLY_FLAG))door=Segments[seg].sides[s].wall_num;
                vm_vec_scale_add2(&target,&dir,door>=0?-ConsoleObject->size-i2f(2):ConsoleObject->size+i2f(2));
                /* First center the hull on the approach side if a ledge clips
                 * the swept crossing. Never drive blindly through a corner. */
                if(door<0&&!aa_visible(&target,ConsoleObject->size)){
                    opening=target;
                    /* An open but very shallow cell can fit the hull across
                     * its threshold even if the usual point is past its back
                     * wall. Verify the shorter crossing with the full hull. */
                    vms_vector threshold;compute_center_point_on_side(&threshold,&Segments[seg],s);
                    vm_vec_scale_add2(&threshold,&dir,i2f(2));
                    if(!aa_arena&&find_point_seg(&threshold,seg)==next&&aa_visible(&threshold,ConsoleObject->size)){
                        target=threshold;break;
                    }
                    if(!aa_arena&&aa_pass_around(&target,next)){side_crossing=1;break;}
                    obstructed=!aa_arena;
                    vms_vector approach;compute_center_point_on_side(&approach,&Segments[seg],s);
                    vm_vec_scale_add2(&approach,&Segments[seg].sides[s].normals[0],ConsoleObject->size+i2f(3));
                    if(aa_visible(&approach,ConsoleObject->size))target=approach;
                    else compute_segment_center(&target,&Segments[seg]);
                }
                break;
            }
        }
    }
    if(ag.routed&&ag.state==AG_FETCH&&ag.cage>=0&&!(Walls[ag.cage].flags&WALL_BLASTED)){
        wall *grate=&Walls[ag.cage];vms_vector face,near,dir;
        vms_vector normal=Segments[grate->segnum].sides[grate->sidenum].normals[0];
        compute_center_point_on_side(&face,&Segments[grate->segnum],grate->sidenum);
        vm_vec_scale_add(&near,&face,&normal,F1_0/2);
        float distance=f2fl(vm_vec_normalized_dir(&dir,&ConsoleObject->pos,&face));
        /* Start shooting from the approach tunnel. The last cell can
         * be shorter than our muzzle standoff. */
        if(seg==aa_goal||(distance<58&&vm_vec_dot(&dir,&normal)>F1_0/2&&aa_visible(&near,0))){
            door=ag.cage;
            vm_vec_scale_add(&target,&face,&normal,i2f(16));
            if(!aa_visible(&target,ConsoleObject->size)){
                if(distance>12)vm_vec_scale_add(&target,&face,&dir,i2f(12));
                else compute_segment_center(&target,&Segments[seg]);
            }
        }
    }
    int flare_door=aa_flare_door(door,0)?door:-1;
    /* Look through several open portals instead of stopping at every room.
     * A swept ship-radius ray keeps the shortcut inside the actual mine. */
    if(door<0 && aa_goal>=0 && seg!=aa_goal){
        int path[MAX_SEGMENTS],count=0,at=aa_goal;
        while(at>=0&&at!=seg&&count<MAX_SEGMENTS){path[count++]=at;at=aa_parent[at];}
        int from=seg,clear_course=1;
        if(at==seg)for(int p=count-1;p>=0&&p>=count-4;p--){
            int next=path[p],side=-1;for(int j=0;j<6;j++)if(Segments[from].children[j]==next){side=j;break;}
            if(side<0)break;
            if(!(WALL_IS_DOORWAY(&Segments[from],side)&WID_FLY_FLAG)){
                int w=Segments[from].sides[side].wall_num;if(aa_flare_door(w,0))flare_door=w;break;
            }
            /* The last cell before an exit door can be shallower than the
             * hull. Stop extending the flight path at the first obstruction,
             * but keep checking the route for a door within flare range.
             * The flare still needs its own clear ray from the barrel. */
            if(clear_course){
                vms_vector candidate;compute_segment_center(&candidate,&Segments[next]);
                if(aa_len(&candidate,&ConsoleObject->pos)>95||!aa_visible(&candidate,ConsoleObject->size)){
                    if(!Control_center_destroyed||aa_arena)break;
                    clear_course=0;
                }else{target=candidate;obstructed=side_crossing=0;}
            }
            from=next;
        }
    }
    aa_line_active=0;
    if(door<0&&flare_door<0&&!Control_center_destroyed&&aa_goal>=0&&seg!=aa_goal)aa_line_active=aa_flight_line(&target);
    if(aa_line_active)obstructed=side_crossing=0;
    /* A rejected collision or a stalled approach must not hold the pilot in
     * an orbit. Object signatures prevent cooldowns leaking to reused slots. */
    if(aa_object>=0 && aa_mode==1){
        object *pickup=&Objects[aa_object];float distance=aa_len(&pickup->pos,&ConsoleObject->pos);
        if(aa_pick_object!=aa_object||aa_pick_signature!=pickup->signature){
            aa_pick_object=aa_object;aa_pick_signature=pickup->signature;
            aa_pick_distance=distance;aa_pick_progress=GameTime64;aa_pick_contact=0;
        }
        if(distance<aa_pick_distance-1){aa_pick_distance=distance;aa_pick_progress=GameTime64;}
        /* A key behind several bends is approached through portals, not along
         * its straight-line distance. Only time out the final local approach. */
        if(seg!=pickup->segnum){aa_pick_progress=GameTime64;aa_pick_distance=distance;}
        if(seg==pickup->segnum && distance<f2fl(ConsoleObject->size+pickup->size)+1){
            if(!aa_pick_contact)aa_pick_contact=GameTime64;
        }else aa_pick_contact=0;
        if(pickup->type!=OBJ_POWERUP || !aa_pickup_need(&Players[Player_num],pickup,GameTime64))aa_next=0;
        else if(GameTime64-aa_pick_progress>i2f(6)||(aa_pick_contact&&GameTime64-aa_pick_contact>F1_0))aa_skip_pickup(aa_object,30);
    }else aa_pick_object=-1;

    /* Weigh the visible threats. The guide-bot is never a target. */
    int contact=aa_contact_until>GameTime64;
    /* Only now, after the renderer confirms sight, associate a bearing with
     * a robot and allow ordinary retaliation and native barrel checks. */
    if(contact)for(int i=0;i<=Highest_object_index;i++)if(aa_hostile(i)&&aa_can_see(i)&&aa_visible(&Objects[i].pos,0)){
        vms_vector bearing;float distance=f2fl(vm_vec_normalized_dir(&bearing,&Objects[i].pos,&ConsoleObject->pos));
        if(distance<115&&vm_vec_dot(&bearing,&aa_contact_direction)>F1_0/3){
            astra_auto_attacked(&Objects[i]);aa_combat_defer[i]=0;
            aa_combat_target=-1;aa_contact_until=0;aa_contact_next=GameTime64+i2f(2);
            aa_contact_acquired++;contact=0;break;
        }
    }
    int enemy=-1;float threat=0;
    for(int i=0;i<=Highest_object_index;i++){
        object *o=&Objects[i];if(!aa_combat_object(i))continue;
        if(o->flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING))continue;
        if(o->type==OBJ_ROBOT&&Robot_info[o->id].companion)continue;
        if(!aa_can_see(i)||(aa_combat_defer[i]>GameTime64&&aa_combat_defer_signature[i]==o->signature))continue;
        float d=aa_len(&o->pos,&ConsoleObject->pos);
        if(!aa_arena&&aa_hostile(i)&&d<135)aa_observe(i);
        /* A visible rear pursuer merits attention, without needing a hit first.
         * Occlusion was checked this render; no hidden location is consulted. */
        int rear=(aa_sighted[i]&2)&&aa_hostile(i);
        vms_vector toward;vm_vec_normalized_dir(&toward,&ConsoleObject->pos,&o->pos);
        int pursuing=rear&&(d<45||vm_vec_dot(&toward,&o->orient.fvec)>fl2f(.86f));
        /* A distant ship drifting across the rear display is not worth turning
         * round for: by the time the nose is there it has gone. */
        if(aa_sighted[i]==2&&!pursuing&&!aa_threat(i)&&d>70)continue;
        float s=(aa_threat(i)?12.f:pursuing?4.f:o->type==OBJ_CNTRLCEN?2.f:1.f)/(d+24);
        float facing=-f2fl(vm_vec_dot(&toward,&ConsoleObject->orient.fvec));
        float closing=o->movement_type==MT_PHYSICS?f2fl(vm_vec_dot(&toward,&o->mtype.phys_info.velocity)):0;
        /* Finish an exposed, wounded contact before chasing a fresh one.
         * A bot bearing down on us outranks a distant shooter. */
        if(aa_hostile(i)){
            s*=1.f+.5f*fmaxf(0,facing);
            if(o->shields<i2f(22)&&facing>.84f)s*=1.65f;
            if(d<24||(closing>12&&d-.8f*closing<24))s+=10.f/(d+22);
        }
        if(!aa_arena&&aa_hostile(i)){
            /* Finish a clear shot or pick up the next contact already in
             * the sights before spending a turn on a distant pursuer. */
            if(facing>.95f&&aa_visible(&o->pos,0))s*=confirmed?3.3f:1.65f;
            if(aa_threat(i)&&i==aa_recent_attacker&&facing>.2f)s*=1.3f;
        }
        if(ag.routed&&i==ag.lead&&ag_carrier(i))s*=facing>.5f?26:12;
        if(i==aa_combat_target&&o->signature==aa_combat_signature)s*=1.5f;
        if(s>threat){threat=s;enemy=i;}
    }
    int locked=aa_combat_target,hold_lock=0;
    if(aa_combat_object(locked) && Objects[locked].signature==aa_combat_signature &&
       aa_can_see(locked)&&aa_combat_defer[locked]<=GameTime64){
        int urgent=enemy>=0&&enemy!=locked&&aa_threat(enemy)&&
            aa_len(&Objects[enemy].pos,&ConsoleObject->pos)<48&&
                (aa_len(&Objects[locked].pos,&ConsoleObject->pos)>65||!aa_threat(locked))&&GameTime64-aa_target_since>F1_0/2;
        /* With one opponent ahead and another close behind, the pilot used
         * to swap between them every second, half-turning toward each and
         * finishing neither. It now leaves the one in front only after two
         * and a half seconds on it, and only for one that is clearly nearer
         * or when the one in front has not hit it. */
        float rear_range=enemy>=0?aa_len(&Objects[enemy].pos,&ConsoleObject->pos):0,held_range=aa_len(&Objects[locked].pos,&ConsoleObject->pos);
        if(enemy>=0&&enemy!=locked&&aa_hostile(enemy)&&GameTime64-aa_target_since>F1_0/3){
            int blocked=aa_lane_since&&GameTime64-aa_lane_since>F1_0*4/5;
            if((rear_range<23&&held_range>42)||(blocked&&aa_sighted[enemy]==1&&rear_range<held_range&&
                aa_visible(&Objects[enemy].pos,0)))urgent=1;
            if(!aa_arena&&(aa_sighted[enemy]&1)&&aa_visible(&Objects[enemy].pos,0)&&
               ((aa_lane_since&&GameTime64-aa_lane_since>F1_0/2)||!(aa_sighted[locked]&1)))urgent=1;
            if(Objects[locked].shields<i2f(22)&&GameTime64-aa_damage_since<F1_0/3&&rear_range>18)urgent=0;
        }
        if(ag.routed&&enemy>=0&&enemy==ag.lead&&enemy!=locked&&ag_carrier(enemy)&&
            (aa_sighted[enemy]&1)&&held_range>22&&aa_visible(&Objects[enemy].pos,0))urgent=1;
        if(!urgent&&!(enemy>=0&&enemy!=locked&&(aa_sighted[enemy]&2)&&rear_range<38&&GameTime64-aa_target_since>F1_0*5/2&&
            (rear_range+12<held_range||!aa_threat(locked))))enemy=locked;
        aa_lock_seen=GameTime64;
    }else if(aa_combat_object(locked)&&Objects[locked].signature==aa_combat_signature&&aa_combat_defer[locked]<=GameTime64&&
             GameTime64-aa_lock_seen<F1_0*2/5&&GameTime64>=aa_lock_seen&&enemy>=0&&enemy!=locked&&
             !(aa_threat(enemy)&&aa_len(&Objects[enemy].pos,&ConsoleObject->pos)<48)){
        /* The opponent being fought dropped out of sight for a frame or two.
         * Taking another at once, and the first again when it reappeared, was
         * two swings of the nose for nothing: wait a moment, looking where it was. */
        hold_lock=1;enemy=-1;
    }
    /* Keep thrust on the route through a timed door, with independent aim.
     * The robot obstructing the ship gets priority over a distant pursuer. */
    int timed=aa_phase==AA_TIMED_CROSSING;
    if(timed){
        int blocker=aa_exit_blocker(obstructed?opening:target);
        if(blocker>=0)enemy=blocker;
        else if(enemy>=0&&(!(aa_sighted[enemy]&1)||
                (!aa_threat(enemy)&&aa_len(&Objects[enemy].pos,&ConsoleObject->pos)>32)))enemy=-1;
        hold_lock=0;aa_watch_until=0;aa_pending_missile=-1;
        if(aa_cover_phase)aa_cover_reset();
        if(aa_attack_active)aa_attack_reset();
    }
    if(!hold_lock){
        if(enemy!=aa_last_target){aa_target_since=GameTime64;aa_last_target=enemy;aa_lane_since=0;aa_damage_since=GameTime64;aa_enemy_health=enemy>=0?Objects[enemy].shields:0;}
        aa_combat_target=enemy;if(enemy>=0){aa_combat_signature=Objects[enemy].signature;aa_last_foe=Objects[enemy].pos;}
    }
    /* A nearer one has to stay in the rear display for a moment first. */
    if(enemy>=0&&aa_sighted[enemy]==2&&!aa_threat(enemy)&&GameTime64-aa_target_since<fl2f(aa_arena?.4f:.12f))enemy=-1;
    if(!aa_arena&&enemy>=0){
        if(confirmed)aa_followups++;
        for(int i=0;i<8;i++)if(aa_glimpses[i].id==enemy)aa_glimpses[i].checked=GameTime64;
    }
    if(aa_pending_missile>=0&&!aa_can_see(aa_pending_target))aa_pending_missile=-1;
    int exit_fight=0;
    if(Control_center_destroyed&&!aa_arena){
        enemy=obstructed?aa_exit_blocker(opening):-1;
        aa_pending_missile=-1;aa_combat_target=enemy;
        if(enemy>=0){aa_combat_signature=Objects[enemy].signature;exit_fight=1;}
    }
    int chase_carrier=ag.routed&&enemy>=0&&enemy==ag.lead&&ag_carrier(enemy);
    vms_vector mission_course=target;
    float speed=Control_center_destroyed?64:aa_line_active?aa_line_limit:aa_arena?52:76;
    vms_vector aim=target;int attacking=0,flanking=0,searching=0;
    if(aa_wall>=0&&seg==aa_goal&&aa_switch_shootable(aa_wall)){
        if(Walls[aa_wall].segnum!=seg){
            aa_choose_weapon(aa_len(&aim,&ConsoleObject->pos),-1);
            target=aa_switch_stance(aa_wall,&aim);speed=aa_len(&target,&ConsoleObject->pos)>1?15:0;
        }else speed=aa_len(&target,&ConsoleObject->pos)>24?20:0;
    }
    if(aa_phase==6&&seg==aa_goal&&aa_len(&target,&ConsoleObject->pos)<8)speed=0;
    /* A fly-through illusion can conceal the whole chamber. Cross it
     * before stopping to look for the core. Never aim through that wall. */
    int inside_core=!ag.routed&&aa_phase==3&&seg==aa_mission&&aa_object<0&&
        aa_object_available(aa_mission_object)&&Objects[aa_mission_object].type==OBJ_CNTRLCEN;
    if(inside_core&&enemy<0&&aa_visible(&Objects[aa_mission_object].pos,0)){
        aim=Objects[aa_mission_object].pos;searching=1;
        aa_core_stance(&Objects[aa_mission_object],&target,&speed);
    }else if(!ag.routed&&(aa_phase==3||aa_phase==11)&&seg==aa_mission&&enemy<0&&aa_object<0&&aa_len(&target,&ConsoleObject->pos)<10){
        aim=aa_survey(target,1);searching=1;
        vms_vector look,step;vm_vec_normalized_dir(&look,&aim,&ConsoleObject->pos);
        vm_vec_scale_add(&step,&ConsoleObject->pos,&look,i2f(8));
        if(aa_visible(&step,ConsoleObject->size)){target=step;speed=7;}else speed=0;
    }
    if(ag.routed&&ag.state==AG_INTERCEPT&&seg==aa_goal&&enemy<0){
        aim=aa_survey(target,1);searching=1;speed=aa_len(&target,&ConsoleObject->pos)<6?0:16;
    }
    if(door>=0){compute_center_point_on_side(&aim,&Segments[Walls[door].segnum],Walls[door].sidenum);aa_mode=6;}
    if(enemy>=0&&!Control_center_destroyed&&!timed){
        object *foe=&Objects[enemy];aim=foe->pos;attacking=1;door=-1;flare_door=-1;
        if(foe->type==OBJ_ROBOT&&Robot_info[foe->id].boss_flag){aa_boss_seen=GameTime64;aa_boss_room=foe->segnum;}
        /* Preserve ineffective-engagement time across brief occlusion and
         * target swaps; flickering visibility cannot reset it indefinitely. */
        if(aa_engage_signature[enemy]!=foe->signature||foe->shields<aa_engage_health[enemy]-F1_0/4){
            aa_engage_signature[enemy]=foe->signature;aa_engage_health[enemy]=foe->shields;aa_engage_elapsed[enemy]=0;
        }
        aa_engage_elapsed[enemy]+=FrameTime;
        if(foe->type==OBJ_ROBOT&&aa_engage_elapsed[enemy]>i2f(18)){
            aa_combat_defer[enemy]=GameTime64+i2f(10);aa_combat_defer_signature[enemy]=foe->signature;aa_engage_elapsed[enemy]=0;
        }
        if(foe->shields<aa_enemy_health){aa_enemy_health=foe->shields;aa_damage_since=GameTime64;}
        if(foe->type==OBJ_ROBOT&&GameTime64-aa_damage_since>i2f(22)){
            aa_combat_defer[enemy]=GameTime64+i2f(10);aa_combat_defer_signature[enemy]=foe->signature;
        }
        float distance=aa_len(&aim,&ConsoleObject->pos);
        aa_choose_weapon(distance,enemy);
        int wi=aa_projectile_type(0);
        float projectile_speed=fmaxf(55,f2fl(Weapon_info[wi].speed[Difficulty_level]));
        /* Learn the crossing speed only while the hull is visible. Reset the
         * estimate on a new contact. Shorten the prediction on a sharp jink. */
        int same=aa_commit_live&&aa_commit_object==enemy&&aa_commit_signature==foe->signature&&
                 GameTime64>=aa_observed_time&&GameTime64-aa_observed_time<F1_0/2;
        if(aa_checking&&aa_commit_object==enemy&&aa_commit_signature==foe->signature)aa_reacquired++;
        aa_checking=0;aa_observed_time=GameTime64;
        if(foe->movement_type==MT_PHYSICS){
            vms_vector motion=foe->mtype.phys_info.velocity,change;
            if(!same)aa_observed_motion=motion;
            vm_vec_sub(&change,&motion,&aa_observed_motion);
            float jink=aa_clamp(f2fl(vm_vec_mag(&change))/24,0,1);
            vm_vec_scale_add2(&aa_observed_motion,&change,fl2f(1-expf(-f2fl(FrameTime)/(.16f-.09f*jink))));
            aa_target_velocity=aa_observed_motion;
            if(wi!=OMEGA_ID){
                vms_vector offset,lead;vm_vec_sub(&offset,&foe->pos,&ConsoleObject->pos);
                float dt=aa_intercept(offset,aa_observed_motion,projectile_speed);
                vm_vec_copy_scale(&lead,&aa_observed_motion,fl2f(fminf(.85f,dt)*(1-.48f*jink)));
                fix len=vm_vec_mag(&lead),limit=fixmul(foe->size,fl2f(2.1f-1.2f*jink));
                if(len>limit)vm_vec_scale(&lead,fixdiv(limit,len));
                vms_vector led;vm_vec_add(&led,&aim,&lead);
                if(aa_visible(&led,0))aim=led;
            }
        }else vm_vec_zero(&aa_observed_motion);
        /* Hold a firing lane. Back away from a rammer without turning our back
         * on it, and brake before reaching the preferred fighting distance. */
        vms_vector line;vm_vec_normalized_dir_quick(&line,&foe->pos,&ConsoleObject->pos);
        float closing=foe->movement_type==MT_PHYSICS?fmaxf(0,-f2fl(vm_vec_dot(&foe->mtype.phys_info.velocity,&line))):0;
        float preferred=aa_arena?55+fminf(18,closing*.30f):39+fminf(15,closing*.36f),gap=distance-preferred;
        vms_vector route_target=target;
        /* Close in when far and give ground only when crowded or being rushed.
         * Backing away at every approach had the ship reversing for about half
         * of each fight. */
        {float crowd=aa_arena?(closing>14?46:34):(closing>14?36:25);
         speed=gap>7?aa_clamp(gap*(aa_arena?1.3f:2.45f),0,aa_arena?36:65):distance<crowd?aa_clamp((distance-crowd)*1.3f-4,aa_arena?-22:-30,0):0;}
        target=aim;aa_mode=3;
        if(chase_carrier&&distance>28){
            /* Don't give a runner a head start by drifting into a wide
             * orbit. Stay on the tail while the weapons have a lane. */
            float retreat=foe->movement_type==MT_PHYSICS?f2fl(vm_vec_dot(&line,&foe->mtype.phys_info.velocity)):0;
            speed=fmaxf(speed,aa_clamp(2.7f*(distance-26)+retreat,0,72));
        }
        if(!aa_visible(&aim,0)){
            /* Partial visibility does not authorize firing into the corner.
             * Translate along the clear route while keeping the foe in view. */
            target=route_target;speed=aa_visible(&target,ConsoleObject->size)?18:0;aa_reposition++;
            if(foe->type==OBJ_ROBOT&&GameTime64-aa_target_since>i2f(12)){
                aa_combat_defer[enemy]=GameTime64+i2f(4);aa_combat_defer_signature[enemy]=foe->signature;
            }
        }else if(speed>0){
            vms_vector advance;vm_vec_scale_add(&advance,&ConsoleObject->pos,&line,i2f(12));
            if(!aa_visible(&advance,ConsoleObject->size)){target=route_target;speed=aa_visible(&target,ConsoleObject->size)?16:0;}
        }
        /* Observe the visible guardian's orientation and strafe toward its
         * vulnerable rear. Never use its live location after sight is lost. */
        int boss=foe->type==OBJ_ROBOT?Robot_info[foe->id].boss_flag-BOSS_D2:-1;
        if(boss>=0&&boss<NUM_D2_BOSSES&&Boss_invulnerable_spot[boss]){
            vms_vector toward;vm_vec_normalized_dir(&toward,&ConsoleObject->pos,&foe->pos);
            extern int Boss_invulnerable_dot;
            if(vm_vec_dot(&toward,&foe->orient.fvec)>Boss_invulnerable_dot-F1_0/8){
                flanking=1;
                vms_vector rear;vm_vec_scale_add(&rear,&foe->pos,&foe->orient.fvec,-i2f(55));
                if(aa_visible(&rear,ConsoleObject->size)){target=rear;speed=24;}
                else for(int sign=-1;sign<=1;sign+=2){
                    vms_vector flank;vm_vec_scale_add(&flank,&ConsoleObject->pos,&ConsoleObject->orient.rvec,i2f(sign*18));
                    if(aa_visible(&flank,ConsoleObject->size)){target=flank;speed=24;break;}
                }
            }
        }
        if(speed<0){vms_vector back;vm_vec_scale_add(&back,&ConsoleObject->pos,&ConsoleObject->orient.fvec,-i2f(16));if(!aa_visible(&back,ConsoleObject->size))speed=0;}
    }
    if(aa_attack_active&&(!aa_combat_object(aa_attack_object)||Objects[aa_attack_object].signature!=aa_position_signature))aa_attack_reset();
    int positioning=0;
    if(attacking&&!flanking){
        if(inside_core&&enemy==aa_mission_object&&GameTime64-aa_damage_since<i2f(3)){
            if(aa_attack_active)aa_attack_reset();
            aa_core_stance(&Objects[enemy],&target,&speed);positioning=1;
        }else if(chase_carrier&&(!aa_lane_since||GameTime64-aa_lane_since<F1_0/3)){
            if(aa_attack_active)aa_attack_reset();
        }else if(!aa_cover_phase)positioning=aa_attack_position(enemy,&aim,&target,&speed);
    }else if(enemy<0&&!Control_center_destroyed&&aa_attack_active&&GameTime64-aa_attack_seen<F1_0*5/2&&
             aa_len(&aa_attack_point,&ConsoleObject->pos)>3&&
             aa_visible(&aa_attack_point,ConsoleObject->size)){
        /* Finish an observed approach across a brief occlusion without tracking
         * an unseen enemy. Firing remains disabled until the renderer sees it. */
        target=aa_attack_point;aim=aa_attack_observed;speed=aa_arena?18:27;positioning=1;
        /* Keep the last observed approach, but look around its visible opening
         * rather than staring through the occluder at an obsolete bearing. */
        /* Once that bearing is hidden it stays dropped. Going back to it each
         * time it flickered into view had the nose snapping between the two. */
        /* An opponent half behind an edge is seen one frame and not the next.
         * Each time, the gaze left its bearing for the route and came straight
         * back. The bearing is now kept for most of a second after the last
         * sight of it before the pilot looks anywhere else. */
        static fix64 hidden;
        if(GameTime64-aa_attack_seen>F1_0*7/10&&!aa_visible(&aim,0))hidden=aa_attack_seen;
        if(hidden==aa_attack_seen)aim=aa_route_gaze(target);
    }
    if(attacking&&!flanking&&!aa_cover_phase&&(!chase_carrier||Players[Player_num].shields<i2f(65))&&aa_hostile(enemy)&&
       (aa_pressure_until>GameTime64||aa_incoming>=0)&&aa_len(&aim,&ConsoleObject->pos)>25&&Fusion_charge==0)
        aa_cover_plan(enemy,Objects[enemy].pos);
    int covering=aa_cover_step(enemy,&target,&aim,&speed);
    if(covering){positioning=1;searching=0;door=flare_door=-1;aa_watch_until=0;aa_mode=13;vm_vec_zero(&aa_target_velocity);}
    int passing=0;
    if(attacking&&!covering&&!flanking&&!positioning&&ag_fighting_retreat(enemy,&mission_course)){
        target=mission_course;speed=aa_line_active?fminf(60,aa_line_limit):52;
        aa_end_pass();ag.return_frames++;
    }else if(attacking&&!covering&&!flanking&&aa_hostile(enemy)&&aa_incoming<0&&GameTime64>=aa_evade_until&&
       (!chase_carrier||aa_len(&Objects[enemy].pos,&ConsoleObject->pos)<26)&&
       (!positioning||aa_len(&Objects[enemy].pos,&ConsoleObject->pos)<27)){
        passing=aa_cross_pass(enemy,&target,&speed);
        if(passing)positioning=1;
    }else if(!attacking||covering||flanking)aa_end_pass();
    int collecting=0;
    if(aa_resupply&&attacking&&!covering&&!flanking&&!passing&&aa_object_available(aa_object)&&
       Objects[aa_object].type==OBJ_POWERUP&&aa_len(&Objects[aa_object].pos,&ConsoleObject->pos)<46&&
       aa_visible(&Objects[aa_object].pos,ConsoleObject->size)){
        target=Objects[aa_object].pos;speed=36;collecting=1;
    }
    if(exit_fight||(timed&&enemy>=0)){
        object *foe=&Objects[enemy];
        aim=foe->pos;attacking=1;
        aa_choose_weapon(aa_len(&aim,&ConsoleObject->pos),enemy);
        if(foe->movement_type==MT_PHYSICS)aa_target_velocity=foe->mtype.phys_info.velocity;
    }
    /* A remembered bearing should not take the nose off a visible attacker
     * mid-burst. A blind-side collision still takes priority if we are stuck. */
    int investigating=contact&&!Control_center_destroyed&&!timed&&!covering&&
        (enemy<0||(aa_contact_ram&&GameTime64-aa_damage_since>F1_0&&
        aa_len(&Objects[enemy].pos,&ConsoleObject->pos)>38));
    /* Look toward the bearing a hit came from only when that way is open.
     * Turning to face a wall tells the pilot nothing, and the search that
     * used to follow swept the nose across the room every three quarters of
     * a second. */
    float contact_open=investigating?aa_view_depth(aa_contact_direction):0;
    if(investigating&&contact_open<(aa_contact_ram?14:28)){aa_contact_until=0;investigating=0;}
    if(investigating){
        if(covering){aa_cover_reset();covering=0;}
        aa_watch_until=0;attacking=0;searching=1;flanking=0;
        vm_vec_scale_add(&aim,&ConsoleObject->pos,&aa_contact_direction,fl2f(fminf(aa_contact_ram?32:65,contact_open-4)));
        door=flare_door=-1;aa_pending_missile=-1;aa_mode=12;
        /* Slide away from a physical ram while turning smoothly. Keep the
         * frozen bearing rather than chasing any unseen live object. */
        vms_vector away;vm_vec_scale_add(&away,&ConsoleObject->pos,&aa_contact_direction,-i2f(14));
        if(aa_visible(&away,ConsoleObject->size)){target=away;speed=aa_arena?(aa_contact_ram?18:10):(aa_contact_ram?29:19);}
        else {compute_segment_center(&target,&Segments[seg]);speed=aa_visible(&target,ConsoleObject->size)?(aa_arena?10:18):0;}
        /* Once the bearing has been looked at and nothing is there, carry on. */
        if(GameTime64-aa_contact_started>F1_0*4/5&&vm_vec_dot(&ConsoleObject->orient.fvec,&aa_contact_direction)>fl2f(.92f))aa_contact_until=0;
    }
    int watching=aa_watch_until>GameTime64&&!Control_center_destroyed;
    if(watching){
        vms_vector look;vm_vec_normalized_dir(&look,&aa_watch_point,&ConsoleObject->pos);
        if(enemy>=0||contact||aa_incoming>=0||Players[Player_num].shields<i2f(25)||
           !aa_visible(&aa_watch_point,0)||vm_vec_dot(&look,&ConsoleObject->orient.fvec)<F1_0/4){aa_watch_until=0;watching=0;}
    }
    if(watching){
        aim=aa_watch_point;speed=aa_visible(&target,ConsoleObject->size)?(aa_arena?8:fminf(speed,42)):0;
        attacking=0;door=-1;flare_door=-1;aa_mode=8;aa_stuck_since=GameTime64;vm_vec_zero(&aa_target_velocity);
    }
    if(attacking)flare_door=-1;
    if(flare_door>=0){
        wall *gate=&Walls[flare_door];compute_center_point_on_side(&aim,&Segments[gate->segnum],gate->sidenum);
        float distance=aa_len(&aim,&ConsoleObject->pos);
        /* Allow the flare and the native door animation to arrive first. */
        speed=fminf(speed,fmaxf(5,(distance-8)/(aa_arena?1.8f:1.12f)));
        vms_matrix inverse;vms_vector muzzle;vm_copy_transpose_matrix(&inverse,&ConsoleObject->orient);vm_vec_rotate(&muzzle,&Player_ship->gun_points[6],&inverse);vm_vec_sub2(&aim,&muzzle);aa_mode=6;
    }
    /* Finish a turn that was begun. An opponent seen in the rear display
     * leaves it after the first thirty degrees of the turn toward it and is
     * not on the forward screen until the last forty-five, so sight is lost
     * part-way round every time. The pilot used to give up there, nose to the
     * wall, and swing back. Now it carries on to the bearing it was turning
     * for, with no fire and no use of where the opponent really is, and takes
     * stock when that bearing is back on the screen. */
    if(attacking){aa_commit_point=Objects[enemy].pos;aa_commit_object=enemy;aa_commit_signature=Objects[enemy].signature;aa_commit_time=GameTime64;aa_commit_live=1;}
    else if(investigating){aa_commit_point=aim;aa_commit_object=-1;aa_commit_time=GameTime64;aa_commit_live=1;}
    else if(aa_commit_live){
        /* Check the visible part of the crossing where a lost contact was
         * headed. Use only the saved course and last sighting, then resume
         * the route. Firing still needs a fresh sighting and a clear lane. */
        float elapsed=(double)(GameTime64-aa_commit_time)/F1_0;
        vms_vector check=aa_commit_point;
        int tracking=aa_commit_object>=0&&elapsed>=0&&elapsed<1.15f;
        if(tracking){
            vms_vector extrapolated=check;
            vm_vec_scale_add2(&extrapolated,&aa_observed_motion,fl2f(fminf(elapsed,.42f)));
            if(aa_visible(&extrapolated,0))check=extrapolated;
        }
        vms_vector bearing;float away=f2fl(vm_vec_normalized_dir(&bearing,&aa_commit_point,&ConsoleObject->pos));
        if((ag.routed&&ag.state==AG_INTERCEPT&&elapsed>.35f)||watching||positioning||searching||door>=0||flare_door>=0||Control_center_destroyed||aa_phase==AA_TIMED_CROSSING||(aa_wall>=0&&seg==aa_goal)||
           GameTime64-aa_commit_time>i2f(3)||GameTime64<aa_commit_time||away<10||
           (aa_commit_object>=0&&(!aa_combat_object(aa_commit_object)||Objects[aa_commit_object].signature!=aa_commit_signature))||
           (vm_vec_dot(&bearing,&ConsoleObject->orient.fvec)>fl2f(.82f)&&!tracking&&GameTime64-aa_commit_time>F1_0/2)||
           (!aa_visible(&check,0)&&GameTime64-aa_commit_time>F1_0/2))aa_commit_live=0;
        else {
            if(GameTime64-aa_commit_time<=FrameTime*2)aa_commit_turns++;
            if(tracking&&elapsed>.12f&&!aa_checking){aa_checking=1;aa_checks++;}
            aim=check;searching=1;speed=fminf(speed,aa_arena?(tracking?14:10):(tracking?35:23));aa_mode=12;
        }
    }
    if(!aa_commit_live||!searching||investigating)aa_checking=0;
    int following=door<0&&flare_door<0&&!attacking&&!watching&&!searching&&!positioning&&ag_fly(&target,&aim,&speed);
    if(following)aa_line_active=0;
    vms_vector travel_direction;float travel_distance=f2fl(vm_vec_normalized_dir(&travel_direction,&target,&ConsoleObject->pos));
    float travel_facing=f2fl(vm_vec_dot(&travel_direction,&ConsoleObject->orient.fvec));
    int short_slide=!aa_line_active&&!searching&&!attacking&&!watching&&door<0&&flare_door<0&&!(aa_wall>=0&&seg==aa_goal)&&travel_distance<38&&
        aa_visible(&target,fixmul(ConsoleObject->size,fl2f(.95f)));
    if(aa_slide_goal!=aa_goal||!short_slide||GameTime64>aa_slide_until)aa_sliding=0;
    if(short_slide&&!aa_sliding){
        aa_slide_heading=ConsoleObject->orient.fvec;aa_slide_until=GameTime64+i2f(4);aa_slide_goal=aa_goal;aa_slide_count++;
    }
    aa_sliding=short_slide;
    int surveying=!searching&&!attacking&&!watching&&!investigating&&!positioning&&door<0&&flare_door<0&&!(aa_wall>=0&&seg==aa_goal);
    int glance=0;
    if(!following&&!ag.routed&&!aa_arena&&surveying&&!obstructed&&!Control_center_destroyed&&aa_phase!=AA_TIMED_CROSSING&&aa_incoming<0&&aa_escape_until<=GameTime64)
        glance=aa_check_flank(target,&aim);
    else aa_glance_until=0;
    aa_film_cruise=!attacking&&!glance;
    if(surveying){
        /* Under way, look where the ship is going. Stopped, look about. */
        /* Parked with the nose against a wall is the one time to look about. */
        aa_look_item=aa_object>=0&&seg==aa_goal&&Objects[aa_object].type==OBJ_POWERUP;
        if(obstructed)aim=opening;
        else if(!glance&&!following)aim=fabsf(speed)>=8||aa_view_depth(ConsoleObject->orient.fvec)>=30?aa_route_gaze(target):aa_survey(target,0);
        if(side_crossing)aa_side_crossings++;
        /* The rounded flight line supplies the bend tangent while the ship is
         * already facing its route. Keep the open-space turnaround for reversals. */
        /* The survey owns gaze; the flight line owns translation. */
    }
    /* Combat keeps its firing lane; positional corrections may use all axes. */
    int wants_travel=fabsf(speed)>=8;
    /* A hull can rock across a portal without making any progress. Neither a
     * room change nor an unfinished turn resets this spatial watchdog. */
    if(aa_len(&aa_last,&ConsoleObject->pos)>4.5f||watching||!wants_travel){
        if(aa_escape_room!=seg){aa_escape_room=seg;aa_recover=0;}
        aa_last=ConsoleObject->pos;aa_stuck_since=GameTime64;
    }
    if(aa_escape_until>0&&(GameTime64>=aa_escape_until||aa_len(&aa_escape_goal,&ConsoleObject->pos)<1.5f)){aa_escape_until=0;aa_stuck_since=GameTime64;aa_last=ConsoleObject->pos;aa_next=0;}
    int exploring=surveying&&!ag.routed&&aa_phase==0&&aa_goal>=0&&aa_goal==aa_mission&&aa_object<0&&
        (aa_dist[aa_goal]==1||(!aa_arena&&aa_dist[aa_goal]>=0));
    int crossing=!following&&surveying&&aa_goal>=0&&aa_goal!=seg&&aa_dist[aa_goal]>0;
    int circling=aa_circling(seg,!aa_arena&&crossing&&!aa_escape_until?route_next:-1);
    fix patience=aa_arena?(crossing?F1_0*2:(attacking||exploring)?i2f(3):i2f(5)):
        fl2f(crossing?1.15f:(attacking||exploring)?1.8f:2.6f);
    if(!aa_escape_until&&!watching&&(circling||(wants_travel&&GameTime64-aa_stuck_since>patience))){
        int next=-1;
        /* Remember the actual failed passage even if the clearance maneuver
         * takes us into a neighbouring room. Try a different approach first.
         * On a repeat, prefer an alternate path to the same objective. */
        if(crossing){
            next=aa_next_room(seg);
            for(int side=0;side<6;side++)if(Segments[seg].children[side]==next){
                if(aa_repeated_approach(seg,side)){
                    aa_blocked[seg][side]=GameTime64+i2f(30);aa_graph();
                    if(aa_dist[aa_goal]>=0){
                        aa_reroutes++;aa_line_next=aa_next=0;aa_recover=0;
                        next=aa_next_room(seg);
                    }else if(aa_phase==5||Control_center_destroyed){
                        aa_blocked[seg][side]=0;aa_graph();
                    }else{
                        /* The only apparent way in may need a trigger elsewhere.
                         * Keep the key eligible and retry this side later. */
                        aa_blocked[seg][side]=GameTime64+i2f(24);
                        aa_line_next=aa_next=0;aa_recover=0;next=-1;aa_reroutes++;
                    }
                }
                break;
            }
        }
        if(exploring){
            if(aa_change_branch()){
                next=-1;aa_next=aa_line_next=0;
            }else if(aa_explore_retry==aa_goal&&GameTime64<aa_explore_retry_until&&
               (aa_dist[aa_goal]<0||aa_dist[aa_goal]>=aa_retry_distance)){
                aa_explore_defer[aa_goal]=GameTime64+i2f(90);
                aa_explore_retry=-1;aa_next=0;aa_line_next=0;
            }else{
                aa_explore_retry=aa_goal;aa_retry_distance=aa_dist[aa_goal];aa_explore_retry_until=GameTime64+i2f(20);
            }
        }
        if(aa_recover>=2&&surveying){
            if(aa_object>=0&&aa_object!=aa_mission_object)aa_skip_pickup(aa_object,45);
            if(aa_wall>=0)aa_wall_seen[aa_wall]=GameTime64+i2f(45);
            if(next>=0&&aa_phase==0)for(int side=0;side<6;side++)if(Segments[seg].children[side]==next)aa_blocked[seg][side]=GameTime64+i2f(45);
            next=-1;
            aa_next=0;
        }
        aa_escape_pick(target,next);aa_stuck_since=GameTime64;
    }
    int escaping=aa_escape_until>GameTime64;
    aa_line_cruising=surveying&&aa_line_active;
    if(escaping){aa_escape_move();aa_mode=7;}else {
        int sliding=aa_sliding;if(attacking||investigating||positioning||watching||searching||(aa_line_active&&travel_facing>.5f))aa_sliding=1;
        if(surveying&&(travel_distance>=18||aa_line_active)&&!(aa_look_item&&travel_distance<40))speed*=aa_heading_share(travel_direction);
        aa_fly_through=(surveying||collecting)&&aa_object>=0&&Objects[aa_object].type==OBJ_POWERUP?(aa_arena?7:15):!aa_arena&&passing?6:0;
        aa_move(target,speed);aa_sliding=sliding;aa_line_cruising=0;
    }
    vms_vector shot_target=aim;
    if(attacking||(!watching&&aa_wall>=0&&seg==aa_goal&&!(WALL_IS_DOORWAY(&Segments[Walls[aa_wall].segnum],Walls[aa_wall].sidenum)&WID_FLY_FLAG))){
        /* Native projectiles leave parallel, offset barrels. Centering the
         * reticle on a small robot can send both streams past its hull. */
        int w=Players[Player_num].primary_weapon;
        int gun=(w==VULCAN_INDEX||w==GAUSS_INDEX||w==SPREADFIRE_INDEX||w==HELIX_INDEX)?6:w==OMEGA_INDEX?1:0;
        if(aa_pending_missile>=0)gun=Secondary_weapon_to_gun_num[aa_pending_missile];
        vms_matrix inverse;vms_vector muzzle,barrel=Player_ship->gun_points[gun];vm_copy_transpose_matrix(&inverse,&ConsoleObject->orient);
        /* The twin barrels fire parallel bolts either side of the nose. Lining
         * one barrel up on the target sends the other wide by the full barrel
         * spacing, so half of every volley missed. When the hull is broad
         * enough to take both, center the pair on it instead. */
        if(gun==0&&enemy>=0&&abs(barrel.x)<fixmul(Objects[enemy].size,fl2f(.6f)))barrel.x=0;
        vm_vec_rotate(&muzzle,&barrel,&inverse);vm_vec_sub2(&aim,&muzzle);
    }
    aa_reaction=attacking||investigating?1:0;
    float alignment=aa_aim(aim,attacking||watching?1:glance||searching||obstructed||door>=0||flare_door>=0||(aa_wall>=0&&seg==aa_goal)?2:0);
    int trigger_permitted=0;
    if(!investigating&&!watching&&!escaping&&(!covering||aa_cover_phase>=3)&&(attacking||(door>=0&&Walls[door].type==WALL_BLASTABLE)||(aa_wall>=0&&seg==aa_goal&&(aa_mode==4||aa_mode==5)&&!(WALL_IS_DOORWAY(&Segments[Walls[aa_wall].segnum],Walls[aa_wall].sidenum)&WID_FLY_FLAG)))){
        if(alignment>(chase_carrier?.973f:.985f)){
            float distance=enemy>=0?aa_len(&Objects[enemy].pos,&ConsoleObject->pos):aa_len(&aim,&ConsoleObject->pos);
            if(!attacking)aa_choose_weapon(distance,enemy);
            trigger_permitted=aa_shot_lane(enemy,door>=0?door:aa_wall,&shot_target,0)&&aa_primary_safe(Players[Player_num].primary_weapon,distance)&&aa_weapon_effective(Primary_weapon_to_weapon_info[Players[Player_num].primary_weapon],enemy);
            if(aa_pending_missile>=0&&(enemy!=aa_pending_target||enemy<0||Objects[enemy].signature!=aa_pending_signature))aa_pending_missile=-1;
            float lock=aa_arena?.994f:.988f;
            if(attacking&&!exit_fight&&!timed&&distance>48&&alignment>lock&&aa_pending_missile<0&&GameTime64>=aa_missile_next){
                int tough=Objects[enemy].shields>i2f(140)&&distance>115;
                int cluster=0;for(int i=0;i<=Highest_object_index;i++)if(aa_hostile(i)&&aa_can_see(i)&&aa_len(&Objects[i].pos,&Objects[enemy].pos)<45)cluster++;
                int smart=!chase_carrier&&distance>80&&cluster>=2;
                int order[]={smart?SMART_INDEX:!chase_carrier&&distance>95?SMISSILE4_INDEX:HOMING_INDEX,HOMING_INDEX,CONCUSSION_INDEX,SMISSILE1_INDEX,MEGA_INDEX,SMART_INDEX,SMISSILE5_INDEX};
                for(int m=0;m<7;m++){
                    int w=order[m];if(!Players[Player_num].secondary_ammo[w]||(m>=4&&!tough)||!aa_weapon_effective(Secondary_weapon_to_weapon_info[w],enemy)||!aa_missile_opportunity(enemy,w,distance))continue;
                    if(Players[Player_num].secondary_weapon!=w)select_weapon(w,1,0,1);
                    aa_pending_missile=w;aa_pending_target=enemy;aa_pending_signature=Objects[enemy].signature;aa_missile_ready=aa_arena?GameTime64+F1_0*11/10:Next_missile_fire_time;break;
                }
            }
            int heavy=aa_pending_missile==SMART_INDEX||aa_pending_missile==MEGA_INDEX||aa_pending_missile==SMISSILE5_INDEX;
            if(aa_pending_missile>=0&&GameTime64>=aa_missile_ready&&attacking&&enemy==aa_pending_target&&distance>(aa_pending_missile==SMART_INDEX?80:heavy?115:48)&&alignment>lock){
                if(Players[Player_num].secondary_weapon==aa_pending_missile&&aa_missile_opportunity(enemy,aa_pending_missile,distance)&&aa_shot_lane(enemy,-1,&shot_target,1))Controls.fire_secondary_state=1;
                aa_pending_missile=-1;
                aa_missile_next=GameTime64+(aa_arena?i2f(6):Controls.fire_secondary_state?fl2f(heavy?3.2f:1.65f):F1_0/6);
            }
        }
    }
    Controls.fire_primary_state=aa_trigger_rhythm(enemy,enemy>=0?aa_len(&Objects[enemy].pos,&ConsoleObject->pos):aa_len(&shot_target,&ConsoleObject->pos),trigger_permitted);
    if(exit_fight&&Controls.fire_primary_state)aa_exit_shots++;
    if(attacking&&!watching&&!escaping&&alignment>.985f){
        if(Controls.fire_primary_state||Controls.fire_secondary_state)aa_lane_since=0;
        else if(!aa_lane_since)aa_lane_since=GameTime64;
    }
    /* Imminent projectile evasion takes precedence over lane repositioning.
     * It changes thrust only: the pilot continues looking at the opponent. */
    aa_dodge_fire(!escaping&&!watching);
    /* Close a long, clear firing lane under thrust. Keep braking distance
     * in reserve and abort the burn as soon as a shot or turn threatens. */
    int closing_run=attacking&&!aa_arena&&!covering&&!flanking&&!positioning&&!timed&&
        speed>48&&aa_len(&target,&ConsoleObject->pos)>95&&alignment>.975f;
    if(closing_run)aa_line_active=0;
    aa_afterburner(target,!escaping&&!watching&&!glance&&(!attacking||closing_run)&&!investigating&&!searching&&door<0&&flare_door<0&&!aa_sliding&&speed>30);
    if(Players[Player_num].flags&PLAYER_FLAGS_CONVERTER &&
       Players[Player_num].shields<i2f(aa_arena?115:135)&&Players[Player_num].energy>(aa_arena?i2f(110):INITIAL_ENERGY))Controls.energy_to_shield_state=1;
    /* Door preparation has its own short retry timer. Ambient lighting cannot
     * consume it, and an opening door is never pelted with unnecessary flares. */
    if(!attacking&&!watching&&!escaping&&flare_door>=0&&GameTime64>=aa_door_flare_next&&aa_flare_door(flare_door,1)){
        vms_vector center;wall *gate=&Walls[flare_door];compute_center_point_on_side(&center,&Segments[gate->segnum],gate->sidenum);
        Controls.fire_flare_count=1;aa_door_flare_count++;aa_door_flare_wall=flare_door;aa_door_flare_distance=aa_len(&center,&ConsoleObject->pos);
        aa_door_flare_next=GameTime64+F1_0*3/2;aa_flare_next=GameTime64+i2f(14);
        EM_ASM(Module.autoDoorFlare=({wall:$0,distance:$1,shots:$2});,flare_door,aa_door_flare_distance,aa_door_flare_count);
    }else if(!attacking&&!watching&&!escaping&&door<0&&flare_door<0&&alignment>.92f&&!Control_center_destroyed&&
       Players[Player_num].energy>i2f(25)&&GameTime64>=aa_flare_next&&Segment2s[seg].static_light<F1_0*3/4){
        Controls.fire_flare_count=1;aa_flare_next=GameTime64+i2f(14);
    }
    int selected=Players[Player_num].secondary_weapon,rounds=Players[Player_num].secondary_ammo[selected];
    extern void do_weapon_n_item_stuff(void);do_weapon_n_item_stuff();
    if(Players[Player_num].secondary_ammo[selected]<rounds)ag.missiles++;
    aq_sample(&aa_quality,ConsoleObject,attacking,Players[Player_num].shields);aq_shots(&aa_quality,ConsoleObject,aq_pilot_opponent,0);
    if(GameTime64>aa_status_next){
        static const char *labels[]={"Exploring the mine","Collecting supplies","Rescuing hostages","Engaging hostile","Activating switch","Escaping to exit","Opening door","Finding clearance","Watching destruction","Recharging energy","Navigating to reactor","Tracking reactor guardian","Checking incoming attack","Using cover","Crossing timed door"};
        aa_kills=aa_kill_total();
        const char *action=watching?labels[8]:investigating?labels[12]:escaping?labels[7]:
            aa_evading?"Dodging incoming fire":covering?(aa_cover_phase>=3?"Peeking from cover":labels[13]):
            glance==1?"Checking flank":glance==2?"Checking previous ambush":
            Controls.afterburner_state?"Boosting through passage":
            aa_checking?"Checking last sighting":passing==2?"Breaking clear":flanking?"Flanking guardian":
            exit_fight?"Clearing exit":collecting|| (surveying&&aa_resupply)?"Diverting for supplies":passing==1?"Strafing hostile":
            attacking&&aa_threat(enemy)&&(Controls.fire_primary_state||Controls.fire_secondary_state)?"Returning fire":
            surveying&&side_crossing?"Slipping past obstacle":
            ag.routed&&!attacking?(door==ag.cage&&door>=0?"Freeing guide bot":ag_action()):
            aa_mode==1&&aa_object>=0&&Objects[aa_object].type==OBJ_POWERUP&&
            Objects[aa_object].id>=POW_KEY_BLUE&&Objects[aa_object].id<=POW_KEY_GOLD?"Heading for key":labels[aa_mode];
        ag_status();
        EM_ASM(Module.pilotDecision=({glance:$0,flanks:$1,rediscovered:$2,returns:$3,changedAngle:$4,followups:$5,straight:$6,sideFrames:$7,exitFireFrames:$8,diversions:$9,branches:$10,timedDoors:$11});,
            glance,aa_glances,aa_found_again,aa_returns,aa_changes,aa_followups,aa_line_active?aa_straight:0,aa_side_crossings,aa_exit_shots,aa_rescues,aa_branch_changes,aa_timed_crossings);
        EM_ASM(Module.pilotIntent=({passes:$0,breaks:$1,checks:$2,reacquired:$3,pass:$4,checking:!!$5,crossfires:$6});,
            aa_pass_count,aa_breaks,aa_checks,aa_reacquired,passing,aa_checking,aa_crossfires);
        EM_ASM(Module.autoMission=({version:41,phase:$0,room:$1,wall:$2,changes:$3,age:$4,blockedShots:$5,clearShots:$6,reposition:$7,reactorDestroyed:!!$8,routeDistance:$9});,
            aa_phase,aa_mission,aa_mission_wall,aa_goal_changes,(double)(GameTime64-aa_mission_since)/F1_0,aa_blocked_shots,aa_clear_shots,aa_reposition,Control_center_destroyed,aa_goal>=0?aa_dist[aa_goal]:-1);
        vms_vector travel=ConsoleObject->mtype.phys_info.velocity;float velocity=f2fl(vm_vec_mag(&travel));
        aa_facing_velocity=velocity>.05f?f2fl(vm_vec_dot(&travel,&ConsoleObject->orient.fvec))/velocity:1;
        EM_ASM(Module.autoFlight=({speed:$0,forward:$1,primary:$2,secondary:$3,energy:$4,shields:$5,version:21});,velocity,aa_facing_velocity,Players[Player_num].primary_weapon,Players[Player_num].secondary_weapon,f2fl(Players[Player_num].energy),f2fl(Players[Player_num].shields));
        EM_ASM({window.astraAutoStatus?.(UTF8ToString($0),$1,$2,$3,$4);Module.autoTelemetry=({segment:$5,goal:$6,object:$7,enemy:$8,mode:$9,x:$10,y:$11,z:$12});},action,aa_seen,aa_deaths,aa_kills,aa_collects,seg,aa_goal,aa_object,enemy,aa_mode,f2fl(ConsoleObject->pos.x),f2fl(ConsoleObject->pos.y),f2fl(ConsoleObject->pos.z));
        EM_ASM(Module.autoContact=({version:41,investigating:!!$0,ram:!!$1,contacts:$2,acquired:$3,remaining:$4});,investigating,aa_contact_ram,aa_contact_count,aa_contact_acquired,fmaxf(0,(double)(aa_contact_until-GameTime64)/F1_0));
    EM_ASM(Module.autoCombat=({attacker:$0,target:$1,retaliating:!!$2,retaliations:$3,cruise:$4,arsenal:!!Module.demoArsenal});,aa_recent_attacker,enemy,enemy>=0&&aa_threat(enemy),aa_retaliations,aa_arena?52:76);
        EM_ASM(Module.autoSight=({version:90,visible:$0,targetVisible:!!$1,hiddenRoute:!!$2,rearVisible:$3});,aa_sight_count,enemy>=0&&aa_can_see(enemy),aa_combat_object(aa_object)&&!aa_can_see(aa_object),aa_rear_count);
        EM_ASM(Module.autoView=({version:81,turning:!!$0,turnSide:$0,plans:$1,openTurns:$2,leftScore:$3,rightScore:$4,surveying:!!$5});,aa_arc_active,aa_arc_plans,aa_open_turns,aa_arc_left,aa_arc_right,surveying);
        EM_ASM(Module.autoPilot=({version:83,aimError:$0,rollError:$1,watching:!!$2,watches:$3,switches:$4,held:$5,targetAge:$6,turnRate:$7});,
            aa_aim_error,aa_roll_error,watching,aa_watch_count,aa_switches,(double)(GameTime64-aa_weapon_changed)/F1_0,(double)(GameTime64-aa_target_since)/F1_0,f2fl(vm_vec_mag(&ConsoleObject->mtype.phys_info.rotvel))*360);
        EM_ASM(Module.autoSkill=({version:82,path:!!$0,pathPlans:$1,rounded:$2,speedLimit:$3,pathLength:$4,cover:$5,coverPlans:$6,peeks:$7,returns:$8,exits:$9,positionQuality:$10,positionChecks:$11,bursts:$12,fusionReleases:$13,fusionAborts:$14,trigger:!!$15});,
            aa_line_active,aa_line_builds,aa_line_rounds,aa_line_limit,aa_line_distance,aa_cover_phase,aa_cover_count,aa_cover_peeks,aa_cover_returns,aa_position_exits,aa_position_safety,aa_position_checks,aa_fire_bursts,aa_fusion_releases,aa_fusion_aborts,Controls.fire_primary_state);
        EM_ASM(Module.autoHorizon=({version:83,polar:!!$0,projection:$1,roll:$2,rollRate:$3,feed:$4,transitions:$5,up:[$6,$7,$8]});,
            aa_horizon_polar,aa_horizon_projection,aa_roll_error,f2fl(ConsoleObject->mtype.phys_info.rotvel.z)*360,aa_bank_feed,aa_horizon_transitions,f2fl(aa_up.x),f2fl(aa_up.y),f2fl(aa_up.z));
        EM_ASM(Module.autoLevel=({version:32,pitch:$0,cruising:!!$1,door:$2});,aa_cruise_pitch,!attacking&&!watching&&door<0&&flare_door<0,flare_door);
        EM_ASM(Module.autoSlide=({active:!!$0,count:$1,requested:$2,forward:$3});,aa_sliding,aa_slide_count,aa_drive_intent,travel_facing);
        EM_ASM(Module.autoLane=({reason:$0,blockedFor:$1});,aa_lane_reason,aa_lane_since?(double)(GameTime64-aa_lane_since)/F1_0:0);
        EM_ASM(Module.autoRecovery=({active:!!$0,count:$1,attempts:$2,stalled:$3,reroutes:$4});,escaping,aa_escape_count,aa_recover,(double)(GameTime64-aa_stuck_since)/F1_0,aa_reroutes);
        int needed=aa_object>=0&&Objects[aa_object].type==OBJ_POWERUP?(int)aa_pickup_need(&Players[Player_num],&Objects[aa_object],GameTime64):-1;
        EM_ASM(Module.autoPickup=({id:$0,need:$1,rejected:$2,deaths:$3});,needed>=0?Objects[aa_object].id:-1,needed,aa_pick_rejected,aa_deaths);
        EM_ASM(Module.autoTactics=({version:58,incoming:$0,impactIn:$1,dodging:!!$2,dodges:$3,boosting:!!$4,bursts:$5,gazeChanges:$6,viewDepth:$7,reacting:!!$8,charge:$9,boostSeconds:$10,evadeSeconds:$11});,
            aa_incoming,aa_incoming_time,aa_evading,aa_dodges,Controls.afterburner_state,aa_bursts,aa_gaze_changes+aa_look_turns+aa_commit_turns,aa_view_depth(ConsoleObject->orient.fvec),aa_reaction,f2fl(Players[Player_num].afterburner_charge),aa_boost_seconds,aa_evade_seconds);
        EM_ASM(Module.autoQuality=({seconds:[$0,$1],turnAccel:[$2,$3],turnJerk:[$4,$5],moveAccel:[$6,$7],moveJerk:[$8,$9],reversals:$10,shots:$11,hits:$12});,
            aa_quality.seconds[0],aa_quality.seconds[1],aa_quality.turn_accel[0],aa_quality.turn_accel[1],aa_quality.turn_jerk[0],aa_quality.turn_jerk[1],aa_quality.move_accel[0],aa_quality.move_accel[1],aa_quality.move_jerk[0],aa_quality.move_jerk[1],aa_quality.reversals,aa_quality.shots,aa_quality.hits);
        EM_ASM(Module.autoQualityMean=({turn:[$0,$1],move:[$2,$3],jolts:[$4,$5]});,aa_quality.turn_mean[0],aa_quality.turn_mean[1],aa_quality.move_mean[0],aa_quality.move_mean[1],aa_quality.jolts[0],aa_quality.jolts[1]);
        aa_status_next=GameTime64+F1_0/3;
    }
}
void astra_auto_pickup_result(object *o,int useful){
    if(!astra_auto_enabled())return;
    if(useful){aa_collects++;aa_next=0;}
    else if(o->type==OBJ_POWERUP)aa_skip_pickup(o-Objects,20);
}

/* Demo camera. The picture of a hands-free demo used to be bolted to the hull:
 * every correction of the nose moved the whole screen, and the ship flies
 * banked for seconds at a time, so the mine was often seen tilted fifteen to
 * thirty degrees. The demo is now filmed through a camera that follows the
 * nose with a short lag (shorter still in a fight, so the aim stays in the
 * middle) and holds the mine's horizon level, keeping a little of the bank.
 * It is a view only: the ship, its guns and the simulation are untouched, and
 * the pilot's forward sight is taken from this same picture. */
static vms_vector aa_film_f,aa_film_u;
static int aa_film_object=-1,aa_film_signature=-1;
static fix64 aa_film_time,aa_film_report;
static float aa_film_ease,aa_film_stats[12];
/* Open view. Cruising, the pilot sometimes points the nose at a wall a few
 * metres away: in a tight turn, waiting at a door, coming out of a shaft.
 * A camera bolted to the nose then shows one flat surface and nothing else.
 * When every ray across the picture ends close by, the camera looks for open
 * space near the nose (the furthest room in sight on the planned route, the
 * way the ship is moving, then a fan to either side and above and below) and
 * turns most of the way toward it, easing in and out. It lets go as soon as
 * the nose itself has a view again. */
static vms_vector aa_film_open;
static int aa_film_open_on;
static float aa_film_open_w,aa_film_open_depth;
static fix64 aa_film_open_next;
static int aa_film_probe;
static float aa_film_roll(vms_vector f,vms_vector u,vms_vector horizon){
    vm_vec_scale_add2(&horizon,&f,-vm_vec_dot(&horizon,&f));
    if(vm_vec_normalize(&horizon)<F1_0*2/5)return 0;
    return acosf(aa_clamp(f2fl(vm_vec_dot(&horizon,&u)),-1,1))*57.29578f;
}
static float aa_film_depth(vms_matrix *m,float spread){
    float deepest=0;
    for(int k=0;k<5;k++){
        vms_vector d=m->fvec;
        if(k)vm_vec_scale_add2(&d,k<3?&m->rvec:&m->uvec,fl2f((k&1?spread:-spread)*(k<3?1.f:.5625f)));
        float depth=aa_view_depth(d);if(depth>deepest)deepest=depth;
    }
    return deepest;
}
static int aa_film_filled(vms_matrix *m,float spread){return aa_film_depth(m,spread)<32;}
/* Chase view follows the flight path in transit. During combat ease around
 * toward the nose so a backing or strafing pilot keeps the action in shot.
 * The sight list, flight controls and collision bounds are independent of it. */
static vms_vector ach_cam,ach_aim,ach_travel,ach_last_f;static fix64 ach_time,ach_stat_next;
static int ach_sig=-1,ach_level=-999,ach_samples;static float ach_turn;
int astra_chase_shown;
/* Leave room for the whole shield. Ease travel and camera position, but
 * limit the lag of the viewing direction when the pilot strafes or brakes. */
static float ach_focus;
static vms_vector ach_ship;
static int ach_on(void){static int on=1,calls;if(calls++%60==0)on=EM_ASM_INT(return Module.comfort?.chase===false?0:1);return on;}
int astra_chase_view(object *ship,object *camera){
    if(!ach_on()||!ship||ship!=ConsoleObject||Player_is_dead||ship->segnum<0)return 0;
    float dt=aa_clamp(f2fl(FrameTime),0,.05f);
    vms_vector up=aa_horizon_level==Current_level_num?aa_horizon_up:ship->orient.uvec;
    vms_vector travel=ship->mtype.phys_info.velocity;fix speed=vm_vec_normalize_quick(&travel);
    int engaged=!aa_film_cruise||aa_checking||aa_watch_until>GameTime64;
    int reset=ship->signature!=ach_sig||Current_level_num!=ach_level||GameTime64-ach_time>F1_0/2||GameTime64<ach_time;
    if(reset)ach_focus=0;
    ach_focus+=((engaged?1.f:0.f)-ach_focus)*(1-expf(-dt/(engaged?.28f:.85f)));
    if(speed<i2f(6)||engaged||ach_focus>.55f)travel=ship->orient.fvec;
    if(reset)ach_travel=travel;
    else{
        vms_vector d;vm_vec_sub(&d,&travel,&ach_travel);
        if(vm_vec_dot(&travel,&ach_travel)<-fl2f(.94f)&&engaged)
            vm_vec_scale_add2(&d,&ship->orient.rvec,fl2f(.6f*aa_turn_side));
        vm_vec_scale_add2(&ach_travel,&d,fl2f(1-expf(-dt*(1+1.55f*ach_focus))));
        if(vm_vec_normalize(&ach_travel)<F1_0/10)ach_travel=travel;
    }
    vms_vector want=ship->pos;vm_vec_scale_add2(&want,&ach_travel,-fl2f(17.5f));
    vm_vec_scale_add2(&want,&up,fl2f(3.5f+1.6f*ach_focus));
    fvi_query q;fvi_info hit;
    memset(&q,0,sizeof q);q.p0=&ship->pos;q.p1=&want;q.startseg=ship->segnum;q.rad=F1_0/2;q.thisobjnum=ship-Objects;
    if(find_vector_intersection(&q,&hit)!=HIT_NONE){vms_vector back;vm_vec_sub(&back,&ship->pos,&hit.hit_pnt);fix room=vm_vec_normalize_quick(&back);want=hit.hit_pnt;vm_vec_scale_add2(&want,&back,min(room,F1_0*3/2));}
    if(reset){ach_cam=want;ach_aim=ship->pos;}
    else{
        /* Share part of the ship's displacement. Backpedalling at full
         * thrust used to carry the hull straight through the camera. */
        vms_vector d;vm_vec_sub(&d,&ship->pos,&ach_ship);
        vm_vec_scale_add2(&ach_cam,&d,fl2f(.3f+.55f*ach_focus));
        vm_vec_sub(&d,&want,&ach_cam);vm_vec_scale_add2(&ach_cam,&d,fl2f(1-expf(-dt/.30f)));
        vm_vec_sub(&d,&ship->pos,&ach_aim);vm_vec_scale_add2(&ach_aim,&d,fl2f(1-expf(-dt/.25f)));
    }
    ach_ship=ship->pos;
    /* The eased camera must still see the ship. */
    memset(&q,0,sizeof q);q.p0=&ship->pos;q.p1=&ach_cam;q.startseg=ship->segnum;q.rad=F1_0/4;q.thisobjnum=ship-Objects;
    int room=ship->segnum;
    if(find_vector_intersection(&q,&hit)!=HIT_NONE){vms_vector back;vm_vec_sub(&back,&ship->pos,&hit.hit_pnt);fix gap=vm_vec_normalize_quick(&back);ach_cam=hit.hit_pnt;vm_vec_scale_add2(&ach_cam,&back,min(gap,F1_0));}
    if(hit.hit_seg>=0)room=hit.hit_seg;
    ach_sig=ship->signature;ach_level=Current_level_num;ach_time=GameTime64;
    int seg=find_point_seg(&ach_cam,room);if(seg<0)return 0;
    vms_vector fwd,lag;float gap=f2fl(vm_vec_dist(&ship->pos,&ach_cam));
    vm_vec_sub(&lag,&ach_aim,&ship->pos);
    fix behind=vm_vec_mag(&lag),cap=fl2f(aa_clamp((gap-9)*.18f,.12f,2.2f));
    if(behind>cap)vm_vec_scale(&lag,fixdiv(cap,behind));
    vm_vec_sub(&fwd,&ship->pos,&ach_cam);vm_vec_add2(&fwd,&lag);
    vm_vec_scale_add2(&fwd,&up,fl2f(aa_clamp((gap-9)*.14f,0,1.4f)*(1+.35f*ach_focus)));
    if(vm_vec_normalize(&fwd)<F1_0/8)fwd=ship->orient.fvec;
    vms_vector u=up;if(abs(vm_vec_dot(&fwd,&u))>fl2f(.95f))u=ship->orient.uvec;
    memset(camera,0,sizeof *camera);camera->type=OBJ_ROBOT;camera->pos=ach_cam;camera->segnum=seg;camera->signature=-2;
    vm_vector_2_matrix(&camera->orient,&fwd,&u,NULL);
    if(GameTime64>=ach_stat_next||GameTime64<ach_stat_next-F1_0){
        ach_stat_next=GameTime64+F1_0/10;
        if(!reset){ach_turn+=acosf(aa_clamp(f2fl(vm_vec_dot(&ach_last_f,&camera->orient.fvec)),-1,1))*57.29578f;ach_samples++;}
        ach_last_f=camera->orient.fvec;
        if(ach_samples%20==0)EM_ASM(Module.chaseCamera=({samples:$0,turn:$1});,ach_samples,ach_turn);
    }
    return 1;
}
int astra_auto_camera(object *viewer,vms_matrix *view,fix *zoom){
    if(!astra_auto_enabled()||!viewer||viewer->type!=OBJ_PLAYER||aa_horizon_level!=Current_level_num)return 0;
    int own=viewer==ConsoleObject,index=viewer-Objects;
    if(own&&Player_is_dead)return 0;
    extern fix Render_zoom;
    float dt=aa_clamp(f2fl(FrameTime),0,.05f);
    vms_vector nose=viewer->orient.fvec,want_f=nose,want_u;
    if(own&&aa_film_cruise){
        if(GameTime64>=aa_film_open_next||GameTime64<aa_film_open_next-F1_0){
            aa_film_open_next=GameTime64+F1_0/6;
            vms_matrix ahead;vms_vector up=aa_horizon_up;
            vm_vec_scale_add2(&up,&nose,-vm_vec_dot(&up,&nose));
            if(vm_vec_normalize(&up)<F1_0*2/5)up=viewer->orient.uvec;
            vm_vector_2_matrix(&ahead,&nose,&up,NULL);
            float here=aa_film_depth(&ahead,.6f);
            if(aa_film_open_on&&(here>=aa_film_open_depth*.9f||aa_view_depth(aa_film_open)<aa_film_open_depth*.7f||vm_vec_dot(&aa_film_open,&nose)<fl2f(.2f)))aa_film_open_on=0;
            if(!aa_film_open_on&&here<32){
                /* The route and the direction of travel count for a little more than a bare gap to one side. */
                float best=fmaxf(34,here*1.5f+6),deep=0;vms_vector pick=nose;int found=0;
                for(int k=0;k<12;k++){
                    vms_vector d=nose;
                    if(k==0){
                        if(aa_far_room<0||aa_far_room>Highest_segment_index)continue;
                        vms_vector c;compute_segment_center(&c,&Segments[aa_far_room]);
                        if(vm_vec_normalized_dir(&d,&c,&viewer->pos)<i2f(30)||vm_vec_dot(&d,&nose)<fl2f(.2f))continue;
                    }else if(k==1){d=viewer->mtype.phys_info.velocity;if(vm_vec_normalize(&d)<i2f(8)||vm_vec_dot(&d,&nose)<fl2f(.3f))continue;}
                    else if(k<8){static const float yaw[6]={.53f,-.53f,1.28f,-1.28f,2.75f,-2.75f};vm_vec_scale_add2(&d,&ahead.rvec,fl2f(yaw[k-2]));}
                    else {static const float pitch[4]={.49f,-.49f,1.19f,-1.19f};vm_vec_scale_add2(&d,&ahead.uvec,fl2f(pitch[k-8]));}
                    vm_vec_normalize(&d);
                    float depth=aa_view_depth(d),worth=depth*(k<2?1.3f:1.f);if(depth>=34&&worth>best){best=worth;deep=depth;pick=d;found=1;}
                }
                if(found){aa_film_open=pick;aa_film_open_depth=deep;aa_film_open_on=1;}
            }
        }
    }else aa_film_open_on=0;
    aa_film_open_w+=((aa_film_open_on?1.f:0.f)-aa_film_open_w)*(1-expf(-dt/.45f));
    if(aa_film_open_w>.01f){
        vm_vec_scale(&want_f,fl2f(1-.85f*aa_film_open_w));vm_vec_scale_add2(&want_f,&aa_film_open,fl2f(.85f*aa_film_open_w));
        if(vm_vec_normalize(&want_f)<F1_0/10)want_f=nose;
    }
    want_u=aa_horizon_up;
    vm_vec_scale_add2(&want_u,&want_f,-vm_vec_dot(&want_u,&want_f));
    if(vm_vec_normalize(&want_u)<F1_0*2/5)want_u=viewer->orient.uvec;   /* nose near the vertical: no horizon to hold */
    else {vm_vec_scale(&want_u,fl2f(.85f));vm_vec_scale_add2(&want_u,&viewer->orient.uvec,fl2f(.15f));vm_vec_normalize(&want_u);}
    if(index!=aa_film_object||viewer->signature!=aa_film_signature||GameTime64-aa_film_time>F1_0/2||GameTime64<aa_film_time||
       vm_vec_dot(&aa_film_f,&want_f)<F1_0/5){
        aa_film_f=want_f=nose;aa_film_u=want_u;aa_film_object=index;aa_film_signature=viewer->signature;
        aa_film_open_on=0;aa_film_open_w=0;
        aa_film_ease=EM_ASM_DOUBLE(return Math.max(0,Math.min(1,Module.comfort?.smooth||0)));
        aa_film_probe=EM_ASM_INT(return !!Module.cameraProbe);
    }else{
        int fighting=own?!aa_film_cruise:1;
        float nose=1-expf(-dt/((fighting?.06f:.13f)*(1+2.5f*aa_film_ease))),level=1-expf(-dt/.35f);
        vms_vector change;
        vm_vec_sub(&change,&want_f,&aa_film_f);vm_vec_scale_add2(&aa_film_f,&change,fl2f(nose));
        if(vm_vec_normalize(&aa_film_f)<F1_0/10)aa_film_f=want_f;
        vm_vec_sub(&change,&want_u,&aa_film_u);vm_vec_scale_add2(&aa_film_u,&change,fl2f(level));
        if(vm_vec_normalize(&aa_film_u)<F1_0/10)aa_film_u=want_u;
    }
    aa_film_time=GameTime64;
    vm_vector_2_matrix(view,&aa_film_f,&aa_film_u,NULL);
    *zoom=fixmul(Render_zoom,fl2f(1.0));
    if(own&&aa_film_probe){
        static fix64 next;
        if(GameTime64>=next||GameTime64<next-F1_0){
            next=GameTime64+F1_0/10;
            aa_film_stats[0]++;
            aa_film_stats[1]+=aa_film_roll(viewer->orient.fvec,viewer->orient.uvec,aa_horizon_up);
            aa_film_stats[2]+=aa_film_roll(view->fvec,view->uvec,aa_horizon_up);
            aa_film_stats[3]+=aa_film_filled(&viewer->orient,.6f);
            aa_film_stats[4]+=aa_film_filled(view,.6f/1.0);
            float lag=acosf(aa_clamp(f2fl(vm_vec_dot(&view->fvec,&viewer->orient.fvec)),-1,1))*57.29578f;
            if(lag>aa_film_stats[5])aa_film_stats[5]=lag;
            static vms_vector was_ship,was_film;static fix64 was_time;
            if(GameTime64-was_time<F1_0/2&&GameTime64>was_time){
                aa_film_stats[6]+=acosf(aa_clamp(f2fl(vm_vec_dot(&was_ship,&viewer->orient.fvec)),-1,1))*57.29578f;
                aa_film_stats[7]+=acosf(aa_clamp(f2fl(vm_vec_dot(&was_film,&view->fvec)),-1,1))*57.29578f;
            }
            was_ship=viewer->orient.fvec;was_film=view->fvec;was_time=GameTime64;
            aa_film_stats[8]+=aa_film_open_on;
            if(aa_film_cruise){aa_film_stats[9]++;aa_film_stats[10]+=aa_film_filled(&viewer->orient,.6f);aa_film_stats[11]+=aa_film_filled(view,.6f);}
        }
        if(GameTime64>=aa_film_report||GameTime64<aa_film_report-F1_0){
            aa_film_report=GameTime64+F1_0/2;
            EM_ASM(Module.demoCamera=({samples:$0,shipRoll:$1,cameraRoll:$2,shipFilled:$3,cameraFilled:$4,maxLag:$5});,
                aa_film_stats[0],aa_film_stats[1],aa_film_stats[2],aa_film_stats[3],aa_film_stats[4],aa_film_stats[5]);
            EM_ASM(Module.demoCamera.shipTurn=$0;Module.demoCamera.cameraTurn=$1;Module.demoCamera.openView=$2;,
                aa_film_stats[6],aa_film_stats[7],aa_film_stats[8]);
            EM_ASM(Module.demoCamera.cruise=$0;Module.demoCamera.cruiseShipFilled=$1;Module.demoCamera.cruiseCameraFilled=$2;,
                aa_film_stats[9],aa_film_stats[10],aa_film_stats[11]);
        }
    }
    return 1;
}

void astra_auto_arena_reset(void){aa_level=-999;aa_dead_since=0;aa_deaths=aa_kills=aa_collects=0;}
