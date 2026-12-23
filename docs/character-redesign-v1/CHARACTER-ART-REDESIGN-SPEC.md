# MMU-V1-CHARACTER-ART-REDESIGN-01
## Character Art Redesign, Animation Architecture & Technical Feasibility Specification

- **Project:** My Magical Unicorn: Rainbow Valley
- **Phase:** Art-Direction & Technical Feasibility (Pre-Production Prototype — No Production Scene Changes)
- **Baseline Commit:** `f13830c573a280873674c399ad9dceaa4030c342` (`feat/final-game-release`)
- **Isolated Worktree Branch:** `art/character-redesign-v1`
- **Status:** Awaiting Product Owner Visual Approval

---

## 1. Executive Summary & Problem Diagnosis

The current production environments (`home-key-visual.jpg`, `spa-grotto.jpg`, `cozy-stable.jpg`, `rainbow-valley-hub.jpg`, `rainbow-castle.jpg`, `aalsmeer-village.jpg`) establish a cohesive, warm golden-hour children's storybook aesthetic. By contrast, the runtime characters rendered by `src/assets/unicorns/animalLayerFactory.ts` and assembled by `src/game/entities/AnimalRig.ts` are drawn procedurally via Canvas2D Bezier paths, flat linear/radial gradients, and uniform `SOFT_INK` vector strokes on a single hardcoded quadruped horse rig.

### Root-Cause Audit of Current Anatomical & Visual Defects

| Character (Species) | Observed Defect | Exact Code Root Cause |
| :--- | :--- | :--- |
| **Mochi** (Panda) | Detached floating ears | `AnimalRig.ts` hardcodes `earBackImg` at `(34, -82)` and `earFrontImg` at `(-16, -76)` with origin `(0.45/0.55, 0.88)` for tall unicorn ears on a `64×102` canvas. `drawEar()` draws Mochi's round ear as `arc(30, 38, 22)`, leaving ~42px of empty transparent space below the circle so both ears hover in mid-air. |
| **Ember** (Baby Dragon) | Floating horns, floating ear fin, pinched tail | `hornImg` is hardcoded at `(34, -108)` (`rotation: 0.32`, origin `0.5, 0.92`) for a unicorn horn reaching `y=98`; dragon mini-horns stop at `y=90` and sit misaligned. Ear fins inherit the same `64×102` unicorn ear offset. `drawTail()` pinches the two Bezier curves near `(52, 92) → (54, 72)`. |
| **Clover** (Bunny) | Pony-like silhouette, wireframe cotton tail | Forced onto the horizontal horse torso and 4-pillar `drawLegSet()` layout (`x=34, 150` / `56, 170`). In `drawTail()`, three `ctx.arc(...)` calls share a single `beginPath()` without `moveTo()` between them, so `ctx.stroke()` draws straight chord lines directly across the cotton puff. |
| **Barnaby** (Baby Dinosaur) | Geometric quadruped body, cylindrical legs, incorrect dorsal plate placement | Forced onto the horizontal quadruped rig with 4 vertical tube legs (`drawLegSet`), contradicting the bipedal baby dinosaur established in `home-key-visual.jpg` and `portrait-barnaby.jpg`. Dorsal plates are split into 3 floating circles in `drawBackMane()` and 3 circles in `drawTail()`, leaving the head crown and upper back bare. |
| **Luna** (Unicorn) | Plastic-looking mane, tubular legs, geometric body | `drawLegSet()` draws straight vertical tubes (`moveTo(2,0) → lineTo(legW,0)`) with flat side gradients; `drawFrontMane()` and `drawTail()` use hard vector ribbon curves with harsh white specular strokes. |
| **All Species** | Misaligned hitboxes, mud/foam overlays, leaves, and treat mouth targets | `AnimalRig.BODY_REGIONS` is a single `static readonly` unicorn-only ellipse array; `isNoseHit()` hardcodes `(114, -72)`, `isBellyHit()` hardcodes `(24, 38)`, and `SpaScene.ts` hardcodes leaf offsets and treat mouth target `(+86, -44)`. |

---

## 2. Visual Prototypes (First Deliverable)

