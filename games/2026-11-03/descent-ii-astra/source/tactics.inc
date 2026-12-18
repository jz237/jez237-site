/* Overload-only attack rhythms. D2 navigation, projectiles and collisions remain
 * authoritative. No target knowledge, firing or blink travel through walls. */
typedef struct {int signature,phase,volley,visible;fix64 charge,ready,probe,blink;float glow;} ot_state;
static ot_state ot_states[MAX_OBJECTS];
static void astra_d2_tactics_reset(void);
void astra_ov_tactics_reset(void){memset(ot_states,0,sizeof ot_states);astra_d2_tactics_reset();}
static ot_state *ot_get(object *o){ot_state *s=&ot_states[o-Objects];if(s->signature!=o->signature){memset(s,0,sizeof *s);s->signature=o->signature;s->ready=GameTime64+F1_0/2;}return s;}
static int ot_enabled(object *o){extern int astra_ov_enabled(void);return astra_ov_enabled()&&o->type==OBJ_ROBOT&&o->id<25&&o->control_type==CT_AI&&!(o->flags&(OF_EXPLODING|OF_SHOULD_BE_DEAD))&&!Player_is_dead;}
static int ot_clear(object *o,vms_vector *from,vms_vector *to,fix radius){
    int room=find_point_seg(from,o->segnum);if(room<0)return 0;
    fvi_query query={0};fvi_info hit;query.p0=from;query.p1=to;query.startseg=room;query.rad=radius;query.thisobjnum=o-Objects;query.flags=0;
    return find_vector_intersection(&query,&hit)==HIT_NONE;
}
static int ot_phase(object *o){if(o->id<19||o->id>21)return 0;float health=f2fl(o->shields)/fmaxf(1,f2fl(Robot_info[o->id].strength));return health<.32?2:health<.66?1:0;}
float astra_ov_telegraph(object *o){if(!ot_enabled(o))return 0;ot_state *s=ot_get(o);return s->charge?s->glow:0;}
static int astra_ov_fire(object *o,vms_vector *gun,int gun_num){
    if(!ot_enabled(o))return 0;
    ot_state *s=ot_get(o);ai_local *ai=&Ai_local_info[o-Objects];int id=o->id,boss=id>=19&&id<=21,phase=ot_phase(o);
    ai->next_fire=F1_0/20;ai->next_fire2=F1_0/20;
    if(Players[Player_num].flags&PLAYER_FLAGS_CLOAKED||!ot_clear(o,&o->pos,gun,0)||!ot_clear(o,gun,&ConsoleObject->pos,0)){s->charge=0;s->glow=0;return 1;}
    if(GameTime64<s->ready)return 1;
    float windup=boss?.9f-phase*.12f:(id==6||id==7||id==13||id==14)?.65f:(id==15||id==16)?.45f:.26f;
    if(!s->charge){s->charge=GameTime64?GameTime64:1;s->phase=phase;}
    s->glow=fminf(1,(float)(GameTime64-s->charge)/fl2f(windup));
    if(s->glow<1)return 1;
    vms_vector aim;vm_vec_normalized_dir_quick(&aim,&ConsoleObject->pos,gun);
    if(vm_vec_dot(&aim,&o->orient.fvec)<fl2f(.65))return 1;
    int count=boss?3+phase:(id==6||id==7)?3:(id==2||id==3)?2:1;
    int weapon=Robot_info[id].weapon_type;
    int style=boss?(id-19)%3:0;
    if(boss&&style==2&&s->volley%3==2){weapon=15;count=2;}
    for(int shot=0;shot<count;shot++){
        vms_vector direction=aim;float offset=(shot-(count-1)*.5f)*(boss?.10f:.055f);
        vm_vec_scale_add2(&direction,style==1&&s->volley%2?&o->orient.uvec:&o->orient.rvec,fl2f(offset));vm_vec_normalize(&direction);
        Laser_create_new_easy(&direction,gun,o-Objects,weapon,1);
    }
    s->volley++;s->charge=0;s->glow=0;
    float delay=boss?(style==0?1.45f:style==1?.95f:1.7f)-phase*.18f:fmaxf(.28f,f2fl(Robot_info[id].firing_wait[Difficulty_level]));
    if(id==2||id==3){vms_vector recoil=aim;vm_vec_scale(&recoil,-i2f(12));vm_vec_add2(&o->mtype.phys_info.velocity,&recoil);}
    s->ready=GameTime64+fl2f(delay);ai->next_fire=fl2f(delay);ai->next_fire2=fl2f(delay);
    EM_ASM(Module.overloadTacticsShots=(Module.overloadTacticsShots||0)+$0;Module.overloadLastAttack=({type:$1,phase:$2,style:$3});,count,id,phase,style);
    return 1;
}
void astra_ov_tactics_frame(object *o){
    if(!ot_enabled(o))return;ot_state *s=ot_get(o);
    fix distance=vm_vec_dist_quick(&o->pos,&ConsoleObject->pos);if(distance>i2f(260)){s->charge=0;s->glow=0;return;}
    if(GameTime64>=s->probe){s->visible=!(Players[Player_num].flags&PLAYER_FLAGS_CLOAKED)&&ot_clear(o,&o->pos,&ConsoleObject->pos,0);s->probe=GameTime64+F1_0/5;}
    if(!s->visible){s->charge=0;s->glow=0;return;}
    int id=o->id;float speed=f2fl(Robot_info[id].max_speed[Difficulty_level]);
    if(id==13||id==14)return; /* authored stationary sentries */
    if(s->charge){vm_vec_scale(&o->mtype.phys_info.velocity,fl2f(fmaxf(.7f,1-f2fl(FrameTime)*3)));return;}
    if(id==11||id==12||id==15||id==16||id>=19){
        float side=((o->signature+s->volley/2)&1)?1:-1;
        vm_vec_scale_add2(&o->mtype.phys_info.velocity,&o->orient.rvec,fl2f(side*speed*.5f*f2fl(FrameTime)));
        fix length=vm_vec_mag_quick(&o->mtype.phys_info.velocity);if(length>fl2f(speed)&&length>0)vm_vec_scale(&o->mtype.phys_info.velocity,fixdiv(fl2f(speed),length));
    }
    if((id==17||id==18)&&GameTime64>s->blink&&distance<i2f(150)){
        s->blink=GameTime64+i2f(6);vms_vector destination=o->pos;vm_vec_scale_add2(&destination,&o->orient.rvec,o->size*((o->signature+s->volley)&1?3:-3));
        int room=find_point_seg(&destination,o->segnum);
        if(room>=0&&ot_clear(o,&o->pos,&destination,o->size)&&ot_clear(o,&destination,&ConsoleObject->pos,0)){
            object_create_explosion(o->segnum,&o->pos,o->size,VCLIP_MORPHING_ROBOT);
            o->pos=destination;obj_relink(o-Objects,room);object_create_explosion(room,&o->pos,o->size,VCLIP_MORPHING_ROBOT);s->ready=GameTime64+F1_0/2;
        }
    }
}

