/**
 * What the dragon has just been seen to do, by name, for whoever keeps count of
 * it (the journal). A part that knows best when its own moment is there reports
 * it here; nobody need be listening.
 */
export type Moment =
  // Watched by the journal itself:
  | 'bask' | 'catch' | 'greens' | 'dig' | 'drink' | 'sleep' | 'hide' | 'wave' | 'bob' | 'warning' | 'stroke' | 'worm' | 'roach' | 'berry' | 'ball' | 'mirror' | 'bath' | 'hands'
  // Reported by their own parts:
  | 'shedding' | 'rubbing' | 'fresh' | 'returned' | 'moved';
export class Moments {
  private ears: ((m: Moment) => void)[] = [];
  listen(ear: (m: Moment) => void) {this.ears.push(ear);}
  happened(m: Moment) {for (const ear of this.ears) ear(m);}
}
