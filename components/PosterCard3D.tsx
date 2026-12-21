"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Texture,
} from "three";

export const POSTER_WIDTH = 2.3;
export const POSTER_HEIGHT = 3.45;
const POSTER_DEPTH = 0.14;

type PosterCard3DProps = {
  title: string;
  year: number;
  /** Small line at the top of the fallback panel, such as "07 / 25". */
  label: string;
  /** Poster image URL. When missing or failing to load, a designed title panel is shown. */
  posterUrl: string | null;
  position: [number, number, number];
  rotationY: number;
  /** Brought forward and enlarged. */
  focused: boolean;
  reducedMotion: boolean;
};

/** A plain designed panel: title and year, drawn once to a canvas. */
function makePanelTexture(title: string, year: number, label: string): CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1b1812");
    bg.addColorStop(1, "#070707");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    const font = '"Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#c9a227";
    ctx.font = `600 26px ${font}`;
    ctx.fillText(label, 64, 110);

    // Title, wrapped to the panel width.
    ctx.fillStyle = "#f2efe6";
    ctx.font = `700 58px ${font}`;
    const lines: string[] = [];
    let line = "";
    for (const word of title.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > w - 128) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
    const lineHeight = 66;
    const top = h / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((text, i) => ctx.fillText(text, 64, top + i * lineHeight));

    ctx.fillStyle = "#c9a227";
    ctx.fillRect(64, h - 170, 56, 3);
    ctx.font = `700 64px ${font}`;
    ctx.fillText(String(year), 64, h - 84);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const SIDE_MATERIALS = [0, 1, 2, 3, 5];

export function PosterCard3D({
  title,
  year,
  label,
  posterUrl,
  position,
  rotationY,
  focused,
  reducedMotion,
}: PosterCard3DProps) {
  const invalidate = useThree((s) => s.invalidate);
  const panel = useRef<Group>(null);
  const tilt = useRef({ x: 0, y: 0, hover: false });

  const fallback = useMemo(() => makePanelTexture(title, year, label), [title, year, label]);
  useEffect(() => () => fallback.dispose(), [fallback]);

  const [poster, setPoster] = useState<Texture | null>(null);
  useEffect(() => {
    if (!posterUrl) return;
    let alive = true;
    let loaded: Texture | null = null;
    new TextureLoader().load(
      posterUrl,
      (texture) => {
        if (!alive) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 4;
        loaded = texture;
        setPoster(texture);
        invalidate();
      },
      undefined,
      () => {
        // Keep the fallback panel if the image fails.
      },
    );
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [posterUrl, invalidate]);

  useEffect(() => invalidate(), [focused, invalidate]);

  useFrame((_, delta) => {
    const g = panel.current;
    if (!g) return;
    const t = tilt.current;
    const targetZ = (focused ? 1.4 : 0) + (t.hover ? 0.35 : 0);
    const targetScale = focused ? 1.18 : 1;
    if (reducedMotion) {
      g.rotation.set(0, 0, 0);
      g.position.z = focused ? 1.4 : 0;
      g.scale.setScalar(targetScale);
      return;
    }
    const d = Math.min(delta, 1);
    g.rotation.x = MathUtils.damp(g.rotation.x, t.x, 8, d);
    g.rotation.y = MathUtils.damp(g.rotation.y, t.y, 8, d);
    g.position.z = MathUtils.damp(g.position.z, targetZ, 5, d);
    g.scale.setScalar(MathUtils.damp(g.scale.x, targetScale, 5, d));
  });

  // Tilt so the part of the poster under the cursor leans towards the viewer.
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (reducedMotion || !e.uv) return;
    e.stopPropagation();
    tilt.current = { x: (e.uv.y - 0.5) * 0.45, y: -(e.uv.x - 0.5) * 0.6, hover: true };
  };
  const onOut = () => {
    tilt.current = { x: 0, y: 0, hover: false };
  };

  return (
    <group position={position} rotation-y={rotationY}>
      <group ref={panel}>
        <mesh onPointerMove={onMove} onPointerOut={onOut}>
          <boxGeometry args={[POSTER_WIDTH, POSTER_HEIGHT, POSTER_DEPTH]} />
          {SIDE_MATERIALS.map((i) => (
            <meshStandardMaterial
              key={i}
              attach={`material-${i}`}
              color="#4a3c14"
              metalness={0.7}
              roughness={0.35}
            />
          ))}
          <meshStandardMaterial attach="material-4" map={poster ?? fallback} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