/* Original / Vertigo: warn before native volleys, retaining each robot's own
 * guns, leading, burst pattern and boss powers. Never adapt Overload type IDs. */
typedef struct {int signature,phase,volleys;fix64 charge,last,follow;float glow;} dt_state;
static dt_state dt_states[MAX_OBJECTS];
static int dt_enabled(object *o){
    extern int astra_ov_enabled(void);
    if(astra_ov_enabled()||Game_mode&GM_MULTI||Player_is_dead||o->type!=OBJ_ROBOT||o->id>=N_robot_types||o->control_type!=CT_AI||o->flags&(OF_EXPLODING|OF_SHOULD_BE_DEAD))return 0;
    robot_info *r=&Robot_info[o->id];
    return !r->companion&&!r->thief&&!r->attack_type&&!r->kamikaze&&!o->ctype.ai_info.dying_start_time&&!(r->boss_flag&&Boss_dying_start_time);
}
static dt_state *dt_get(object *o){dt_state *s=&dt_states[o-Objects];if(s->signature!=o->signature||GameTime64<s->last){memset(s,0,sizeof *s);s->signature=o->signature;}s->last=GameTime64;return s;}
static int dt_phase(object *o){
    if(!Robot_info[o->id].boss_flag)return 0;
    /* Match copy_defaults_to_robot: difficulty scales the initial boss health. */
    fix total=Robot_info[o->id].strength/(NDL+3)*(Difficulty_level+4);if(!Difficulty_level)total/=2;
    return o->shields<total/3?2:o->shields<total-total/3?1:0;
}
float astra_d2_telegraph(object *o){
    if(!o||o<Objects||o>Objects+Highest_object_index||!dt_enabled(o)||Players[Player_num].flags&PLAYER_FLAGS_CLOAKED)return 0;
    dt_state *s=dt_get(o);return s->charge&&GameTime64-s->charge<i2f(3)?s->glow:0;
}
static int astra_d2_charge(object *o,vms_vector *gun){
    if(!dt_enabled(o))return 0;
    dt_state *s=dt_get(o);ai_local *ai=&Ai_local_info[o-Objects];robot_info *r=&Robot_info[o->id];
    /* Preserve native blind-fire behaviour while cloaked; never use the actual
     * cloaked position for our warning or new targeting information. */
    if(Players[Player_num].flags&PLAYER_FLAGS_CLOAKED){s->charge=0;s->glow=0;return 0;}
    if(!ot_clear(o,&o->pos,gun,0)||!ot_clear(o,gun,&ConsoleObject->pos,0)){s->charge=0;s->glow=0;ai->next_fire=F1_0/10;ai->next_fire2=F1_0/10;return 1;}
    if(ai->rapidfire_count>0||GameTime64<s->follow)return 0;
    s->phase=dt_phase(o);
    int weapon=r->weapon_type;int heavy=weapon>=0&&weapon<N_weapon_types&&(Weapon_info[weapon].homing_flag||Weapon_info[weapon].damage_radius>i2f(8));
    float duration=r->boss_flag?.70f-s->phase*.08f:heavy?.42f:.22f;
    if(!s->charge||GameTime64-s->charge>i2f(3))s->charge=GameTime64?GameTime64:1;
    s->glow=fminf(1,(float)(GameTime64-s->charge)/fl2f(duration));
    if(s->glow<1){ai->next_fire=F1_0/40;ai->next_fire2=F1_0/40;return 1;}
    s->charge=0;s->glow=0;s->follow=GameTime64+F1_0/5;s->volleys++;return 0;
}
static void astra_d2_fired(object *o,int gun){
    if(!dt_enabled(o))return;dt_state *s=dt_get(o);ai_local *ai=&Ai_local_info[o-Objects];int phase=dt_phase(o);
    fix *delay=gun==0&&Robot_info[o->id].weapon_type2!=-1?&ai->next_fire2:&ai->next_fire;
    /* Burst spacing and projectile damage stay native. Damaged bosses press
     * more often, with a clear recovery after every third advanced volley. */
    if(phase&&*delay>F1_0/4)*delay=fixmul(*delay,fl2f(s->volleys%3==0?1.12f:1-phase*.09f));
    EM_ASM(Module.d2TacticsShots=(Module.d2TacticsShots||0)+1;Module.d2LastAttack=({type:$0,boss:!!$1,phase:$2,volley:$3,delay:$4});,o->id,Robot_info[o->id].boss_flag,phase,s->volleys,f2fl(*delay));
}