All full-size prototype visuals are stored in `docs/character-redesign-v1/prototypes/`:

1. **Luna — Unicorn**
   - Character Sheet (Standing Idle, Happy Expression, Eyes Closed, Walking/Bouncing): [`01-luna-unicorn-sheet.jpg`](./prototypes/01-luna-unicorn-sheet.jpg)
   - In-Environment Integration (Spa Grotto): [`04-luna-in-spa-grotto.jpg`](./prototypes/04-luna-in-spa-grotto.jpg)
   - Animation-Ready Sprite-Layer Breakdown (Quadruped Archetype): [`07-luna-sprite-layer-breakdown.jpg`](./prototypes/07-luna-sprite-layer-breakdown.jpg)
2. **Barnaby — Baby Dinosaur**
   - Character Sheet (Standing Idle, Happy Expression, Eyes Closed, Walking/Bouncing): [`02-barnaby-dino-sheet.jpg`](./prototypes/02-barnaby-dino-sheet.jpg)
   - In-Environment Integration (Rainbow Valley Hub): [`05-barnaby-in-rainbow-valley.jpg`](./prototypes/05-barnaby-in-rainbow-valley.jpg)
   - Animation-Ready Sprite-Layer Breakdown (Bipedal Archetype): [`08-barnaby-sprite-layer-breakdown.jpg`](./prototypes/08-barnaby-sprite-layer-breakdown.jpg)
3. **Mochi — Baby Panda**
   - Character Sheet (Standing Idle, Happy Expression, Eyes Closed, Walking/Bouncing): [`03-mochi-panda-sheet.jpg`](./prototypes/03-mochi-panda-sheet.jpg)
   - In-Environment Integration (Cozy Stable): [`06-mochi-in-cozy-stable.jpg`](./prototypes/06-mochi-in-cozy-stable.jpg)

---

## 3. Art-Direction Specification

### 3.1 Benchmark & Visual Pillars
The Home Screen Key Visual (`public/assets/ui/home-key-visual.jpg`) and painted backdrops (`spa-grotto.jpg`, `cozy-stable.jpg`, `rainbow-valley-hub.jpg`) define the canonical look:

- **Medium & Brushwork:** Soft digital gouache / watercolor storybook illustration with visible velvety fur or gentle matte scale grain.
- **Linework:** Zero hard black vector outlines. Forms are defined by soft warm-colored contour shading (warm taupe, dusty mauve, muted olive, or deep plum-charcoal at 45–65% opacity) that blends organically into ambient occlusion.
- **Lighting Model:**
  - **Key Light:** Warm golden-hour sunlight from upper-left/upper-right (`#FFF4D2` soft rim bounce along the crown, shoulders, back, and tail crest).
  - **Ambient Shadows:** Cool pastel/lavender-taupe or warm moss bounce shadows—never muddy gray or pure black.
  - **Grounding:** Soft multi-layered ambient contact shadow under hooves/paws/feet so characters sit naturally on wooden decks, grass, and straw rugs.
- **Eyes & Expressions:** Large, glossy, jewel-toned eyes with a bright primary catchlight (upper-left), subtle secondary rim bounce (lower-right), soft curved upper lashes, and warm rosy cheek blush. Closed-eye states (`blinking`, `enjoying`, `giggling`, `sleepy`) use gentle curved lash arcs that read clearly at mobile/tablet scale.
- **Proportions & Anatomy:** Appealing toddler/storybook head-to-body ratio (~1 : 1.35 to 1 : 1.6 depending on species), rounded organic silhouettes, natural shoulder/hip musculature transitions, and zero detached or floating anatomy.

### 3.2 Species-by-Species Silhouette & Anatomy Rules

