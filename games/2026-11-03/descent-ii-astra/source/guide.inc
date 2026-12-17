/* Recovery for the campaign demonstration.  The native companion owns its
 * route, goal selection and cage release.  We only fly, fire and use the
 * normal "next goal" command, just like a player. */
#include "escort.h"
extern int ok_for_buddy_to_talk(void);

enum { AG_IDLE, AG_FETCH, AG_FOLLOW, AG_INTERCEPT };
static struct {
    int bot, signature, state, cage, keys, lead, lead_signature;
    int milestone, best, routed, linked, from, trail, attempts, releases, missiles, return_frames;
    fix64 progress, retry, following, last_lead, started, yield_until;
    vms_vector sidestep;
} ag;

static int ag_companion(int i) {
    return i>=0 && i<=Highest_object_index && Objects[i].type==OBJ_ROBOT &&
        Robot_info[Objects[i].id].companion && !(Objects[i].flags&(OF_SHOULD_BE_DEAD|OF_EXPLODING));
}
static int ag_alive(void) {
    return !aa_arena && ag_companion(ag.bot) && Objects[ag.bot].signature==ag.signature;
}
static void ag_reset(void) {
    memset(&ag,0,sizeof ag);
    ag.cage=ag.bot=ag.lead=ag.from=ag.milestone=-1;
    ag.keys=Players[Player_num].flags&14;
    ag.progress=GameTime64;ag.best=MAX_SEGMENTS;
    if(!aa_arena)for(int i=0;i<=Highest_object_index;i++)if(ag_companion(i)){
        ag.bot=i;ag.signature=Objects[i].signature;break;
    }
}
static void ag_end(int cooldown) {
    ag.state=AG_IDLE;ag.routed=0;ag.lead=ag.cage=-1;ag.yield_until=0;
    ag.milestone=-1;ag.best=MAX_SEGMENTS;ag.progress=GameTime64;
    ag.retry=GameTime64+i2f(cooldown);
}
static int ag_key(int id) {
    return id>=POW_KEY_BLUE && id<=POW_KEY_GOLD && !(ag.keys&(2<<(id-POW_KEY_BLUE)));
}
static int ag_carrier(int i) {
    if(!aa_hostile(i))return 0;
    object *o=&Objects[i];
    return o->contains_type==OBJ_POWERUP && o->contains_count>0 && ag_key(o->contains_id);
}
static int ag_destination(int i) {
    if(!aa_object_available(i))return 0;
    object *o=&Objects[i];
    return (o->type==OBJ_POWERUP&&ag_key(o->id)) || ag_carrier(i) ||
        o->type==OBJ_CNTRLCEN || (aa_hostile(i)&&Robot_info[o->id].boss_flag);
}
/* The escort checks the bot's cell and its neighbors for intact grates.
 * Approach the reachable face, including cages with more than one grate. */
static int ag_cage(int cell) {
    int nearest=-1,best=MAX_SEGMENTS;
    for(int j=-1;j<6;j++){
        int room=j<0?cell:Segments[cell].children[j];
        if(room<0)continue;
        for(int s=0;s<6;s++){
            int w=Segments[room].sides[s].wall_num;
            if(w<0||Walls[w].type!=WALL_BLASTABLE||(Walls[w].flags&WALL_BLASTED))continue;
            int other=Segments[room].children[s];
            if(aa_dist[room]>=0&&aa_dist[room]<best){nearest=w;best=aa_dist[room];}
            if(other<0||aa_dist[other]<0||aa_dist[other]>=best)continue;
            for(int k=0;k<6;k++)if(Segments[other].children[k]==room){
                int back=Segments[other].sides[k].wall_num;
                if(back>=0&&Walls[back].type==WALL_BLASTABLE&&!(Walls[back].flags&WALL_BLASTED)){
                    nearest=back;best=aa_dist[other];
                }
            }
        }
    }
    return nearest;
}
/* A new supply, kill or incidental switch doesn't count as getting closer
 * to a key.  Track the best remaining distance to a concrete objective. */
