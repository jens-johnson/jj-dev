<script setup lang="ts">
/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                 ██        ██                     ▄▄
 *                                 ▀▀        ▀▀                     ██
 *                               ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                 ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                 ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                 ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                 ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                              ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * █████████████████████████████████████████ #components/widgets/tie/index.vue █████████████████████████████████████████
 *
 * Interactive silk tie with a flat canvas fallback.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import { swatches } from '#shared/tie-index';

import type { ITieProps } from './types';

/** Current silk. */
const props = defineProps<ITieProps>();
/** Flat fallback and texture source. */
const fabric = ref<HTMLCanvasElement>();
/** WebGL target. */
const surface = ref<HTMLCanvasElement>();
/** Active renderer. */
const ready = ref(false);
/** Horizontal pointer position while dragging. */
let origin: number | undefined;
/** Current yaw in radians. */
const angle = ref(0);

/** Repeat one motif across a row of silk. */
function ornament(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.beginPath();
  switch (props.pattern) {
    case 'floral':
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        ctx.moveTo(x, y);
        ctx.arc(x + 9 * Math.cos(a), y + 9 * Math.sin(a), 5, 0, Math.PI * 2);
      }
      break;
    case 'paisley':
      ctx.moveTo(x, y - 18);
      ctx.bezierCurveTo(x - 36, y + 27, x + 30, y + 13, x, y - 18);
      break;
    case 'dot':
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      break;
    default:
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 8, y);
      break;
  }
  ctx.fill();
}

/** Draw a diagonal or checked band. */
function band(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.save();
  ctx.translate(0, y);
  ctx.rotate(props.pattern === 'stripe' ? -0.48 : 0);
  ctx.fillRect(-100, 0, 420, 8);
  ctx.fillRect(-100, 14, 420, 2);
  if (props.pattern === 'plaid') {
    ctx.fillRect(85, 0, 6, 64);
  }
  ctx.restore();
}

/** Draw the weave and ornaments once per change. */
function paint(): void {
  const ctx = fabric.value!.getContext('2d')!;
  ctx.fillStyle = swatches[props.color] ?? '#314470';
  ctx.fillRect(0, 0, 192, 800);
  ctx.fillStyle = ['white', 'yellow', 'pink'].includes(props.color) ? '#492e45' : '#ffe2a3';
  ctx.strokeStyle = ctx.fillStyle;
  for (let y = -80; y < 880; y += 64) {
    if (props.pattern === 'stripe' || props.pattern === 'plaid') {
      band(ctx, y);
    } else if (props.pattern !== 'solid') {
      for (let x = (y + 80) % 128 ? 0 : 32; x <= 192; x += 64) {
        ornament(ctx, x, y);
      }
    }
  }
  ctx.fillStyle = '#ffffff20';
  for (let y = 0; y < 800; y += 4) {
    ctx.fillRect(0, y, 192, 1);
  }
}

/** Release GPU resources on navigation. */
let dispose = (): void => {};
onBeforeUnmount(() => dispose());
onMounted(async () => {
  watchEffect(() => {
    if (!ready.value) {
      paint();
    }
  });
  const canvas = surface.value!;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) {
    return;
  }
  const t = await import('three');
  if (!surface.value) {
    return;
  }
  const renderer = new t.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new t.Scene();
  const camera = new t.OrthographicCamera(-1.6, 1.6, 4.2, -4.2, 0.1, 20);
  camera.position.z = 10;
  const texture = new t.CanvasTexture(fabric.value!);
  texture.colorSpace = t.SRGBColorSpace;
  const material = new t.MeshPhongMaterial({
    map: texture,
    side: t.DoubleSide,
    shininess: 14,
    specular: 0x46413b,
  });
  const group = new t.Group();
  /* Sweep curved cross sections through the knot, dimple, blade and point. */
  const meshes = [
    [
      [0, 0.56],
      [0.14, 0.65],
      [0.88, 0.36],
      [1, 0.28],
    ],
    [
      [0.92, 0.28],
      [1.4, 0.32],
      [3, 0.42],
      [7.26, 0.94],
      [8, 0],
    ],
  ].map((rows) => {
    const geometry = new t.BufferGeometry();
    const points: number[] = [],
      uv: number[] = [],
      indices: number[] = [];
    rows.forEach(([y = 0, w = 0], r) => {
      for (let i = 0; i <= 32; i++) {
        const x = i / 16 - 1;
        const z = (1 - x * x) * 0.19 + (y < 1 ? 0.22 : -0.15 * Math.exp(-x * x * 16) * Math.exp(-(y - 1)));
        points.push(x * w, 4 - y, z);
        uv.push(0.5 + (x * w) / 2, 1 - y / 8);
        const k = r * 33 + i;
        if (r && i) {
          indices.push(k - 34, k - 1, k, k - 34, k, k - 33);
        }
      }
    });
    geometry.setAttribute('position', new t.Float32BufferAttribute(points, 3));
    geometry.setAttribute('uv', new t.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    group.add(new t.Mesh(geometry, material));
    return geometry;
  });
  const light = new t.DirectionalLight(0xfff2dc, 2.2);
  light.position.set(-4, 4, 5);
  scene.add(group, light, new t.AmbientLight(0xffffff, 1.3));
  const stop = watchEffect(() => {
    paint();
    texture.needsUpdate = true;
    group.rotation.y = angle.value;
    renderer.render(scene, camera);
  });
  ready.value = true;
  dispose = (): void => {
    stop();
    meshes.forEach((m) => m.dispose());
    texture.dispose();
    material.dispose();
    renderer.dispose();
  };
});
/** Rotate only while a pointer is captured. */
function drag(event: PointerEvent): void {
  if (origin === undefined) {
    return;
  }
  angle.value += (event.clientX - origin) / 65;
  origin = event.clientX;
}
/** Let the pointer leave the canvas during rotation. */
function start(event: PointerEvent): void {
  surface.value!.setPointerCapture(event.pointerId);
  origin = event.clientX;
}
</script>
<template>
  <div
    class="relative h-72 w-28 drop-shadow-xl md:h-96 md:w-36"
    role="img"
    :aria-label="color + ' ' + pattern + ' tie'"
  >
    <canvas
      v-show="!ready"
      ref="fabric"
      width="192"
      height="800"
      class="flat mx-auto h-full"
    />

    <canvas
      v-show="ready"
      ref="surface"
      width="384"
      height="1008"
      class="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      @pointerdown="start"
      @pointermove="drag"
      @lostpointercapture="origin = undefined"
      @webglcontextlost="ready = false"
    />
  </div>

  <div
    v-if="ready"
    class="bg-surface relative mt-3 flex items-center gap-2 rounded-full font-mono text-xs"
  >
    <button
      type="button"
      aria-label="Rotate tie left"
      class="size-11 rounded-full text-xl"
      @click="angle -= Math.PI / 6"
    >
      ↶
    </button>

    <span>Drag to turn</span>

    <button
      type="button"
      aria-label="Rotate tie right"
      class="size-11 rounded-full text-xl"
      @click="angle += Math.PI / 6"
    >
      ↷
    </button>
  </div>

  <p
    v-else
    class="bg-surface relative mt-3 rounded-full px-3 py-2 font-mono text-xs"
  >
    Static fabric sample
  </p>
</template>
<style scoped>
.flat {
  clip-path: polygon(16% 0, 84% 0, 65% 12%, 99% 91%, 50% 100%, 1% 91%, 35% 12%);
}
</style>