| Species | Characters | Posture & Archetype | Silhouette & Anatomical Rules |
| :--- | :--- | :--- | :--- |
| **Unicorn** | Luna, Rosie, Starlight, Sunny, Rainbow | `quadruped-equine` (4-legged miniature foal) | Graceful arched neck, rounded barrel chest, tapered legs with fluffy fetlocks and matte lavender/pastel hooves (no cylindrical tubes). Silky multi-lock wavy mane and tail with painterly strand flow. Spiral golden horn rooted firmly into the forehead tuft. |
| **Baby Dinosaur** | Barnaby | `bipedal-toddler` (upright bipedal) | Chubby pear-shaped bipedal stance matching `home-key-visual.jpg` & `portrait-barnaby.jpg`. Soft sage-green speckled skin, ribbed butter-cream belly, continuous rounded terracotta dorsal plates anchored seamlessly from head crown → neck → upper back → tapered tail. Short stubby arms and thick hind legs with 3 rounded cream claws. |
| **Panda** | Mochi | `bipedal-toddler` (upright roly-poly toddler) | Compact round plush body, warm cream-white torso/face with soft deep plum-charcoal (`#3A3346`, never flat `#000`) shoulder saddle, limbs, eye patches, and tail. Round plush ears rooted deeply into the head fur silhouette with overlapping fur tufts—never detached. |
| **Baby Dragon** | Ember | `winged-dragon` (plump upright/semi-upright) | Rounded cozy body with ribbed pastel belly, expressive scalloped dual wings anchored to upper back pivots, small curved horns rooted cleanly into brow ridges, integrated ear fins, and a smooth tapering organic tail with a soft heart/spade fin (no pinch). |
| **Bunny** | Clover | `compact-hopper` (compact seated/crouched quadruped) | Compact rounded bunny body, long expressive ears with inner-ear blush rooted at the crown, short tucked front paws, powerful rounded hind haunches/feet, and a genuinely fluffy painterly cotton tail (zero wireframe strokes). |
| **Magical Kitten** | Pip | `quadruped-feline` (sleek small quadruped) | Recognizable feline proportions with agile paws, soft tabby fur texture, delicate whiskers, small forehead star charm rooted in fur, and an expressive upright S-curved tail. |

---

## 4. Proposed Animation Architecture

### 4.1 Why One Universal Rig Fails
The current `AnimalRig.ts` uses one fixed transform tree (`headPivot` at `(64, -56)`, horizontal `bodyImg`, paired vertical `backLegsImg` / `frontLegsImg`, fixed unicorn `earBackImg` / `earFrontImg` / `hornImg`). Forcing bipedal dinosaurs, compact bunnies, and round-eared pandas into equine joint offsets guarantees floating ears, stretched silhouettes, and unnatural walk cycles.

### 4.2 Data-Driven Multi-Archetype Rig (`SpeciesRigConfig`)
We recommend a **modular layered-sprite pipeline** powered by **4 species rig archetypes** sharing a single Phaser `AnimalRig` runtime container and public API:

```text
AnimalRig (Phaser.GameObjects.Container)
├── groundShadow (species-sized soft radial shadow)
└── characterRoot (squash/stretch, bounceY, wiggleX)
    ├── tailPivot (species anchor + rotation)
    ├── wingBackPivot (winged-dragon only)
    ├── farLimbsGroup (far hind/fore leg or far arm/leg with independent pivots)
    ├── torsoGroup (breathing scaleX/Y, body sprite + belly + neckAccessorySocket)
    │   └── wingFrontPivot (winged-dragon only, optional)
    ├── nearLimbsGroup (near hind/fore leg or near arm/leg with independent pivots)
    └── headPivot (species neck/head anchor + nod/tilt)
        ├── backManeOrPlates (unicorn back mane / dino neck plates)
        ├── earBackPivot (species ear anchor, hidden for dino)
        ├── headBase (blank painterly head without eyes/mouth)
        ├── expressionOverlay (swappable eyes + mouth sprite for all 9 expressions)
        ├── earFrontPivot (species ear anchor, hidden for dino)
        ├── hornOrCrest (anchored to species forehead socket + hornDecorationSocket)
        ├── frontManeOrTuft (unicorn bangs / bunny & kitten forehead tuft)
        └── hairAccessorySocket (species crown/ear anchor)
```

