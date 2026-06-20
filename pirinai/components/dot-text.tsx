"use client";

import { useRef, useEffect, useCallback } from "react";

interface DotTextProps {
  text: string;
  className?: string;
  fontSize?: number;
  dotSize?: number;
  dotSpacing?: number;
  color?: string;
}

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
}

export function DotText({
  text,
  className = "",
  fontSize = 80,
  dotSize = 2.5,
  dotSpacing = 4,
  color = "rgba(255, 255, 255, 0.9)",
}: DotTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animationRef = useRef<number>(0);
  const dimensionsRef = useRef({ width: 0, height: 0 });

  const createParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // First, measure text with main canvas context
    const font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.font = font;
    const metrics = ctx.measureText(text);
    const textWidth = Math.ceil(metrics.width);
    const textHeight = Math.ceil(fontSize * 1.4);

    // Set canvas size with padding for interaction overflow
    const padding = 40;
    const width = textWidth + padding * 2;
    const height = textHeight + padding * 2;

    canvas.width = width;
    canvas.height = height;
    dimensionsRef.current = { width, height };

    // Draw text on main canvas temporarily to sample pixels
    ctx.fillStyle = "#ffffff";
    ctx.font = font;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(text, padding, padding + (textHeight - fontSize) / 2);

    // Get pixel data from main canvas
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Create particles from text pixels
    const particles: Particle[] = [];

    for (let y = 0; y < height; y += dotSpacing) {
      for (let x = 0; x < width; x += dotSpacing) {
        const index = (y * width + x) * 4;
        const alpha = data[index + 3];

        if (alpha > 50) {
          const offsetX = (Math.random() - 0.5) * 1.5;
          const offsetY = (Math.random() - 0.5) * 1.5;

          particles.push({
            x: x + offsetX,
            y: y + offsetY,
            baseX: x + offsetX,
            baseY: y + offsetY,
            vx: 0,
            vy: 0,
            size: dotSize + Math.random() * 0.8,
            opacity: 0.5 + Math.random() * 0.5,
          });
        }
      }
    }

    // Clear canvas before animation starts
    ctx.clearRect(0, 0, width, height);
    particlesRef.current = particles;
  }, [text, fontSize, dotSize, dotSpacing]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = dimensionsRef.current;
    ctx.clearRect(0, 0, width, height);

    const mouse = mouseRef.current;
    const particles = particlesRef.current;
    const interactionRadius = 60;
    const returnSpeed = 0.12;
    const friction = 0.9;
    const maxDisplacement = 8;

    particles.forEach((particle) => {
      // Calculate distance from mouse
      const dx = mouse.x - particle.x;
      const dy = mouse.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < interactionRadius && distance > 0) {
        // Push particles away from mouse with much gentler force
        const force = (interactionRadius - distance) / interactionRadius;
        const angle = Math.atan2(dy, dx);
        const pushForce = force * force * 1.5;
        particle.vx -= Math.cos(angle) * pushForce;
        particle.vy -= Math.sin(angle) * pushForce;
      }

      // Clamp displacement to prevent particles from going too far
      const currentDx = particle.x - particle.baseX;
      const currentDy = particle.y - particle.baseY;
      const currentDist = Math.sqrt(currentDx * currentDx + currentDy * currentDy);
      if (currentDist > maxDisplacement) {
        const scale = maxDisplacement / currentDist;
        particle.x = particle.baseX + currentDx * scale;
        particle.y = particle.baseY + currentDy * scale;
        particle.vx *= 0.5;
        particle.vy *= 0.5;
      }

      // Return to base position
      const returnDx = particle.baseX - particle.x;
      const returnDy = particle.baseY - particle.y;
      particle.vx += returnDx * returnSpeed;
      particle.vy += returnDy * returnSpeed;

      // Apply friction
      particle.vx *= friction;
      particle.vy *= friction;

      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Draw particle as snowflake-like dot
      const distanceFromBase = Math.sqrt(
        Math.pow(particle.x - particle.baseX, 2) +
          Math.pow(particle.y - particle.baseY, 2)
      );
      const glowIntensity = Math.min(distanceFromBase / 30, 1);

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = color.replace(
        /[\d.]+\)$/,
        `${particle.opacity * (1 + glowIntensity * 0.5)})`
      );
      ctx.fill();

      // Add glow effect when moving
      if (glowIntensity > 0.1) {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = color.replace(/[\d.]+\)$/, `${glowIntensity * 0.15})`);
        ctx.fill();
      }
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [color]);

  useEffect(() => {
    createParticles();

    const handleResize = () => {
      createParticles();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [createParticles]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [animate]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -1000, y: -1000 };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`${className}`}
      style={{ maxWidth: "100%" }}
    />
  );
}
