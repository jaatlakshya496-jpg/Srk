import { HaircutCategory, HaircutDesign, MaintenanceLevel } from '../types/studio';

interface RawHaircutSeed {
  name: string;
  category: HaircutCategory;
  description: string;
  hairType: string;
  maintenanceLevel: MaintenanceLevel;
  imageUrl?: string;
  featured?: boolean;
  silhouetteProfile: HaircutDesign['silhouetteProfile'];
}

export const STUDIO_MEDIA = {
  heroStudio: '/src/assets/images/hero_barber_studio_1796562590677.jpg',
  aboutTools: '/src/assets/images/about_craft_station_1796562591060.jpg',
  fadePortrait: '/src/assets/haircuts/haircut-02.jpg',
  pompadourPortrait: '/src/assets/haircuts/haircut-17.jpg',
  cropPortrait: '/src/assets/haircuts/haircut-25.jpg',
  beardFadePortrait: '/src/assets/haircuts/haircut-54.jpg',
};

const SEEDS: RawHaircutSeed[] = [
  // 01
  {
    name: 'Classic Cut',
    category: 'Classic Haircuts',
    description: 'Clean tapered sides with fuller textured crown volume shaped for effortless daily styling.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.28, topVolume: 0.62, lengthBack: 0.22, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 12 },
  },
  // 02
  {
    name: 'Low Fade',
    category: 'Fade Haircuts',
    description: 'Subtle taper starting just above the ear and neckline for a clean, versatile transition into fuller crown volume.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.25, topVolume: 0.62, lengthBack: 0.18, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 14 },
  },
  // 03
  {
    name: 'Mid Fade',
    category: 'Fade Haircuts',
    description: 'Balanced mid-temple gradient offering crisp contrast between tapered sides and structured top styling.',
    hairType: 'All Hair Types',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.5, topVolume: 0.65, lengthBack: 0.14, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 20 },
  },
  // 04
  {
    name: 'High Fade',
    category: 'Fade Haircuts',
    description: 'Sharp high-contrast fade rising near the parietal ridge to accentuate crown height and angular features.',
    hairType: 'Thick, Coarse, Wavy',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.78, topVolume: 0.7, lengthBack: 0.1, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 28 },
  },
  // 05
  {
    name: 'Skin Fade',
    category: 'Fade Haircuts',
    description: 'Zero-guard foil blend down to bare skin at the temples and nape for razor-sharp definition.',
    hairType: 'Straight, Wavy, Curly',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.68, topVolume: 0.58, lengthBack: 0.08, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 34 },
  },
  // 06
  {
    name: 'Burst Fade',
    category: 'Fade Haircuts',
    description: 'Semicircular radial fade fanning outward around the ear while keeping bold length through the crown and nape.',
    hairType: 'Thick, Textured, Curly',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.6, topVolume: 0.76, lengthBack: 0.35, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 52 },
  },
  // 07
  {
    name: 'Drop Fade',
    category: 'Fade Haircuts',
    description: 'Curved fade line that arcs smoothly behind the ear to follow the natural occipital contour of the head.',
    hairType: 'Wavy, Curly, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.55, topVolume: 0.72, lengthBack: 0.22, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 42 },
  },
  // 08
  {
    name: 'Taper Fade',
    category: 'Fade Haircuts',
    description: 'Refined graduation strictly around the sideburns and nape while preserving natural fullness along the sides.',
    hairType: 'Straight, Wavy, Medium',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.2, topVolume: 0.55, lengthBack: 0.24, partStyle: 'right', hasBeard: false, beardThickness: 0, accentAngle: 8 },
  },
  // 09
  {
    name: 'Temple Fade',
    category: 'Fade Haircuts',
    description: 'Targeted crisp fade at the temples and hairline corners paired with a clean shape-up.',
    hairType: 'Coarse, Curly, Straight',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.38, topVolume: 0.5, lengthBack: 0.2, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 15 },
  },
  // 10
  {
    name: 'French Crop',
    category: 'Modern Haircuts',
    description: 'Clean tapered sides paired with a blunt horizontal fringe and light scissor-textured crown.',
    hairType: 'Straight, Thick, Wavy',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.42, topVolume: 0.48, lengthBack: 0.14, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 22 },
  },
  // 11
  {
    name: 'Crew Cut',
    category: 'Classic Haircuts',
    description: 'Uniformly tapered sides flowing into a slightly longer front hairline that wears effortlessly neat all day.',
    hairType: 'Straight, Thick, Coarse',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.32, topVolume: 0.34, lengthBack: 0.12, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 18 },
  },
  // 12
  {
    name: 'Buzz Cut',
    category: 'Short Haircuts',
    description: 'Clean uniform clipper length with a crisp hairline edge-up for minimal upkeep and strong structure.',
    hairType: 'All Hair Types',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.5, topVolume: 0.16, lengthBack: 0.08, partStyle: 'buzz', hasBeard: false, beardThickness: 0, accentAngle: 8 },
  },
  // 13
  {
    name: 'Ivy League',
    category: 'Classic Haircuts',
    description: 'Collegiate short scissor cut with just enough front length to sweep casually to the side or brush forward.',
    hairType: 'Straight, Wavy',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.24, topVolume: 0.44, lengthBack: 0.16, partStyle: 'right', hasBeard: false, beardThickness: 0, accentAngle: 14 },
  },
  // 14
  {
    name: 'Side Part',
    category: 'Classic Haircuts',
    description: 'Timeless executive silhouette with a crisp comb line, scissor-tapered sides, and polished natural sheen.',
    hairType: 'Straight, Fine, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.18, topVolume: 0.55, lengthBack: 0.25, partStyle: 'left', hasBeard: false, beardThickness: 0, accentAngle: 10 },
  },
  // 15
  {
    name: 'Comb Over',
    category: 'Classic Haircuts',
    description: 'Soft natural parting with layered crown movement that frames the face cleanly without harsh lines.',
    hairType: 'Fine, Straight, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.26, topVolume: 0.58, lengthBack: 0.2, partStyle: 'left', hasBeard: false, beardThickness: 0, accentAngle: 16 },
  },
  // 16
  {
    name: 'Quiff',
    category: 'Modern Haircuts',
    description: 'Lifted, airy front texture balanced by faded sides for effortless volume without rigid shine.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.42, topVolume: 0.82, lengthBack: 0.18, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 28 },
  },
  // 17
  {
    name: 'Pompadour',
    category: 'Classic Haircuts',
    description: 'Sculpted upward front volume swept smoothly back into tapered sides for unmistakable presence.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'High',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.28, topVolume: 0.88, lengthBack: 0.22, partStyle: 'slick', hasBeard: false, beardThickness: 0, accentAngle: 30 },
  },
  // 18
  {
    name: 'Slick Back',
    category: 'Classic Haircuts',
    description: 'Medium-long top combed straight back from the forehead with clean, controlled sides.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.22, topVolume: 0.68, lengthBack: 0.32, partStyle: 'slick', hasBeard: false, beardThickness: 0, accentAngle: 35 },
  },
  // 19
  {
    name: 'Undercut',
    category: 'Modern Haircuts',
    description: 'Crisp unblended contrast between closely buzzed sides and full, versatile top length.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.72, topVolume: 0.76, lengthBack: 0.22, partStyle: 'slick', hasBeard: false, beardThickness: 0, accentAngle: 60 },
  },
  // 20
  {
    name: 'Hard Part',
    category: 'Classic Haircuts',
    description: 'Razor-defined side part carving bold separation between neatly combed crown hair and tapered temples.',
    hairType: 'Straight, Medium, Thick',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.36, topVolume: 0.56, lengthBack: 0.18, partStyle: 'left', hasBeard: false, beardThickness: 0, accentAngle: 18 },
  },
  // 21
  {
    name: 'Faux Hawk',
    category: 'Trending and Special Styles',
    description: 'Tapered sides channeling upward volume toward a defined central ridge without shaving bare.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.6, topVolume: 0.84, lengthBack: 0.22, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 42 },
  },
  // 22
  {
    name: 'Mohawk',
    category: 'Trending and Special Styles',
    description: 'Sharp skin-faded temples framing a bold central strip from forehead to nape.',
    hairType: 'Thick, Curly, Straight',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.78, topVolume: 0.88, lengthBack: 0.32, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 62 },
  },
  // 23
  {
    name: 'Spiky Hair',
    category: 'Modern Haircuts',
    description: 'Point-cut vertical crown texture paired with tapered sides for lightweight matte definition.',
    hairType: 'Straight, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.45, topVolume: 0.54, lengthBack: 0.14, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 35 },
  },
  // 24
  {
    name: 'Messy Hair',
    category: 'Modern Haircuts',
    description: 'Relaxed tousled layers falling forward with effortless texture and softly tapered edges.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.34, topVolume: 0.64, lengthBack: 0.24, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 38 },
  },
  // 25
  {
    name: 'Textured Crop',
    category: 'Modern Haircuts',
    description: 'Point-cut choppy crown layers paired with a clean temple taper and matte natural finish.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'Low',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.48, topVolume: 0.56, lengthBack: 0.16, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 32 },
  },
  // 26
  {
    name: 'Curly Hair',
    category: 'Medium and Long Hair',
    description: 'Layered shape tailored to preserve natural curl bounce while keeping temple bulk neat.',
    hairType: 'Curly, Coily, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.24, topVolume: 0.74, lengthBack: 0.34, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 26 },
  },
  // 27
  {
    name: 'Wavy Hair',
    category: 'Medium and Long Hair',
    description: 'Softly graduated scissor cut highlighting natural wave patterns without weighing down the crown.',
    hairType: 'Wavy, Medium, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.16, topVolume: 0.68, lengthBack: 0.4, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 22 },
  },
  // 28
  {
    name: 'Flow Hair',
    category: 'Medium and Long Hair',
    description: 'Relaxed medium-length swept-back cut designed to tuck smoothly behind the ears with natural movement.',
    hairType: 'Wavy, Straight',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.1, topVolume: 0.68, lengthBack: 0.64, partStyle: 'slick', hasBeard: false, beardThickness: 0, accentAngle: 32 },
  },
  // 29
  {
    name: 'Shag Cut',
    category: 'Medium and Long Hair',
    description: 'Razor-feathered layers throughout the top and perimeter for lived-in volume and soft motion.',
    hairType: 'Wavy, Thick, Medium',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.15, topVolume: 0.7, lengthBack: 0.58, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 44 },
  },
  // 30
  {
    name: 'Wolf Cut',
    category: 'Medium and Long Hair',
    description: 'Heavily layered shag-inspired crown cascading into wispy nape length with bold organic texture.',
    hairType: 'Wavy, Curly, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.12, topVolume: 0.78, lengthBack: 0.76, partStyle: 'center', hasBeard: false, beardThickness: 0, accentAngle: 56 },
  },
  // 31
  {
    name: 'Mullet',
    category: 'Trending and Special Styles',
    description: 'Classic short front and temples paired with bold, layered length flowing down the back.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.4, topVolume: 0.66, lengthBack: 0.7, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 46 },
  },
  // 32
  {
    name: 'Modern Mullet',
    category: 'Trending and Special Styles',
    description: 'Tapered temples meeting a textured top and structured back length for contemporary edge.',
    hairType: 'Wavy, Curly, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.45, topVolume: 0.72, lengthBack: 0.72, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 48 },
  },
  // 33
  {
    name: 'Taper Mullet',
    category: 'Trending and Special Styles',
    description: 'Refined ear-and-temple taper flowing seamlessly into textured nape layers with clean side definition.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.36, topVolume: 0.68, lengthBack: 0.62, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 44 },
  },
  // 34
  {
    name: 'Butterfly Cut',
    category: 'Medium and Long Hair',
    description: 'Airy face-framing wing layers sweeping back cleanly with balanced collar-length volume.',
    hairType: 'Straight, Wavy, Medium',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.08, topVolume: 0.66, lengthBack: 0.72, partStyle: 'center', hasBeard: false, beardThickness: 0, accentAngle: 28 },
  },
  // 35
  {
    name: 'Curtain Hair',
    category: 'Modern Haircuts',
    description: 'Center-parted medium layers framing the cheekbones with soft feathered ends and natural movement.',
    hairType: 'Straight, Wavy',
    maintenanceLevel: 'Medium',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.14, topVolume: 0.66, lengthBack: 0.44, partStyle: 'center', hasBeard: false, beardThickness: 0, accentAngle: 20 },
  },
  // 36
  {
    name: 'Middle Part',
    category: 'Modern Haircuts',
    description: 'Symmetrical center parting with sleek tapered sides and relaxed, face-framing front locks.',
    hairType: 'Straight, Wavy, Fine',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.12, topVolume: 0.62, lengthBack: 0.42, partStyle: 'center', hasBeard: false, beardThickness: 0, accentAngle: 18 },
  },
  // 37
  {
    name: 'Ruffle Hair',
    category: 'Modern Haircuts',
    description: 'Lightly tousled medium layers styled for effortless airy volume and soft movement.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.14, topVolume: 0.68, lengthBack: 0.52, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 30 },
  },
  // 38
  {
    name: 'Layered Cut',
    category: 'Medium and Long Hair',
    description: 'Balanced scissor-cut layers removing excess bulk while preserving natural drape and flow.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.08, topVolume: 0.62, lengthBack: 0.56, partStyle: 'right', hasBeard: false, beardThickness: 0, accentAngle: 20 },
  },
  // 39
  {
    name: 'Feather Cut',
    category: 'Medium and Long Hair',
    description: 'Texturized lightweight ends tapered with point cutting for smooth, soft facial framing.',
    hairType: 'Straight, Fine, Wavy',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.1, topVolume: 0.6, lengthBack: 0.48, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 24 },
  },
  // 40
  {
    name: 'Caesar Cut',
    category: 'Classic Haircuts',
    description: 'Short uniform top brushed forward into a sharp straight micro-fringe for structured symmetry.',
    hairType: 'Straight, Curly, Thick',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.36, topVolume: 0.32, lengthBack: 0.12, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 26 },
  },
  // 41
  {
    name: 'Fade + Design',
    category: 'Trending and Special Styles',
    description: 'Custom razor-etched geometric linework integrated cleanly into a mid or skin fade.',
    hairType: 'Thick, Coarse, Straight',
    maintenanceLevel: 'High',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.68, topVolume: 0.52, lengthBack: 0.1, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 64 },
  },
  // 42
  {
    name: 'Hair Tattoo',
    category: 'Trending and Special Styles',
    description: 'Precision blade artistry carved cleanly across a tight temple fade for standout detail.',
    hairType: 'Thick, Straight, Coarse',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.7, topVolume: 0.5, lengthBack: 0.1, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 60 },
  },
  // 43
  {
    name: 'Zig Zag Design',
    category: 'Trending and Special Styles',
    description: 'Sharp angular zig-zag razor etching paired with a clean low-to-mid temple fade.',
    hairType: 'Thick, Coarse, Straight',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.58, topVolume: 0.52, lengthBack: 0.12, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 54 },
  },
  // 44
  {
    name: 'Line Up',
    category: 'Short Haircuts',
    description: 'Crisp squared hairline edges and razor-defined temple corners with a clean taper finish.',
    hairType: 'Coarse, Straight, Curly',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.46, topVolume: 0.38, lengthBack: 0.1, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 16 },
  },
  // 45
  {
    name: 'Geometric Cut',
    category: 'Short Haircuts',
    description: 'Structured architectural angles along the temple and neckline paired with a dense cropped crown.',
    hairType: 'Straight, Thick, Coarse',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.52, topVolume: 0.42, lengthBack: 0.14, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 30 },
  },
  // 46
  {
    name: 'Angular Cut',
    category: 'Short Haircuts',
    description: 'Sharp diagonal sideburn and temple contours accenting a crisp, forward-styled crop.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.56, topVolume: 0.44, lengthBack: 0.14, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 36 },
  },
  // 47
  {
    name: 'V Cut',
    category: 'Short Haircuts',
    description: 'Tapered burst or drop fade converging into a razor-defined geometric V-point at the nape.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.54, topVolume: 0.64, lengthBack: 0.26, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 58 },
  },
  // 48
  {
    name: 'U Cut',
    category: 'Short Haircuts',
    description: 'Clean curved U-shaped nape outline blending smoothly into rounded back crown fullness.',
    hairType: 'Thick, Wavy, Straight',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.38, topVolume: 0.56, lengthBack: 0.24, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 28 },
  },
  // 49
  {
    name: 'Shape Up',
    category: 'Short Haircuts',
    description: 'Precision hairline and sideburn detailing tailored to sharpen facial symmetry with clean sides.',
    hairType: 'All Hair Types',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.48, topVolume: 0.36, lengthBack: 0.12, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 14 },
  },
  // 50
  {
    name: 'Temple Design',
    category: 'Trending and Special Styles',
    description: 'Minimal etched temple line accent carved into a crisp drop fade and textured top.',
    hairType: 'Thick, Straight, Curly',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.6, topVolume: 0.54, lengthBack: 0.16, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 50 },
  },
  // 51
  {
    name: 'Temple Fade Design',
    category: 'Trending and Special Styles',
    description: 'Layered geometric razor artwork tucked cleanly into a sharp temple blowout fade.',
    hairType: 'Thick, Straight, Wavy',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.52, topVolume: 0.58, lengthBack: 0.18, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 52 },
  },
  // 52
  {
    name: 'Side Sweep',
    category: 'Modern Haircuts',
    description: 'Full-bodied medium top swept effortlessly across to one side over neatly tapered temples.',
    hairType: 'Wavy, Thick, Straight',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.22, topVolume: 0.72, lengthBack: 0.34, partStyle: 'right', hasBeard: false, beardThickness: 0, accentAngle: 24 },
  },
  // 53
  {
    name: 'Top Knot',
    category: 'Beard and Hair Combinations',
    description: 'Undercut faded sides paired with a high gathered crown knot and sculpted facial contour.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.64, topVolume: 0.7, lengthBack: 0.2, partStyle: 'slick', hasBeard: true, beardThickness: 0.45, accentAngle: 34 },
  },
  // 54
  {
    name: 'Man Bun',
    category: 'Beard and Hair Combinations',
    description: 'Full-length hair tied neatly back into a classic low-to-mid bun balanced with a crisp boxed beard.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'Medium',
    featured: true,
    silhouetteProfile: { fadeHeight: 0.18, topVolume: 0.66, lengthBack: 0.48, partStyle: 'slick', hasBeard: true, beardThickness: 0.78, accentAngle: 28 },
  },
  // 55
  {
    name: 'Ponytail',
    category: 'Beard and Hair Combinations',
    description: 'Sleek pulled-back length anchored at the crown alongside a neatly tapered beard.',
    hairType: 'Straight, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.16, topVolume: 0.62, lengthBack: 0.74, partStyle: 'slick', hasBeard: true, beardThickness: 0.72, accentAngle: 30 },
  },
  // 56
  {
    name: 'Half Bun',
    category: 'Beard and Hair Combinations',
    description: 'Top section gathered into a relaxed knot while lower waves drape freely alongside facial hair.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.22, topVolume: 0.68, lengthBack: 0.42, partStyle: 'slick', hasBeard: true, beardThickness: 0.64, accentAngle: 36 },
  },
  // 57
  {
    name: 'Braided Hair',
    category: 'Beard and Hair Combinations',
    description: 'Precision woven crown braids paired with a crisp skin-tapered temple and clean beard line.',
    hairType: 'Coily, Curly, Thick',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.62, topVolume: 0.56, lengthBack: 0.5, partStyle: 'slick', hasBeard: true, beardThickness: 0.68, accentAngle: 44 },
  },
  // 58
  {
    name: 'Dreadlocks',
    category: 'Medium and Long Hair',
    description: 'Structured medium-length locs framed with clean temple edges and balanced volume.',
    hairType: 'Coily, Curly, Textured',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.34, topVolume: 0.72, lengthBack: 0.78, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 40 },
  },
  // 59
  {
    name: 'Cornrows',
    category: 'Beard and Hair Combinations',
    description: 'Tightly sculpted scalp braids meeting a razor-lined taper fade and sharp trimmed beard.',
    hairType: 'Coily, Curly, Thick',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.66, topVolume: 0.54, lengthBack: 0.56, partStyle: 'slick', hasBeard: true, beardThickness: 0.66, accentAngle: 48 },
  },
  // 60
  {
    name: 'Curly Fade',
    category: 'Fade Haircuts',
    description: 'Defined springy curls across the top contrasting against a seamless mid-to-high skin taper.',
    hairType: 'Curly, Coily, Wavy',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.64, topVolume: 0.74, lengthBack: 0.16, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 32 },
  },
  // 61
  {
    name: 'Skin Fade Design',
    category: 'Trending and Special Styles',
    description: 'Ultra-clean foil skin fade accented with sharp minimalist double-line temple etching.',
    hairType: 'Straight, Thick, Coarse',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.76, topVolume: 0.52, lengthBack: 0.1, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 58 },
  },
  // 62
  {
    name: 'Razor Cut',
    category: 'Short Haircuts',
    description: 'Feathered razor-crafted texture giving choppy lightweight separation around the forehead and sides.',
    hairType: 'Straight, Wavy, Fine',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.24, topVolume: 0.58, lengthBack: 0.26, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 22 },
  },
  // 63
  {
    name: 'Platinum Blonde',
    category: 'Trending and Special Styles',
    description: 'High-contrast platinum toned textured top anchored by dark, cleanly faded sides.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.58, topVolume: 0.62, lengthBack: 0.18, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 40 },
  },
  // 64
  {
    name: 'Colored Hair',
    category: 'Trending and Special Styles',
    description: 'Vibrant custom fashion-toned crown paired with crisp dark tapered temples for bold contrast.',
    hairType: 'Straight, Wavy, Thick',
    maintenanceLevel: 'High',
    silhouetteProfile: { fadeHeight: 0.6, topVolume: 0.64, lengthBack: 0.16, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 44 },
  },
  // 65
  {
    name: 'Spiky Fade',
    category: 'Fade Haircuts',
    description: 'Piecey textured crown forward spikes paired with a crisp mid fade and sharp temple edge.',
    hairType: 'Straight, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.56, topVolume: 0.58, lengthBack: 0.14, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 30 },
  },
  // 66
  {
    name: 'Long Layers',
    category: 'Medium and Long Hair',
    description: 'Tailored long graduation that keeps ends healthy and frames the jawline without heaviness.',
    hairType: 'Wavy, Straight, Thick',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.05, topVolume: 0.64, lengthBack: 0.86, partStyle: 'center', hasBeard: false, beardThickness: 0, accentAngle: 26 },
  },
  // 67
  {
    name: 'Slick Crop',
    category: 'Modern Haircuts',
    description: 'Smooth brushed-forward crop with a razor-straight fringe and clean mid skin fade.',
    hairType: 'Straight, Thick, Coarse',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.62, topVolume: 0.44, lengthBack: 0.12, partStyle: 'forward', hasBeard: false, beardThickness: 0, accentAngle: 20 },
  },
  // 68
  {
    name: 'Mini Afro',
    category: 'Short Haircuts',
    description: 'Rounded natural coiled crown balanced with clean temple tapering and crisp line-up edges.',
    hairType: 'Coily, Curly, Coarse',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.42, topVolume: 0.66, lengthBack: 0.18, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 16 },
  },
  // 69
  {
    name: 'Natural Curls',
    category: 'Medium and Long Hair',
    description: 'Softly tapered sides allowing natural medium curls to expand cleanly with balanced shape.',
    hairType: 'Curly, Wavy, Coily',
    maintenanceLevel: 'Low',
    silhouetteProfile: { fadeHeight: 0.24, topVolume: 0.72, lengthBack: 0.3, partStyle: 'textured', hasBeard: false, beardThickness: 0, accentAngle: 24 },
  },
  // 70
  {
    name: 'Business Cut',
    category: 'Classic Haircuts',
    description: 'Boardroom-ready side-swept cut with razor-clean sideburns and natural volume without stiff product.',
    hairType: 'Straight, Fine, Medium',
    maintenanceLevel: 'Medium',
    silhouetteProfile: { fadeHeight: 0.28, topVolume: 0.6, lengthBack: 0.18, partStyle: 'slick', hasBeard: false, beardThickness: 0, accentAngle: 12 },
  },
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const CANONICAL_70_HAIRCUTS: HaircutDesign[] = SEEDS.map((seed, index) => {
  const num = String(index + 1).padStart(2, '0');
  const resolvedImageUrl = seed.imageUrl ?? `/src/assets/haircuts/haircut-${num}.jpg`;
  return {
    id: slugify(seed.name),
    name: seed.name,
    category: seed.category,
    description: seed.description,
    hairType: seed.hairType,
    maintenanceLevel: seed.maintenanceLevel,
    imageUrl: resolvedImageUrl,
    imageIsPlaceholder: false,
    featured: Boolean(seed.featured),
    active: true,
    sortOrder: index + 1,
    silhouetteProfile: seed.silhouetteProfile,
  };
});

export const HAIRCUT_FILTER_GROUPS: { label: string; category: HaircutCategory | 'ALL' }[] = [
  { label: 'All Styles', category: 'ALL' },
  { label: 'Fade', category: 'Fade Haircuts' },
  { label: 'Classic', category: 'Classic Haircuts' },
  { label: 'Modern', category: 'Modern Haircuts' },
  { label: 'Short', category: 'Short Haircuts' },
  { label: 'Medium and Long', category: 'Medium and Long Hair' },
  { label: 'Trending', category: 'Trending and Special Styles' },
  { label: 'Beard Combinations', category: 'Beard and Hair Combinations' },
];
