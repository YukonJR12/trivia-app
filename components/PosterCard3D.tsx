"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  CanvasTexture,
  Color,
  DoubleSide,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type Group,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";
import type { Film } from "@/data/films";
import { drawPoster, type PosterFonts } from "@/lib/posterArt";

export const POSTER_WIDTH = 2.3;
export const POSTER_HEIGHT = 3.45;
const FRAME = 0.07; // slim metal frame around the poster
const DEPTH = 0.12;
const FRAME_COLOR = new Color("#2a2a2e");
const scratch = new Vector3();

type PosterCard3DProps = {
  film: Film;
  /** Position of the film in the series, from 0. */
  index: number;
  total: number;
  fonts: PosterFonts;
  position: [number, number, number];
  rotationY: number;
  /** Brought forward, enlarged and fully lit. */
  focused: boolean;
  reducedMotion: boolean;
  /** Angle (radians, 0 is straight ahead) the spotlight is pointing at. */
  spot: RefObject<number>;
};

/** Fades the floor reflection out as it gets further from the poster. Shared by every card. */
let reflectionFade: CanvasTexture | null = null;
function getReflectionFade(): CanvasTexture {
  if (!reflectionFade) {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createLinearGradient(0, 128, 0, 0);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.6, "#000000");
      g.addColorStop(1, "#000000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 4, 128);
    }
    reflectionFade = new CanvasTexture(canvas);
  }
  return reflectionFade;
}

/** One poster in a slim dark metal frame, with a faint reflection on the floor below it. */
export function PosterCard3D({
  film,
  index,
  total,
  fonts,
  position,
  rotationY,
  focused,
  reducedMotion,
  spot,
}: PosterCard3DProps) {
  const invalidate = useThree((s) => s.invalidate);
  const outer = useRef<Group>(null);
  const panel = useRef<Group>(null);
  const face = useRef<MeshBasicMaterial>(null);
  const frame = useRef<MeshStandardMaterial>(null);
  const reflection = useRef<MeshBasicMaterial>(null);
  const tilt = useRef({ x: 0, y: 0, hover: false });
  const light = useRef(0);

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    drawPoster(canvas, film, index, total, fonts);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [film, index, total, fonts]);
  useEffect(() => () => texture.dispose(), [texture]);

  useEffect(() => invalidate(), [focused, texture, invalidate]);

  useFrame((_, delta) => {
    const g = panel.current;
    if (!g || !outer.current) return;
    const d = Math.min(delta, 1);
    const t = tilt.current;

    // How lit the poster is: full under the spotlight, fading into darkness to the sides.
    const p = outer.current.getWorldPosition(scratch);
    const away = Math.abs(Math.atan2(p.x, -p.z) - spot.current);
    const s = MathUtils.clamp(1 - away / 0.52, 0, 1);
    const targetLight = focused ? 1 : 0.035 + 0.965 * s * s * (3 - 2 * s);

    const targetZ = (focused ? 1 : 0) + (t.hover ? 0.3 : 0);
    const targetScale = focused ? 1.12 : 1;
    if (reducedMotion) {
      g.rotation.set(0, 0, 0);
      g.position.z = focused ? 1 : 0;
      g.scale.setScalar(targetScale);
      light.current = targetLight;
    } else {
      g.rotation.x = MathUtils.damp(g.rotation.x, t.x, 6, d);
      g.rotation.y = MathUtils.damp(g.rotation.y, t.y, 6, d);
      g.position.z = MathUtils.damp(g.position.z, targetZ, 4, d);
      g.scale.setScalar(MathUtils.damp(g.scale.x, targetScale, 4, d));
      light.current = MathUtils.damp(light.current, targetLight, 5, d);
    }

    const b = light.current;
    face.current?.color.setScalar(b);
    frame.current?.color.copy(FRAME_COLOR).multiplyScalar(0.15 + 0.85 * b);
    if (reflection.current) reflection.current.opacity = 0.3 * b;
  });

  // Tilt so the part of the poster under the cursor leans towards the viewer.
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (reducedMotion || !e.uv) return;
    e.stopPropagation();
    tilt.current = { x: (e.uv.y - 0.5) * 0.4, y: -(e.uv.x - 0.5) * 0.5, hover: true };
  };
  const onOut = () => {
    tilt.current = { x: 0, y: 0, hover: false };
  };

  return (
    <group ref={outer} position={position} rotation-y={rotationY}>
      <group ref={panel}>
        <mesh onPointerMove={onMove} onPointerOut={onOut}>
          <boxGeometry args={[POSTER_WIDTH + FRAME * 2, POSTER_HEIGHT + FRAME * 2, DEPTH]} />
          <meshStandardMaterial ref={frame} color="#2a2a2e" metalness={0.9} roughness={0.32} />
        </mesh>
        <mesh position-z={DEPTH / 2 + 0.004}>
          <planeGeometry args={[POSTER_WIDTH, POSTER_HEIGHT]} />
          <meshBasicMaterial ref={face} map={texture} toneMapped={false} />
        </mesh>
        {/* The same poster, upside down under the floor line, fading out. */}
        <mesh position={[0, -(POSTER_HEIGHT + FRAME * 2 + 0.05), DEPTH / 2]} scale-y={-1}>
          <planeGeometry args={[POSTER_WIDTH, POSTER_HEIGHT]} />
          <meshBasicMaterial
            ref={reflection}
            map={texture}
            alphaMap={getReflectionFade()}
            transparent
            opacity={0}
            depthWrite={false}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
