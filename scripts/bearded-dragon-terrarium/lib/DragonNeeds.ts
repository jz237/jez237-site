const clamp=(v:number)=>Math.max(0,Math.min(1,v));

/** Bounded behavioral drives, not a physiological or husbandry prediction.
 * Recovery times are illustrative; priorities follow diurnal thermoregulation,
 * satiation, rest and access to water described by the Australian Museum. */
export class DragonNeeds {
  satiety=.2;
  thirst=.2;
  fatigue=0;
  /** Appetite for plants, most of an adult's food: a meal clears it, and it is
   * back at 1 some two minutes later in a hungry animal, four in a full one. */
  greens=.6;
  /** Interest in live prey: some three crickets in a row still it, and then it
   * lets others be, unless they are as good as in its mouth, for minutes. */
  prey=1;
  preySated=false;
  /** 0..1 how long it has been without food: a hungry one takes far more mouthfuls and prey before it has had enough. */
  hungry=0;
  /** Interest in a ball: a few shoves use it up, and it is back after some minutes. */
  play=1;
  update(dt:number,distance:number,resting:boolean){
    this.satiety=clamp(this.satiety-dt/2400);
    this.thirst=clamp(this.thirst+dt/1800+distance*.004);
    this.greens=clamp(this.greens+dt/(100+140*this.satiety));
    this.prey=clamp(this.prey+dt/480);
    if(this.prey>.6)this.preySated=false;
    this.play=clamp(this.play+dt/300);
    this.fatigue=clamp(this.fatigue+distance*.035-(resting?dt/180:0));
  }
  eat(amount:number){this.satiety=clamp(this.satiety+amount);if(this.hungry)this.hungry=clamp(this.hungry-amount*1.2);}
  /** How much of its appetite a mouthful takes. */
  private get stills(){return 1-.5*this.hungry;}
  /** A cricket swallowed, or something worth more or less. */
  catch(food=.14,appetite=.3){this.eat(food);this.prey=clamp(this.prey-appetite*this.stills);if(this.prey<.2)this.preySated=true;}
  /** One mouthful of leaves: light food, so that room for a cricket remains. */
  graze(){this.eat(.012);this.greens=clamp(this.greens-.17*this.stills);}
  drink(amount:number){this.thirst=clamp(this.thirst-amount);}
  played(){this.play=clamp(this.play-.18);}
  get wantsPlay(){return this.play>.45&&this.fatigue<.7;}
  get wantsGreens(){return this.greens>=1;}
  get wantsWater(){return this.thirst>.36;}
  get wantsPrey(){return this.satiety<.9&&this.fatigue<.85;}
}
