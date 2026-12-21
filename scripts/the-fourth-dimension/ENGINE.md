# Inside the building
**Construction notes · contains the ending.** Start with the film instead if you have not seen it.

The original film uses seven three-dimensional coordinate systems.
Its doorways preserve the metre. The experiments below add two rooms and two scale-changing maps. Each has its own objects, clipping planes,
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

### A lost graphics context is not a pause command

When WebGL is interrupted, the transport keeps its current mode. The
simulation stops, the audio context suspends, and the player releases
its view targets, including both water reflections. When the browser
restores WebGL, it rebuilds shadows and room probes, then anchors the
transport to the saved time. Only a visible tab can resume. A paused
shot stays paused and a drop in progress retains its original state.
This depends on the browser granting a replacement context.

## The Wet Trail and the building in motion · 3.0

**One marked body.** In `course.js`, distance zero is the existing
court-to-balcony threshold. The brass fork sets the sphere down at
−2.207 m. Nine 330 mm goings, each rising 135 mm, flank a narrow sloping
race. Two quarter turns of radius 2.48 m surround a 2.135 m vertical run.
Position, local vertical, contact tangent and tread height are functions of
this one developed distance. The visitor can use the steps or walk them in
reverse. The ball rolls in the race rather than bumping up the risers.

`trail.js` temporarily takes over integration of the usual experiment
body. A constrained drive and rolling resistance advance it. Its swept
contact crosses the same paired door as the walker, at a different instant.
Near the threshold, two clipped draws of the same state show the wet brass
and its beads. The last lip releases position, velocity and spin to the
ordinary airborne solver. Retrieve lifts that body again. Reset creates a
new experiment. This is a designed gravitational track, not a claim that
a passive ball can gain height in a Euclidean room.

The following camera has its own progress on the strip. Moving or looking
takes control. Gentle motion uses a fixed loggia across the court. Switching
to that view does not move the ball. VII is an optional experiment, not an
insert in the eight-act score or a video file.

**Surface memory.** A world-space strip receives a decreasing dose at the
contact. Degenerate triangles interrupt the strip at the identification;
nothing draws a long diagonal across the hall. Independent impressions
carry orientation, birth time, porosity, a pressure field and lifetime.
The heel, waist and toes release water differently. The wet specular lobe
fades before the darker, wicked stain. Course prints die with their stair.
A falling tide retains a high-water mark. The basin sums displacement and
slope from the original radial packets, axial wall images and weaker corner
images. It is a bounded wave model rather than a fluid dynamics solver.

**Stone and daylight.** The chipped lip is cut from several mineral
strata with distinct fracture outlines and crystal facets (`lapidary.js`).
The shader adds depth-dependent veining, backlit calcite, directional
turning marks and protected oxide. In `daylight.js` a shared cloud field
drives the vault and sunlight. Its longitude repeats once per film loop.
A light in the nave is mapped back through the cabinet and restricted by
the aperture and current hinge opening. Direct spill and indirect bounce
are local approximations; the static irradiance field is not rebaked.
Dust is drawn in the lit air, not as a full-screen overlay. A GPU luminance
meter integrates 48 points into alternating one-pixel targets. It adapts
during travel and starts afresh on a deliberate jump.

**Reflections.** `silver.js` reflects the actual eye separately in the
water plane, the polished pavement and, when present, the inverted pool.
Each view gets destination clipping and a bounded view through openings.
The receiver bounds crop the off-axis projection on a 16-texel grid. The
wave offset remains in full-eye coordinates. Guard the whole mip footprint
at each active edge, not just its centre: the rest of that render target
may still contain an earlier view. High and Ultra separate the court floor
from the basin; smaller tiers share a pass. A local, box-corrected cubemap
(`speculum.js`) follows the ball, cabinet, crystal or glass. It looks
through a real portal, hides its owner when necessary and updates one face
at a time. Rough or distant surfaces can fall back to room probes. Curved
reflections can lag motion and are not an offline path trace.

**Mass and echoes.** `inertia.js` integrates limited drive torque, stopping
distance and damped spring response with small substeps. Hinges flex under
load. The screw resists engagement, the winch takes up slack on reversal,
and the library leaves flex around a real opening in `paper.js`. Moving
air from the turn excites the corners without displacing the doorway.

`acoustics.js` reuses the carved triangles and their coarse and fine bounds.
It follows room transforms, water and active section planes, and admits
a far return through an open threshold. Reflection paths are tested at
the hit, filtered by material and wetness, spaced using 343.42 m/s and
panned by arrival direction. Up to three distinct early returns supplement
the direct voice and the longer convolution tails. This is sparse geometric
acoustics; it does not solve every frequency in the building.

