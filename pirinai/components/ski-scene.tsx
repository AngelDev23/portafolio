"use client";

import { useEffect, useRef, useState } from "react";

interface Dot {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  type: "snow" | "tree" | "skier" | "mountain" | "trail";
  vx?: number;
  vy?: number;
  angle?: number;
  speed?: number;
}

interface Skier {
  x: number;
  y: number;
  angle: number;
  speed: number;
  trail: { x: number; y: number }[];
}

export function SkiScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const dotsRef = useRef<Dot[]>([]);
  const skiersRef = useRef<Skier[]>([]);
  const snowflakesRef = useRef<Dot[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return;

    const { width, height } = dimensions;
    const dots: Dot[] = [];
    const skiers: Skier[] = [];
    const snowflakes: Dot[] = [];

    // Create mountain silhouette dots
    const mountainPoints = [];
    const peaks = [
      { x: width * 0.1, y: height * 0.35 },
      { x: width * 0.25, y: height * 0.2 },
      { x: width * 0.4, y: height * 0.28 },
      { x: width * 0.55, y: height * 0.15 },
      { x: width * 0.7, y: height * 0.25 },
      { x: width * 0.85, y: height * 0.18 },
      { x: width, y: height * 0.32 },
    ];

    // Generate mountain outline
    for (let i = 0; i < peaks.length - 1; i++) {
      const start = peaks[i];
      const end = peaks[i + 1];
      const steps = Math.floor(Math.abs(end.x - start.x) / 15);

      for (let j = 0; j <= steps; j++) {
        const t = j / steps;
        const x = start.x + (end.x - start.x) * t;
        const y = start.y + (end.y - start.y) * t + Math.sin(t * Math.PI) * 20;
        mountainPoints.push({ x, y });
      }
    }

    // Add mountain dots
    mountainPoints.forEach((point) => {
      for (let i = 0; i < 3; i++) {
        dots.push({
          x: point.x + (Math.random() - 0.5) * 8,
          y: point.y + (Math.random() - 0.5) * 8,
          baseX: point.x,
          baseY: point.y,
          size: 1.5 + Math.random() * 1.5,
          color: `rgba(255, 255, 255, ${0.15 + Math.random() * 0.2})`,
          type: "mountain",
        });
      }
    });

    // Create ski slope area (the main slope with perspective)
    const slopeStartY = height * 0.35;
    const slopeEndY = height * 0.95;

    for (let y = slopeStartY; y < slopeEndY; y += 12) {
      const progress = (y - slopeStartY) / (slopeEndY - slopeStartY);
      const slopeWidth = width * 0.3 + width * 0.5 * progress;
      const slopeStartX = width * 0.5 - slopeWidth / 2;

      for (let x = slopeStartX; x < slopeStartX + slopeWidth; x += 12) {
        if (Math.random() > 0.7) {
          dots.push({
            x: x + (Math.random() - 0.5) * 6,
            y: y + (Math.random() - 0.5) * 6,
            baseX: x,
            baseY: y,
            size: 1 + Math.random() * 1,
            color: `rgba(200, 220, 255, ${0.05 + Math.random() * 0.08})`,
            type: "snow",
          });
        }
      }
    }

    // Create pine trees on both sides
    const createTree = (baseX: number, baseY: number, scale: number) => {
      const treeDots: Dot[] = [];
      const treeHeight = 60 * scale;
      const layers = 5;

      for (let layer = 0; layer < layers; layer++) {
        const layerY = baseY - (treeHeight / layers) * layer;
        const layerWidth = (30 - layer * 5) * scale;
        const dotsInLayer = Math.floor(8 + (layers - layer) * 3);

        for (let i = 0; i < dotsInLayer; i++) {
          const angle = (i / dotsInLayer) * Math.PI * 2;
          const radius = layerWidth * (0.5 + Math.random() * 0.5);
          const x = baseX + Math.cos(angle) * radius * 0.6;
          const y = layerY + Math.sin(angle) * radius * 0.3;

          treeDots.push({
            x,
            y,
            baseX: x,
            baseY: y,
            size: 2 + Math.random() * 2,
            color: `rgba(34, ${100 + Math.random() * 50}, 60, ${0.7 + Math.random() * 0.3})`,
            type: "tree",
          });
        }
      }

      // Tree trunk
      for (let i = 0; i < 3; i++) {
        treeDots.push({
          x: baseX + (Math.random() - 0.5) * 4,
          y: baseY + i * 5,
          baseX: baseX,
          baseY: baseY + i * 5,
          size: 2,
          color: `rgba(101, 67, 33, 0.8)`,
          type: "tree",
        });
      }

      return treeDots;
    };

    // Add trees on left side
    for (let i = 0; i < 12; i++) {
      const y = height * 0.35 + Math.random() * height * 0.55;
      const progress = (y - height * 0.35) / (height * 0.55);
      const maxX = width * 0.15 + progress * width * 0.15;
      const x = Math.random() * maxX;
      const scale = 0.4 + progress * 0.8;
      dots.push(...createTree(x, y, scale));
    }

    // Add trees on right side
    for (let i = 0; i < 12; i++) {
      const y = height * 0.35 + Math.random() * height * 0.55;
      const progress = (y - height * 0.35) / (height * 0.55);
      const minX = width * 0.85 - progress * width * 0.15;
      const x = minX + Math.random() * (width - minX);
      const scale = 0.4 + progress * 0.8;
      dots.push(...createTree(x, y, scale));
    }

    // Create skiers
    for (let i = 0; i < 5; i++) {
      const startY = height * 0.35 + Math.random() * height * 0.2;
      const progress = (startY - height * 0.35) / (height * 0.6);
      const slopeWidth = width * 0.3 + width * 0.4 * progress;
      const startX = width * 0.35 + Math.random() * slopeWidth * 0.3;

      skiers.push({
        x: startX,
        y: startY,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        speed: 0.8 + Math.random() * 0.6,
        trail: [],
      });
    }

    // Create falling snow
    for (let i = 0; i < 100; i++) {
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseX: 0,
        baseY: 0,
        size: 1 + Math.random() * 2,
        color: `rgba(255, 255, 255, ${0.3 + Math.random() * 0.4})`,
        type: "snow",
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.5 + Math.random() * 1,
      });
    }

    dotsRef.current = dots;
    skiersRef.current = skiers;
    snowflakesRef.current = snowflakes;
  }, [dimensions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = dimensions;
    if (width === 0 || height === 0) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("mousemove", handleMouseMove);

    const animate = () => {
      ctx.fillStyle = "rgba(8, 12, 21, 1)";
      ctx.fillRect(0, 0, width, height);

      const mouse = mouseRef.current;
      const dots = dotsRef.current;
      const skiers = skiersRef.current;
      const snowflakes = snowflakesRef.current;

      // Draw static dots with mouse interaction
      dots.forEach((dot) => {
        const dx = mouse.x - dot.x;
        const dy = mouse.y - dot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 150;

        let drawX = dot.x;
        let drawY = dot.y;
        let drawSize = dot.size;

        if (distance < maxDistance) {
          const force = (1 - distance / maxDistance) * 20;
          drawX = dot.x - (dx / distance) * force;
          drawY = dot.y - (dy / distance) * force;
          drawSize = dot.size * (1 + (1 - distance / maxDistance) * 0.5);
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
        ctx.fillStyle = dot.color;
        ctx.fill();
      });

      // Update and draw skiers
      skiers.forEach((skier) => {
        // Update trail
        skier.trail.push({ x: skier.x, y: skier.y });
        if (skier.trail.length > 30) {
          skier.trail.shift();
        }

        // Move skier down the slope
        skier.x += Math.cos(skier.angle) * skier.speed;
        skier.y += Math.sin(skier.angle) * skier.speed;

        // Add some wobble
        skier.angle += (Math.random() - 0.5) * 0.02;

        // Reset if off screen
        if (skier.y > height + 20) {
          const progress = Math.random() * 0.3;
          const slopeWidth = width * 0.3 + width * 0.4 * progress;
          skier.x = width * 0.35 + Math.random() * slopeWidth * 0.3;
          skier.y = height * 0.35;
          skier.trail = [];
          skier.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.3;
        }

        // Draw trail
        skier.trail.forEach((point, index) => {
          const alpha = (index / skier.trail.length) * 0.3;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200, 220, 255, ${alpha})`;
          ctx.fill();
        });

        // Draw skier as a cluster of dots
        const skierDots = [
          { dx: 0, dy: -8, size: 3, color: "rgba(255, 255, 255, 0.9)" }, // Head
          { dx: 0, dy: -3, size: 2.5, color: "rgba(200, 50, 50, 0.9)" }, // Body
          { dx: 0, dy: 2, size: 2, color: "rgba(200, 50, 50, 0.9)" }, // Body
          { dx: -3, dy: 5, size: 1.5, color: "rgba(30, 30, 30, 0.9)" }, // Legs
          { dx: 3, dy: 5, size: 1.5, color: "rgba(30, 30, 30, 0.9)" }, // Legs
          { dx: -6, dy: 0, size: 1, color: "rgba(100, 100, 100, 0.8)" }, // Pole
          { dx: 6, dy: 0, size: 1, color: "rgba(100, 100, 100, 0.8)" }, // Pole
        ];

        skierDots.forEach((sd) => {
          ctx.beginPath();
          ctx.arc(skier.x + sd.dx, skier.y + sd.dy, sd.size, 0, Math.PI * 2);
          ctx.fillStyle = sd.color;
          ctx.fill();
        });
      });

      // Update and draw snowflakes
      snowflakes.forEach((flake) => {
        flake.x += flake.vx || 0;
        flake.y += flake.vy || 0;

        // Wind effect based on mouse
        const dx = mouse.x - flake.x;
        const dy = mouse.y - flake.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 100) {
          flake.vx = (flake.vx || 0) + dx * 0.0005;
        }

        // Reset if off screen
        if (flake.y > height) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
        if (flake.x < -10) flake.x = width + 10;
        if (flake.x > width + 10) flake.x = -10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        ctx.fillStyle = flake.color;
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationRef.current);
    };
  }, [dimensions]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="fixed inset-0 -z-10"
      style={{ width: "100%", height: "100%" }}
    />
  );
}