#### Rig Archetype Matrix
1. **`quadruped-equine` (Unicorn):** 4-leg stride phase (diagonal pairs), flowing secondary lag on `backMane`, `frontMane`, and `tailPivot`, gentle head bob, subtle ear twitches.
2. **`bipedal-toddler` (Baby Dinosaur, Panda):** Upright pelvis root, alternating hind-foot stomp/waddle + playful arm wave on happy bounce/giggle, counterweight tail wag (Barnaby) or tiny tail wiggle (Mochi), heavier squash-and-stretch on landing.
3. **`winged-dragon` (Baby Dragon):** Bipedal-leaning cozy torso + dual back/front wing flap oscillators (`wingRotRad`), playful hop, smooth S-curve tail sway.
4. **`compact-hopper` / `quadruped-feline` (Bunny, Kitten):**
   - Bunny: Hinged hind haunches for springy vertical hops, expressive floppy long-ear secondary follow-through (delayed phase behind `bounceY`).
   - Kitten: Soft feline step, proud upright tail sway, agile ear swivel.

### 4.3 Animator Evolution (`unicornAnimator.ts`)
`UnicornAnimator` already outputs clean, normalized animation channels (`breathY`, `breathScaleX/Y`, `headTiltRad`, `headNodY`, `earFrontRotRad`, `earBackRotRad`, `tailRotRad`, `maneRotRad`, `wingRotRad`, `frontLegY`, `backLegY`, `wiggleX`, `bounceY`, `bounceScaleX/Y`, `activeExpression`).
- Extend `UnicornAnimationState` with optional bipedal/limb rotation channels (`nearArmRotRad`, `farArmRotRad`, `nearLegRotRad`, `farLegRotRad`, `earLagRad`) driven by a lightweight `MotionProfile` per archetype (`equine`, `bipedal`, `hopper`, `feline`, `dragon`).
- Keep `UnicornAnimator` class name and all trigger methods (`triggerHappyBounce`, `triggerSurprised`, `triggerTickleWiggle`, `triggerColdShiver`, `triggerNoseBoop`, `triggerSneeze`) 100% intact.

---

## 5. Sprite-Layer Breakdown & Asset Pipeline Specification

### 5.1 Master Asset Standards
- **Authoring Resolution:** 2× HiDPI master (`1024 × 1024` logical character canvas, rendered at `0.5` base scale in Phaser for crisp Retina/tablet rendering).
- **Runtime Format:** Packed Phaser Texture Atlases (`WebP` with `PNG` fallback, or compressed `PNG-8/RGBA` atlases via TexturePacker/FreeTexPacker) — 1 atlas per species (`atlas-unicorn.webp`, `atlas-dino.webp`, `atlas-panda.webp`, etc.) + 1 shared `atlas-accessories.webp`.
- **Joint Overlap Rule:** Every rotating limb, ear, head, and tail sprite MUST include a painted **rounded overlap cap** extending `16–24px` past its pivot center so extreme squash/stretch, tickle wiggles, or bouncing never expose transparent gaps or hard seams.

### 5.2 Standard Layer Stack (Back-to-Front Z-Order)

| Z | Layer ID | Pivot Origin | Customization / Tint Behavior |
| :-: | :--- | :--- | :--- |
| 0 | `groundShadow` | `(0.5, 0.5)` | Soft warm-plum/taupe radial shadow; scales inversely with `bounceY`. |
| 1 | `tail` | Species tail root | Swappable by `tailStyle` (unicorn) + tintable/recolored by `tailPrimary`/`tailSecondary`. |
| 2 | `wingBack` | Upper-back shoulder | Dragon only; tinted by `manePrimary`/`maneSecondary`. |
| 3 | `farLimbs` | Hip / shoulder caps | Pre-shaded 10–15% darker for atmospheric depth; tinted by coat/limb palette. |
| 4 | `torso` | Pelvis / chest center | Neutral painterly coat base + optional non-tinted belly/detail overlay (e.g., dino cream belly & spots, panda saddle). |
| 5 | `neckAccessory` | Species neck socket | Shared painted accessory PNGs (`daisy-garland`, `moon-locket`, `rainbow-ribbon`). |
| 6 | `nearLimbs` | Hip / shoulder caps | Foreground limb set with rounded overlap caps. |
| 7 | `backMane` | Back-of-neck pivot | Unicorn back mane (`hairstyle` variants) or dino neck dorsal plates. |
| 8 | `earBack` | Ear base root | Positioned strictly inside head silhouette; hidden for dinosaur. |
| 9 | `headBase` | Neck-head junction | Blank sculpted painterly head (no eyes/mouth) + subtle muzzle & cheek blush. |
| 10 | `expressionOverlay` | Aligned to `headBase` | Swappable transparent face sprite for all 9 `UnicornExpression` states (`happy`, `blinking`, `delighted`, `surprised`, `enjoying`, `sleepy`, `giggling`, `silly`, `shivering`). Iris sub-layer or masked tint supports `eyeColor`. |
| 11 | `earFront` | Ear base root | Foreground ear with inner blush; independent twitch rotation. |
| 12 | `horn` | Forehead socket | Unicorn spiral horn, dragon dual horns, kitten forehead star; tintable by `hornColor`. |
| 13 | `hornDecoration` | Horn mid-socket | `star-ring`, `golden-swirl`, `crystal-sparkle`. |
| 14 | `frontMane` | Forehead crown | Unicorn bangs (`flowing`, `royal-curls`, `starlight-fringe`, `braided-crown`, `twinkle-waves`) or soft fur tuft. |
| 15 | `hairAccessory` | Crown socket | `flower-crown`, `butterfly-bow`, `star-clip`, `pearl-ribbon`. |