## The original six discoveries

The film still takes exactly ten minutes. The new spaces are experiments,
not a ninth act. **J** pauses at the current instant. Select a viewpoint
or dismiss the index to continue. A visitor can also walk up to the three
working plinths in C without opening the index. Mouse, touch and keyboard
go through the same mechanisms.

- **A sliver of C.** `inclusion.js` and `geode.js`. Two matching cuts of
  the same fracture rotate away in XW. Lower the lens to 1× and raise it
  again to see the branching seam, calcite bands and hollow between them.
  Inside is a view of C from a virtual receiving plane at 6.18 m, with
  62 world units per specimen unit. The plate is a lens, not a walkable
  door. Tap a point or release a ball from the centre. One rigid body
  starts at 1:62 scale. Crossing the cut transforms its position, velocity
  and orientation. Clipped parts at the two ends are views of the one
  body. On contact it drives the full-size water clock, with a binaural
  splash at the actual hit, not a speaker in the rock.
- **E · the lantern hall.** `slices.js`, `annex.js`. A stationary nave
  surrounds a sequence of cells occupying intervals of unit width along
  W. The dial moves an oblique section `w = h + 0.0448 x`. A cell j
  survives where `j − ½ ≤ w < j + ½`. At h = 1.50 there is a genuine
  join in the middle of the floor: the thread-cutting shop lies to the
  left and the library to the right. At 2.50, try the book and the organ.
  The sun depth pass and contacts use the same intervals. An incomplete
  doorway can show a view before it admits a walker. Nothing switches
  the population of the whole room at the halfway point.
- **The second surface.** `tide.js`. Wind the actual drum of the court
  winch. The lower surface rises by 646 mm; the upper water descends from
  the vault. Reflections have distinct eye planes. Opposite signs of the
  same wave field drive the surfaces. A strike has one location on the
  shared pool map and two sound positions. A water-height walking plane
  makes the gap traversable. This is a displaced surface model, not a
  volumetric fluid solver.
- **One screw.** `lathe.js` uses one indexed helical surface, not a swap
  between models. The restriction of an XW half-turn to w = 0 sends
  `(x,y,z)` to `(−x,y,z)`. The 4D rotation is proper; the endpoint's
  3D restriction reverses orientation. At exactly 90° the restriction
  loses rank and the zero-width drawing is omitted. Try both sectioned
  sockets: the sampled crests bear on the wrong thread. A successful
  engagement runs five leads at 166 mm per revolution. The gauge samples
  both flanks, rejects an oblique axis and uses 9 mm design clearance.
  It is a geometric registration test, not a finite-element simulation.
- **The room in a book.** `bindery.js` and `exlibris.js`. The shelves hold
  7,140 selectable bindings. The selected instance leaves a gap. Its dye
  and tooling follow the volume; compare the number in the miniature and
  its larger copy. The small door and the giant page are two ends of one
  positive-scale identification of E. A closed book is not passable; an
  open volume is already live. Enlarge it to walk through. The walkable
  ratio is 3:1, with the reciprocal transformation on return. It is the
  same room each time, not thousands of cloned scenes. Visible recursion
  is bounded even when the visitor goes through repeatedly.
- **G · the court of four waters.** `harmonics.js`, `prism.js` and
  `orchard.js`. The mallets play the score's D–A–E–B motif on seven glasses.
  Each right pitch moves one architectural rank in XW. The chord works
  in any order; a wrong note resets the incomplete chord. Each leaf
  turns edge-on and the opening becomes passable when all four align.
  Listen demonstrates the notes without solving it. In the front view,
  Balanced and higher copy the opaque background behind the vibrating
  bowls for refraction. Off-screen and lower-budget views use the room
  probe. This is screen-space transmission, not a ray tracer.

`curator.js` connects those mechanisms to `walk.js` and the score.
A chosen bookmark is an explicit change of viewpoint. From a bookmark
**V** returns directly to the original film frame. An unassisted visitor
starting in the film can instead unwind a recorded path, including the
changing state of the instruments. Walk buttons steer the same collision
controller as the keys. Moving the controls interrupts them. The model
is not a pathfinder for arbitrary obstructions: step clear of furniture
or a doorway before turning a dial or closing a book.

The original seven film rooms still load on their original schedule.
New geometry is constructed on demand. Opening the index schedules one
chamber at a time and starts shader compilation without rendering an
invisible level. The standalone file embeds the original 21 media files;
no extra sample downloads, subscriptions or online services are needed.
