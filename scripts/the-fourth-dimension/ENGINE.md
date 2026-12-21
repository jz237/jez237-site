# Inside the building
**Construction notes · contains the ending.** Start with the film instead if you have not seen it.

The museum is a collection of seven three-dimensional coordinate systems.
A metre in one is a metre in all. Each has its own objects, clipping planes,
gravity and lighting. It is impossible to give the entire visitor's walk one
consistent embedding in ordinary 3D. The film is a path in this space; the
space is not a video with a movable viewing angle.

### Where to go

- **C · the court.** There is a long way up, by the stair at the west wall,
  and a short way up, through the doorway towards the white step. From the
  balcony you can see the floor where you were standing. There is only one
  pool. At 1:14, pause before taking over and look for the expanding ring
  from two directions.
- **R1, R2, R3 · the registers.** Circle the black pier at the east side.
  Watch the negative space behind the fork. There are eleven addressable
  sectors; a sector can enter or leave as it is occulted. Reverse your turn.
  The repeating openings beyond the pier are also walkable, a loop through
  three small galleries. Their bobs use a common time and phase function,
  mounted in successive quarter-turns. These are repeated renderings of
  the instrument, not three physics simulations.
- **N · the nave.** Come up to the thin case on the east wall and use the
  context action. Stand to the side as the two leaves swing inward. The
  interior is its own hall, roughly 86 m along the long direction. See the
  underside of the stair, the rails and the shadow of the small opening.
  Each of the four flights adds 2.04 m. At the last landing, a step across
  the seam identifies +8.16 m with 0 m. Keep going, or descend in reverse.
- **O · the observatory.** The turning passage at the side of the stair
  changes the local vertical before it arrives here. Take over at 6:24,
  open the 4D lab and use Frame. Drag a plane, stop the motor, move the
  section and switch solids. The controls never draw explanatory text on
  the film. A marked square on the floor is a scaled plan of the stair.
- **F · the fold.** Take over during the wide shot. Move around the edge
  of the suspended architecture; use the context action to change the fold.
  Look for the return path of the inlay before taking the passage home.

Three studies are away from the camera rail. Their plinths in C are the
meridian dial at x,z = (−4.46, 2.21), tide winch at (3.99, 4.34) and quarry
sample at (−7.52, −8.62). The first is beside the west edge of the water,
the second near the opposite, southern corner and the third beyond the
head of the pool to the west. There is no separate high-detail showroom.
The close views use the objects in the hall.

## One eye, many frames of reference

See **src/gates.js** and **src/renderer.js**. Gate-local +Z points out from
each aperture, +Y runs up the jamb. For source and destination rigid frames
A and B the map is:

    M = B · Ry(π) · inverse(A)
    p' = M p             v' = rotation(M) v
    q' = rotation(M) q   M_back = inverse(M)

The half-turn is a rotation, not a mirror. It exchanges front and back
without reversing the hand that holds the ball. There are ten ordinary
pairs plus one self-paired oculus. Eye, sampled movement, orientation and
directional quantities share the maps. Intersections use a segment sweep
against the plane, followed by a rectangle test in the gate's frame. For
the curved part of the stair use **gravityAt** and **turnPoint** in the
nave: the walkway, the local down vector and the ball all turn together.

1. Clip the aperture quadrilateral in homogeneous coordinates **before**
   dividing by w. Sort useful openings and form a cropped projection. The
   eye itself, not the centre of the aperture, supplies the next view.
2. Render into a depth-backed target using the mapped eye. Reject fragments
   on the wrong side of the destination plane. The parent aperture is a
   depth-tested, depth-writing mask. Its shader reconstructs the ray at the
   plane so looking almost along a jamb does not blank the screen.
3. The approaching exit can use a full-size lighting/depth pass. When all
   four near-frustum rays lie through it, promote the mapped view to the
   main eye. The promoted image is still the live destination. No black
   frame, opacity dip or stored frame stands in for the crossing.
4. Recursion is deliberately finite: normally up to four descents, two on
   Economy and one in a reflection. Image budgets are 6/10/10/15 views by
   quality, with a separate near-threshold promotion/bridge. Small views
   use cropped, bucketed targets. No view samples the target it is writing.
   Far recursive images are not a promise of infinite resolution.

**src/director.js** uses time-aware Hermite segments on an unfolded path.
At a crossing the new chart is attached to the previous one with the inverse
gate map. Position and aim can therefore be filtered in the same continuous
space even when the coordinates in two rooms are unrelated. The seven
camera crossings are at 101, 250, 311.43, 359.41, 445, 534.5 and 578.37 s.
The Gentle variant damps aiming and carries a horizon through the pole.
It still has to make the essential turn; it is not a fixed-view alternative.

**src/walk.js** starts from the actual pose, including roll and focal angle.
Small free-motion samples are recorded in that unfolded space. Return
retraces them, switching charts at the plane. The hinge angle is recorded
even when the visitor stands still to shut a door. Interrupting a return
branches at the interpolated eye without losing the unused path or the
original clock and paused/playing choice. On very long visits the return can
skip redundant circuits when the same position, facing, aperture side,
sheet, sector state and hinge state recur within tolerance. Straight runs
are thinned without dropping corners indiscriminately. Return duration is
bounded; a long one-way walk can still retrace faster than walking speed. Movement during an
inspection cancels the assisting dolly. **src/contact.js** indexes runs of
the actual surface triangles, including moving leaves. Probe the transformed
triangles in world coordinates on a non-affine leaf. Allow a near-surface
takeover to move out of contact rather than snapping it to a new position.
When on foot the visitor stops at a drop of more than 61 cm. A crossing is
processed before this test, so the stair can still return to its foot. The
experimental sphere and a visitor using free lift can go over the lip.