### 5.3 Preserving Painterly Quality Under Salon Recoloring
A naive Phaser `setTint(hex)` multiplies the entire sprite uniformly, which flattens warm highlights and turns white fur muddy when tinted dark. To preserve storybook brushwork while keeping every Salon color swatch functional:
- **Recommended Strategy (Dual-Layer / Pre-Composited Canvas Cache):**
  1. Author each customizable region (Coat, Mane/Tail, Iris, Horn) as a **high-value warm-neutral painterly luminance plate** (base shading + fur/brush texture) paired with a **non-tinted warm specular/blush/detail overlay** (hooves, claws, belly ribs, rosy cheeks, rim highlights).
  2. When `setAnimal(species, appearance)` is called (only on scene load or Salon swatch tap—never per frame), composite the tinted base + detail overlay once into a cached Phaser CanvasTexture (reusing the exact `buildAnimalTextureSet` caching pattern already in `animalLayerFactory.ts`!).
  3. Because compositing runs only when appearance changes, runtime frame rendering stays a zero-overhead WebGL/Canvas sprite draw at 60 FPS, AND works identically in both Phaser WebGL and Canvas renderers.

---

## 6. Integration Feasibility Assessment

| Existing Game System | Files Audited | Compatibility Impact | Proposed Integration Strategy |
| :--- | :--- | :--- | :--- |
| **Washing & Brushing** | `SpaScene.ts`, `spaState.ts` | **High compatibility (Low risk)** | All 6 `BodyRegion` keys (`head`, `neck`, `body`, `legs`, `mane`, `tail`) and `applySpaToolToRegion()` logic remain completely unchanged. For non-maned species (Barnaby, Mochi), the `mane` region maps cleanly to the crown/dorsal-plate/head-tuft area so brushing tasks remain intuitive and achievable. |
| **Dirt Masks, Foam & Wetness** | `SpaScene.ts`, `BootScene.ts` | **Medium improvement needed** | Currently `SpaScene` places `fx-mud`, `fx-foam`, and `fx-droplet` at `animal.getRegionWorldCenter(region)`. Moving `BODY_REGIONS` to per-species `SpeciesRigConfig` immediately fixes alignment for bipedal/compact animals. Optionally, upgrading `fx-mud` and `fx-foam` to softer painterly sprites (and clipping them to the character's bounding silhouette) will make them match the new art without changing `spaState.ts`. |
| **Hit Detection & Playful Interactions** | `AnimalRig.ts`, `SpaScene.ts` | **High compatibility (Low risk)** | Keep `hitTestBodyRegion()`, `getRegionWorldCenter()`, `isNoseHit()`, and `isBellyHit()` signatures identical. Internally resolve against `this.rigConfig.bodyRegions`, `this.rigConfig.noseHit`, and `this.rigConfig.bellyHit`. Expose `getMouthWorldPos()` and `getLeafWorldAnchors()` on `AnimalRig` so `SpaScene` no longer hardcodes unicorn offsets `(+86, -44)` for treats or leaves. |
| **Animations & Scene Lifecycle** | `AnimalRig.ts`, `unicornAnimator.ts`, `TitleScene.ts`, `ValleyHubScene.ts`, `SalonScene.ts`, `DestinationStageScene.ts` | **Drop-in compatible** | All 5 gameplay scenes interact with `AnimalRig` strictly through its constructor, `setAnimal()`, `setExpression()`, `play*Reaction()`, `updateAnimation(delta)`, and `petted`/`nose-booped` events. Zero scene rewrites required. |
| **Customization (Salon)** | `SalonOverlay.tsx`, `animals.ts` | **100% preserved** | All 8 Coat swatches, 7 Mane/Tail swatches, 6 Eye swatches, 5 Horn swatches, 5 Hairstyles, 4 Tail styles, and 10 Dress-Up accessories map directly to the modular sprite-layer tint + swap pipeline. |
| **Save Data (`SaveDataV3`)** | `saveStore.ts`, `types.ts`, `saveStore.test.ts` | **Zero migration needed** | `SaveDataV3` stores `selectedAnimalId`, `unlockedAnimals`, `animalNames`, and `customizations: Record<AnimalId, AnimalAppearance>`. No schema version bump or data migration is required; existing Sarah/Kate/Liz saves load directly into the redesigned artwork. |

---

## 7. Risks, Dependencies & Mitigations

| Risk / Dependency | Severity | Mitigation |
| :--- | :---: | :--- |
| **Recoloring painterly sprites can dull highlights or shift hue unevenly** | High | Split each tintable part into a luminance base + un-tinted warm highlight/blush/detail pass, composited once on `setAnimal()`. Validate all 8 coat × 7 mane swatches visually in Salon. |
| **Asset volume & PWA cache budget (`public/sw.js`)** | Medium | 6 species × ~15–20 layers + 9 expressions each could bloat bundle size if saved as raw PNGs. Pack into per-species WebP texture atlases (~250–400 KB/species, ~2–2.5 MB total), lazy-load non-active species atlases, and update `public/sw.js` precache manifest. |
| **Unicorn hairstyle/tail-style art multiplication (5 hairstyles × 4 tail styles)** | Medium | Author the 5 hairstyles and 4 tail styles exclusively for the `quadruped-equine` atlas (shared across Luna, Rosie, Starlight, Sunny, Rainbow), while other species use species-appropriate crown tufts/tails—matching current game behavior. |
| **Joint seam exposure during extreme squash/stretch or tickle wiggles** | Medium | Enforce the 16–24px rounded overlap-cap rule on all limbs/ears/tails and clamp `UnicornAnimator` rotation amplitudes per `MotionProfile`. |
| **Existing Vitest unit tests (`unicornAndSpa.test.ts`, `pwaAssets.test.ts`)** | Low | Keep `AnimalRig.BODY_REGIONS` static export as default fallback and register any new static atlas paths cleanly so all existing tests stay green. |
| **Product Owner visual sign-off dependency** | Gate | Full production art creation for all 6 species (remaining: Ember, Clover, Pip + unicorn variants + 9 expressions/species) is gated on PO approval of the Luna, Barnaby, and Mochi prototypes. |

---

## 8. Recommended Next Steps (Post-Approval)

1. **PO Visual Review:** Review the 3 character sheets, 3 in-environment composites, and 2 sprite-layer breakdown blueprints in `docs/character-redesign-v1/prototypes/`.
2. **Phase 2 — Pilot Implementation (Luna + Barnaby + Mochi):** Implement `SpeciesRigConfig` + layered-sprite atlas loader behind a feature flag, verify 60 FPS performance, Salon recoloring, and Spa hit/dirt alignment.
3. **Phase 3 — Remaining Species Art:** Produce matching character sheets and layered atlases for **Ember (Baby Dragon)**, **Clover (Bunny)**, and **Pip (Kitten)**, plus all 9 expression overlays and painted accessory PNGs.
4. **Phase 4 — Production Cutover & Visual QA:** Enable across all scenes, update `sw.js` precache, and run full visual + automated QA.