static void astra_d2_tactics_reset(void){memset(dt_states,0,sizeof dt_states);}


/* pyre112: gentle modern movement for Original / Vertigo robots, solo only (the same gate as the
 * volley warning). A robot the original data makes evasive at this difficulty (evade_speed above 0)
 * sidesteps a player shot that would hit it, out of the shot's line; a badly damaged robot that is
 * not a boss backs away from a close player instead of closing in. It keeps firing as before.
 * Flight comfort > Gameplay turns it off. No random numbers. */
typedef struct {int signature;fix64 dodge_until,next_scan,circle_until;vms_vector dodge;int circle_dir;} dm_state;
static dm_state dm_states[MAX_OBJECTS];
static int dm_on(void){static int on=1,calls;if(calls++%240==0)on=EM_ASM_INT(return Module.comfort?.robots===false?0:1);return on;}
int astra_boost_enabled(void){static int on,calls;if(calls++%60==0)on=EM_ASM_INT(return Module.comfort?.boost?1:0);return on;}
/* pyre113: which robots move this way. Original and Vertigo robots with the volley-warning
 * exclusions, and Overload robots except the stationary sentries and the bosses. Solo, or in a
 * co-op game only the robots this player controls (the one who moves a robot sends its position,
 * so everyone sees the same dodge). */