static int ag_lost(int bot_distance) {
    int direct=aa_phase==1||aa_phase==3||aa_phase==11||
        (aa_phase==4&&aa_mission_wall>=0&&(ag.linked||aa_switch_shootable(aa_mission_wall)));
    if(direct && aa_mission>=0 && aa_dist[aa_mission]>=0){
        if(ag.milestone!=aa_mission||aa_dist[aa_mission]<ag.best){
            ag.milestone=aa_mission;ag.best=aa_dist[aa_mission];ag.progress=GameTime64;
        }
        if(aa_combat_object(aa_combat_target)&&aa_can_see(aa_combat_target)&&
            GameTime64-aa_damage_since<F1_0)ag.progress=GameTime64;
        if((aa_phase==3||aa_phase==11)&&ag.best<=2)return 0;
    }
    fix64 idle=GameTime64-ag.progress;
    if(direct)return idle>i2f(19);
    /* Ask before leaving a nearby cage behind on a blind detour. */
    return idle>(bot_distance>=0&&bot_distance<=5?F1_0/4:i2f(8));
}
static void ag_improve(int distance) {
    if(distance>=0&&distance<ag.best){ag.best=distance;ag.progress=GameTime64;}
}
static void ag_update(void) {
    ag.routed=0;
    if(aa_arena)return;
    int keys=Players[Player_num].flags&14;
    if(keys!=ag.keys||Control_center_destroyed||ag.progress>GameTime64){
        if(keys!=ag.keys)aa_mission=-1;
        ag.keys=keys;ag_end(0);
    }
}
static int ag_plan(void) {
    if(aa_arena||Control_center_destroyed)return 0;
    if(aa_phase==6||aa_phase==AA_TIMED_CROSSING||GameTime64<ag.retry)return 0;
    int here=ConsoleObject->segnum;
    int bot=ag_alive()?Objects[ag.bot].segnum:-1;
    if(!ag.state){
        if(!ag_lost(bot>=0?aa_dist[bot]:MAX_SEGMENTS))return 0;
        if(bot>=0&&aa_dist[bot]>=0){
            ag.state=AG_FETCH;ag.attempts++;
        }else{
            /* Mines without a reachable companion still need a way to
             * progress when the key is inside a robot. */
            for(int i=0;i<=Highest_object_index;i++)if(ag_carrier(i)&&aa_dist[Objects[i].segnum]>=0){
                ag.lead=i;ag.lead_signature=Objects[i].signature;ag.state=AG_INTERCEPT;break;
            }
            if(!ag.state){ag_end(8);return 0;}
        }
        ag.progress=ag.started=GameTime64;ag.best=MAX_SEGMENTS;
        aa_supply_until=0;aa_explore_retry=-1;aa_escape_until=0;
    }
    /* Only the navigation timeout pauses while we are exchanging hits.
     * The independent upper limit below still ends a repeated skirmish. */
    if(aa_hostile(aa_combat_target)&&aa_can_see(aa_combat_target)&&
        GameTime64-aa_damage_since<F1_0)ag.progress=GameTime64;
    int room=bot;
    if(ag.state!=AG_INTERCEPT && bot<0){ag_end(5);return 0;}
    if(ag.state==AG_FETCH){
        int w=Buddy_objnum==ag.bot&&Buddy_allowed_to_talk?-1:ag_cage(bot);
        if(w>=0){
            ag.cage=w;room=Walls[w].segnum;
            ag_improve(aa_dist[room]);
        }else if(Buddy_objnum==ag.bot && ok_for_buddy_to_talk()){
            if(ag.cage>=0)ag.releases++;
            ag.state=AG_FOLLOW;ag.cage=-1;ag.from=bot;
            ag.progress=ag.last_lead=GameTime64;ag.best=MAX_SEGMENTS;
            set_escort_special_goal(KEY_0);
        }
    }
    if(ag.state==AG_FOLLOW){
        int leading=Ai_local_info[ag.bot].mode==AIM_GOTO_OBJECT;
        if(leading&&ag_destination(Escort_goal_index)){
            ag.lead=Escort_goal_index;ag.lead_signature=Objects[ag.lead].signature;
            ag.last_lead=GameTime64;
        }
        if(ag.from!=bot){ag.from=bot;if(leading)ag.trail++;}
        if(ag.lead>=0){
            if(!ag_destination(ag.lead)||Objects[ag.lead].signature!=ag.lead_signature){
                ag_end(2);aa_mission=-1;return 0;
            }
            int left=aa_dist[Objects[ag.lead].segnum];
            /* If it cannot pass a gate but we've found the switch,
             * break off and open the route for both ships. */
            if(left<0&&aa_phase==4&&ag.linked){ag_end(5);return 0;}
            ag_improve(left);
            /* Take point on a sighted carrier or a close objective.  If
             * the guide turns back repeatedly, finish its last useful lead. */
            if(left>=0&&(left<=1||aa_can_see(ag.lead)||
                GameTime64-ag.progress>i2f(8)||GameTime64-ag.last_lead>i2f(6))){
                if(!ag_carrier(ag.lead)){ag_end(4);aa_mission=-1;return 0;}
                ag.state=AG_INTERCEPT;ag.progress=GameTime64;ag.best=MAX_SEGMENTS;
            }
        }
    }
    if(ag.state==AG_INTERCEPT){
        if(!ag_carrier(ag.lead)||Objects[ag.lead].signature!=ag.lead_signature){
            ag_end(2);aa_mission=-1;return 0;
        }
        room=Objects[ag.lead].segnum;ag_improve(aa_dist[room]);
        if(aa_can_see(ag.lead))ag.progress=GameTime64;
    }
    if(room<0||aa_dist[room]<0||GameTime64-ag.progress>i2f(16)||GameTime64-ag.started>i2f(95)){
        ag_end(12);aa_mission=-1;return 0;
    }
    aa_goal=room;aa_object=aa_wall=-1;aa_mode=aa_route_mode=0;
    aa_next=GameTime64+(ag.state==AG_FETCH?F1_0/4:F1_0/10);
    ag.routed=1;return 1;
}
/* Keep the guns on a pursuer while strafing back to the route. Commit
 * to a dogfight when a robot blocks the corridor or the shot is poor. */