## Three witnesses

**The sphere.** In the film the motion is choreographed to the tread and
landing dimensions so a scrub is deterministic. A 120 Hz orientation table
integrates the tangential rolling distance across the turns. In Explore, B
instead releases one simulated state (lapis-6) with position, velocity,
orientation and chart. Gravity, floor response, drag, water entry, other
contacts and crossing are integrated at steps no longer than 1/144 s. Two
oppositely clipped caps depict a straddling body. The far cap is a transform
of the same state, never another simulated ball. R clears the experiment.
The collision response is designed for this museum, not a general-purpose
rigid-body solver.

**The water.** A single set of ring sources drives both displacement and
lighting. A live reflected eye looks back across the water. The crown, jet
and withdrawal at the surface use explicit changing geometry; the longer
waves, caustics and meniscus are analytic effects, not a fluid solver.
The drop and camera cross the oculus separately, at 576.8 and 578.37 s.
A sheet bit follows the bead and each eye through that self-map so the bead
is not also visible as a second object in the near room. The path continues
through time zero to the impact at 0.32 s. Water, air and the camera do not
use a fade to disguise the join.

**The gold.** The fork runs in cylindrical coordinates around the restored
drums. There are separate margins, ragged cleavage and burnished metal.
The repair is real geometry; a view back through a threshold sees it from
the other eye. In the fold a closed, chased path in the architectural
section carries the moving light from the column around the arch, down
the treads and back. The streak follows the projected curve, not a screen
coordinate.

## Fourth-dimensional construction

**src/polytope.js** builds the tesseract from all sign combinations of
(1,1,1,1), and the regular 24-cell from permutations and sign choices of
(√2,√2,0,0). Both have circumradius 2. Adjacency uses squared edge length
4; supporting planes provide the original cells. The counts
(vertices, edges, faces, cells) are (16,32,24,8) and (24,96,96,24).

A product of ordinary orthonormal two-axis rotations in XW, YW and ZW
acts on each 4-vector. For a projection, use xyz × 3/(3−w). The eye lies
outside the circumsphere. A **section** instead intersects each edge with
w=h, deduplicates shared points, then forms and orders a polygon on each
cut cell. It is a different solid, not a clipping shader on a projected
mesh. The slider measures a fraction of the current extent along w.

**src/observatory.js** renders the moving rods and joints into a 1280²
overhead shadow map. Around 6:21–6:27 the tesseract comes into register:
the w=±1 squares have half-widths 2.24 × 3/2 = 3.36 m and 2.24 × 3/4 =
1.68 m, matching the 70%-scale stair plan and its mitres. The shadow is
not a prerecorded floor animation.

**src/fold.js** places architectural sections on distinct constant-w
leaves. On a single leaf, the same 4D rotations followed by perspective
from d=67 restrict to a 3D projective transformation. Each leaf uses that
matrix for the geometry and its shadow. Shading transforms the normals
using the local projective Jacobian. This is an authored sectional model
of the rooms, not a claim that every room, guest and water molecule is
being simulated as a four-dimensional solid.

## Light, resolution and audio

- Static sky radiance and directional diffuse light are precomputed.
  The three grids contain 62×44×72, 48×40×128 and 40×32×40 probes, with
  six incident lobes per probe. Moving shadows, aperture views, reflection,
  detailed lamp shadows and water are evaluated in the player. Static
  indirect light does not rebake when a visitor moves a door.
- Smooth and worn profiles, joints and fractures are modeled. Smaller
  mineral features, tool marks and wet optical response are shader layers.
  Stable mip filtering and temporal reconstruction complement the geometry.
  In stills the lens uses up to 16 samples on Ultra. During motion the high
  tiers reconstruct history with depth rejection and local colour bounds;
  a portal's mask depth is not a motion vector for the world behind it.
- Economy, Balanced, High and Ultra have area ceilings of 768×493,
  1280×800, 1920×1200 and 4096×2304, respectively. The actual dimensions
  respect aspect ratio, pixel ratio and the current adaptive scale.
  Selecting Ultra does not turn a small window into a 4K canvas. Going
  down in quality or substantially shrinking the viewport releases the
  high-water auxiliary pool. When every frustum corner clears an opening,
  the occluded near-floor reflection can be skipped without starving the
  exit of its own reflected eye. Diagnostics estimate attachment storage,
  not total driver memory.
- **src/score.js** is the cue sheet. **src/audio.js** schedules ahead by
  160 ms and starts long elements at the right offset on a seek. Recorded
  material plays alongside synthesis. The short and long convolution
  responses last 1.87 and 5.73 s. The sound-path search uses up to three
  ordinary portal hops plus special same-room images and authored paths.
  This is spatial mixing and filtering, not full acoustic ray tracing.
  The dry music and music reflections have their own mute. The room tone
  overlaps takes, while a separate generative layer takes over on foot.
  There is no last-second restart of a ten-minute MP3.