static int dm_enabled(object *o){
    extern int astra_ov_enabled(void);
    if(Player_is_dead||o->type!=OBJ_ROBOT||o->id>=N_robot_types||o->control_type!=CT_AI||o->flags&(OF_EXPLODING|OF_SHOULD_BE_DEAD))return 0;
    if(Game_mode&GM_MULTI&&(!(Game_mode&GM_MULTI_COOP)||o->ctype.ai_info.REMOTE_OWNER!=Player_num))return 0;
    robot_info *r=&Robot_info[o->id];
    if(astra_ov_enabled())return o->id<25&&o->id!=13&&o->id!=14&&!(o->id>=19&&o->id<=21);
    return !r->companion&&!r->thief&&!r->attack_type&&!r->kamikaze&&!o->ctype.ai_info.dying_start_time&&!(r->boss_flag&&Boss_dying_start_time);
}
/* The player ship nearest to a robot: in solo the pilot, in co-op any connected pilot. */
static object *dm_nearest_player(object *o){
    if(!(Game_mode&GM_MULTI))return ConsoleObject;
    object *best=NULL;fix closest=0;
    for(int i=0;i<N_players;i++){
        if(Players[i].connected!=CONNECT_PLAYING||Players[i].objnum<0)continue;object *p=&Objects[Players[i].objnum];if(p->type!=OBJ_PLAYER)continue;
        fix d=vm_vec_dist_quick(&p->pos,&o->pos);if(!best||d<closest){best=p;closest=d;}
    }
    return best;
}
void astra_d2_move_frame(object *o){
    if(!o||o<Objects||o>Objects+Highest_object_index||!ConsoleObject||!dm_enabled(o)||!dm_on())return;
    extern int astra_ov_enabled(void);int evade=astra_ov_enabled()?2:Robot_info[o->id].evade_speed[Difficulty_level];
    robot_info *r=&Robot_info[o->id];ai_local *ail=&Ai_local_info[o-Objects];
    if(o->ctype.ai_info.behavior==AIB_STILL||ail->previous_visibility<1)return;
    dm_state *s=&dm_states[o-Objects];
    if(s->signature!=o->signature||GameTime64+F1_0<s->next_scan){memset(s,0,sizeof *s);s->signature=o->signature;}
    fix top=r->max_speed[Difficulty_level];if(top<=0)return;
    vms_vector *vel=&o->mtype.phys_info.velocity;int moved=0;
    if(evade>0&&GameTime64>=s->next_scan&&GameTime64>=s->dodge_until){
        s->next_scan=GameTime64+F1_0/10;
        for(int i=0;i<=Highest_object_index;i++){
            object *w=&Objects[i];if(w->type!=OBJ_WEAPON||w->ctype.laser_info.parent_type!=OBJ_PLAYER)continue;
            fix speed=vm_vec_mag_quick(&w->mtype.phys_info.velocity);if(speed<i2f(20))continue;
            vms_vector dir=w->mtype.phys_info.velocity,rel,off;vm_vec_scale(&dir,fixdiv(F1_0,speed));
            vm_vec_sub(&rel,&o->pos,&w->pos);fix along=vm_vec_dot(&rel,&dir);if(along<=0||along>i2f(70))continue;
            off=rel;vm_vec_scale_add2(&off,&dir,-along);fix miss=vm_vec_mag_quick(&off);if(miss>o->size+i2f(3))continue;
            if(miss<F1_0/8){off=o->orient.rvec;if((o-Objects)&1)vm_vec_negate(&off);}else vm_vec_scale(&off,fixdiv(F1_0,miss));
            vm_vec_copy_scale(&s->dodge,&off,fixmul(top,fl2f(.65f+.12f*evade)));s->dodge_until=GameTime64+fl2f(.4f);
            if(Game_mode&GM_MULTI)multi_send_robot_position(o-Objects,1);
            EM_ASM(Module.d2Dodges=(Module.d2Dodges||0)+1);break;
        }
    }
    if(GameTime64<s->dodge_until){
        vms_vector unit=s->dodge;vm_vec_normalize_quick(&unit);fix part=vm_vec_dot(vel,&unit);vm_vec_scale_add2(vel,&unit,-part);vm_vec_add2(vel,&s->dodge);moved=1;
    }else if(!r->boss_flag&&o->shields<fixmul(r->strength,fl2f(.3f))){
        object *pilot=dm_nearest_player(o);if(!pilot)return;
        vms_vector away;vm_vec_sub(&away,&o->pos,&pilot->pos);fix dist=vm_vec_normalize_quick(&away);
        if(dist<i2f(45)){fix part=vm_vec_dot(vel,&away),want=fixmul(top,fl2f(.55f));if(part<want){vm_vec_scale_add2(vel,&away,fixmul(want-part,min(F1_0,FrameTime*6)));moved=1;}}
    }else if(!r->boss_flag&&ail->previous_visibility==2&&(ail->mode==AIM_CHASE_OBJECT||ail->mode==AIM_STILL)){
        /* pyre114: a robot that sees its target and is attacking keeps moving across the line of fire,
         * at two fifths of its top speed, changing direction every two to three and a half seconds,
         * or at once when a wall is close on that side. */
        object *pilot=dm_nearest_player(o);if(!pilot)return;
        vms_vector line;vm_vec_sub(&line,&pilot->pos,&o->pos);fix dist=vm_vec_normalize_quick(&line);
        if(dist>i2f(10)&&dist<i2f(80)){
            if(!s->circle_dir||GameTime64>=s->circle_until){
                s->circle_dir=s->circle_dir?-s->circle_dir:((o->signature*7)&2?1:-1);
                s->circle_until=GameTime64+i2f(2)+(((unsigned)o->signature*3u+(unsigned)(GameTime64>>16))%3)*F1_0*3/4;
            }
            vms_vector side;vm_vec_cross(&side,&line,&o->orient.uvec);
            if(vm_vec_normalize_quick(&side)<F1_0/10){vm_vec_cross(&side,&line,&o->orient.rvec);vm_vec_normalize_quick(&side);}
            if(s->circle_dir<0)vm_vec_negate(&side);
            vms_vector probe=o->pos;vm_vec_scale_add2(&probe,&side,o->size+i2f(4));
            fvi_query q={&o->pos,&probe,o->segnum,o->size/2,o-Objects,NULL,0};fvi_info hit;
            if(find_vector_intersection(&q,&hit)!=HIT_NONE){s->circle_dir=-s->circle_dir;vm_vec_negate(&side);s->circle_until=GameTime64+F1_0*3/2;}
            fix part=vm_vec_dot(vel,&side),want=fixmul(top,fl2f(.40f));
            if(part<want){vm_vec_scale_add2(vel,&side,fixmul(want-part,min(F1_0,FrameTime*4)));moved=1;}
            static int circling;if(++circling%30==0)EM_ASM(Module.d2Circling=$0;,circling);
        }
    }
    if(moved){fix limit=fixmul(top,fl2f(1.3f)),now=vm_vec_mag_quick(vel);if(now>limit)vm_vec_scale(vel,fixdiv(limit,now));}
}