static int ag_fighting_retreat(int enemy,vms_vector *course){
    if(!ag.routed||!aa_hostile(enemy)||enemy==ag.lead||aa_goal==ConsoleObject->segnum||
        !aa_visible(course,ConsoleObject->size))return 0;
    if(ag.state!=AG_FETCH&&aa_dist[aa_goal]<4)return 0;
    vms_vector path,bearing;
    if(vm_vec_normalized_dir(&path,course,&ConsoleObject->pos)<i2f(9))return 0;
    float distance=f2fl(vm_vec_normalized_dir(&bearing,&Objects[enemy].pos,&ConsoleObject->pos));
    return vm_vec_dot(&path,&bearing)<fl2f(.55f)&&distance>18;
}
static int ag_fly(vms_vector *target,vms_vector *aim,float *speed) {
    if(!ag.routed||ag.state!=AG_FOLLOW||!ag_alive())return 0;
    object *o=&Objects[ag.bot];ag.following+=FrameTime;
    vms_vector dir;float d=f2fl(vm_vec_normalized_dir(&dir,&o->pos,&ConsoleObject->pos));
    if(d>95||!aa_visible(&o->pos,0))return 0;
    *aim=o->pos;
    /* Match its outward velocity and leave room for the bot to turn back
     * to check on us.  Never cut a corner narrower than the ship. */
    if(ag.yield_until>GameTime64&&d<25&&aa_visible(&ag.sidestep,ConsoleObject->size)){
        *target=ag.sidestep;*speed=24;return 1;
    }
    if(d<12){
        if(d<1)dir=ConsoleObject->orient.fvec;
        /* Slide out of its way before rejoining. A companion returning
         * through a doorway needs the middle of the tunnel. */
        for(int n=0;n<10;n++){
            vms_vector shift;
            vm_vec_copy_scale(&shift,&dir,-F1_0);
            if(n%5!=4)vm_vec_scale_add2(&shift,n%5<2?&ConsoleObject->orient.rvec:&ConsoleObject->orient.uvec,
                n%2?i2f(2):-i2f(2));
            vm_vec_normalize(&shift);
            vm_vec_scale_add(&ag.sidestep,&ConsoleObject->pos,&shift,n<5?i2f(12):i2f(6));
            if(aa_len(&ag.sidestep,&o->pos)<d+2||!aa_visible(&ag.sidestep,ConsoleObject->size))continue;
            ag.yield_until=GameTime64+F1_0/2;
            *target=ag.sidestep;*speed=24;return 1;
        }
        *speed=0;return 1;
    }
    float radial=f2fl(vm_vec_dot(&dir,&o->mtype.phys_info.velocity));
    float spacing=aa_clamp(16+.18f*f2fl(vm_vec_mag(&ConsoleObject->mtype.phys_info.velocity)),16,26);
    vms_vector behind;
    vm_vec_scale_add(&behind,&o->pos,&dir,-i2f(11));
    if(d<spacing+4 || aa_visible(&behind,ConsoleObject->size)){
        *target=behind;*speed=aa_clamp(2.4f*(d-spacing)+fmaxf(0,radial),0,72);
    }
    return 1;
}
static const char *ag_action(void) {
    if(ag.state==AG_INTERCEPT)return "Hunting key carrier";
    if(ag.state==AG_FETCH)return aa_goal==ConsoleObject->segnum?"Freeing guide bot":"Finding guide bot";
    return aa_dist[aa_goal]>3?"Catching up with guide bot":"Following guide bot";
}
static void ag_status(void) {
    int i=ag_alive()?ag.bot:-1;
    EM_ASM(Module.autoGuide=({state:$0,bot:$1,room:$2,free:!!$3,goal:$4,lead:$5,keys:$6,cage:$7,
        calls:$8,releases:$9,following:$10,trail:$11,missiles:$12,mode:$13,range:$14,returnFrames:$15});,
        ag.routed?ag.state:0,i,i<0?-1:Objects[i].segnum,i>=0&&Buddy_allowed_to_talk,
        i<0?-1:Escort_goal_object,ag.lead,ag.keys,ag.cage,ag.attempts,ag.releases,
        (double)ag.following/F1_0,ag.trail,ag.missiles,i<0?-1:Ai_local_info[i].mode,
        i<0?-1.f:aa_len(&Objects[i].pos,&ConsoleObject->pos),ag.return_frames);
}
