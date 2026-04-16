import React, { useMemo, useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

interface BoxVisualizerProps {
    length: number;  // in mm
    width: number;   // in mm
    height: number;  // in mm
    ply?: number;
    color?: string;
    showDimensions?: boolean;
    showAnnotations?: boolean;
    interactive?: boolean;
    printingColors?: number;
    laminationType?: string;
    jointType?: string;
    className?: string;
}

// Flute thickness per PLY layer (in mm, approximate visualization)
const FLUTE_THICKNESS = 3;

export function BoxVisualizer3D({
    length,
    width,
    height,
    ply = 3,
    color = "kraft",
    showDimensions = true,
    showAnnotations = true,
    interactive = true,
    printingColors = 0,
    laminationType = "None",
    jointType = "No Joint",
    className = "",
}: BoxVisualizerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [rotation, setRotation] = useState({ x: -25, y: -35 });
    const [isDragging, setIsDragging] = useState(false);
    const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

    // Scale dimensions for visualization (max 200px for largest dimension)
    const maxDim = Math.max(length, width, height) || 1;
    const scale = 180 / maxDim;
    const scaledL = length * scale;
    const scaledW = width * scale;
    const scaledH = height * scale;

    // Calculate wall thickness based on PLY
    const wallThickness = ply * FLUTE_THICKNESS * scale * 0.5;

    // Color schemes
    const colorSchemes = {
        kraft: {
            top: "linear-gradient(135deg, #c4a77d 0%, #a68b5b 50%, #8b7355 100%)",
            front: "linear-gradient(180deg, #d4b896 0%, #b89f7a 50%, #9a8567 100%)",
            side: "linear-gradient(180deg, #b89f7a 0%, #a68b5b 50%, #8b7355 100%)",
            inner: "#9a8567",
            flap: "#c4a77d",
        },
        white: {
            top: "linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)",
            front: "linear-gradient(180deg, #ffffff 0%, #f5f5f5 50%, #ebebeb 100%)",
            side: "linear-gradient(180deg, #f5f5f5 0%, #e8e8e8 50%, #d8d8d8 100%)",
            inner: "#e0e0e0",
            flap: "#ffffff",
        },
        brown: {
            top: "linear-gradient(135deg, #8B4513 0%, #6B3209 50%, #5a2d0a 100%)",
            front: "linear-gradient(180deg, #a0522d 0%, #8B4513 50%, #6B3209 100%)",
            side: "linear-gradient(180deg, #8B4513 0%, #6B3209 50%, #5a2d0a 100%)",
            inner: "#6B3209",
            flap: "#8B4513",
        },
    };

    const scheme = colorSchemes[color as keyof typeof colorSchemes] || colorSchemes.kraft;

    // Handle mouse drag for rotation
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!interactive) return;
        setIsDragging(true);
        setLastPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !interactive) return;
        const deltaX = e.clientX - lastPos.x;
        const deltaY = e.clientY - lastPos.y;
        setRotation((prev) => ({
            x: Math.max(-60, Math.min(10, prev.x + deltaY * 0.5)),
            y: prev.y + deltaX * 0.5,
        }));
        setLastPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Lamination effect
    const laminationStyle = useMemo(() => {
        if (laminationType === "Glossy") {
            return {
                filter: "brightness(1.1) contrast(1.05)",
                boxShadow: "inset 0 0 20px rgba(255,255,255,0.3)",
            };
        }
        if (laminationType === "Matte") {
            return {
                filter: "brightness(0.95) contrast(0.98)",
            };
        }
        return {};
    }, [laminationType]);

    // Printing indicator
    const renderPrintingIndicator = () => {
        if (printingColors === 0) return null;
        const colors = ["#00BCD4", "#FF5722", "#FFC107", "#4CAF50", "#9C27B0", "#E91E63", "#3F51B5", "#000000"];
        return (
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1">
                <span className="text-[10px] text-muted-foreground mr-1">Print:</span>
                {colors.slice(0, printingColors).map((c, i) => (
                    <div
                        key={i}
                        className="w-3 h-3 rounded-full border border-white/30"
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>
        );
    };

    return (
        <div
            ref={containerRef}
            className={`relative select-none ${className}`}
            style={{ perspective: "800px", perspectiveOrigin: "50% 50%" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            {/* 3D Scene */}
            <div
                className="relative transition-transform duration-100"
                style={{
                    transformStyle: "preserve-3d",
                    transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                    width: scaledL + 20,
                    height: scaledH + scaledW / 2 + 40,
                    margin: "40px auto",
                }}
            >
                {/* Box Group */}
                <div
                    className="absolute"
                    style={{
                        transformStyle: "preserve-3d",
                        left: "50%",
                        top: "50%",
                        transform: `translate(-50%, -50%)`,
                        ...laminationStyle,
                    }}
                >
                    {/* Front Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledL,
                            height: scaledH,
                            background: scheme.front,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.15)",
                            transform: `translateZ(${scaledW / 2}px)`,
                            boxShadow: "inset 0 0 15px rgba(0,0,0,0.1)",
                        }}
                    >
                        {/* Corrugation lines (visible texture) */}
                        <div
                            className="absolute inset-0 opacity-20"
                            style={{
                                backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent ${4 * scale}px, rgba(0,0,0,0.1) ${4 * scale}px, rgba(0,0,0,0.1) ${5 * scale}px)`,
                            }}
                        />
                        {/* Joint indicator */}
                        {jointType === "Stitch" && (
                            <div className="absolute right-1 top-0 bottom-0 w-1 flex flex-col justify-around">
                                {Array.from({ length: Math.floor(scaledH / 8) }).map((_, i) => (
                                    <div key={i} className="w-0.5 h-1.5 bg-gray-600 rounded-full" />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Back Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledL,
                            height: scaledH,
                            background: scheme.front,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.15)",
                            transform: `translateZ(${-scaledW / 2}px) rotateY(180deg)`,
                            boxShadow: "inset 0 0 15px rgba(0,0,0,0.1)",
                        }}
                    />

                    {/* Left Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledW,
                            height: scaledH,
                            background: scheme.side,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.15)",
                            left: -scaledW / 2,
                            transform: `rotateY(-90deg)`,
                            transformOrigin: "right center",
                            boxShadow: "inset 0 0 15px rgba(0,0,0,0.15)",
                        }}
                    />

                    {/* Right Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledW,
                            height: scaledH,
                            background: scheme.side,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.15)",
                            left: scaledL - scaledW / 2,
                            transform: `rotateY(90deg)`,
                            transformOrigin: "left center",
                            boxShadow: "inset 0 0 15px rgba(0,0,0,0.15)",
                        }}
                    />

                    {/* Top Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledL,
                            height: scaledW,
                            background: scheme.top,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.1)",
                            top: -scaledW / 2,
                            transform: `rotateX(90deg)`,
                            transformOrigin: "bottom center",
                            boxShadow: "inset 0 0 20px rgba(0,0,0,0.08)",
                        }}
                    >
                        {/* Top flaps (slightly open) */}
                        <div
                            className="absolute left-0 top-0 w-1/2 h-full origin-left"
                            style={{
                                background: scheme.flap,
                                borderRight: "1px dashed rgba(0,0,0,0.2)",
                                transform: "rotateY(5deg)",
                            }}
                        />
                        <div
                            className="absolute right-0 top-0 w-1/2 h-full origin-right"
                            style={{
                                background: scheme.flap,
                                borderLeft: "1px dashed rgba(0,0,0,0.2)",
                                transform: "rotateY(-5deg)",
                            }}
                        />
                    </div>

                    {/* Bottom Face */}
                    <div
                        className="absolute"
                        style={{
                            width: scaledL,
                            height: scaledW,
                            background: scheme.inner,
                            borderRadius: "2px",
                            border: "1px solid rgba(0,0,0,0.15)",
                            top: scaledH - scaledW / 2,
                            transform: `rotateX(-90deg)`,
                            transformOrigin: "top center",
                        }}
                    />

                    {/* PLY indicator (cross-section hint on edge) */}
                    <div
                        className="absolute"
                        style={{
                            width: wallThickness,
                            height: "100%",
                            right: -wallThickness - 2,
                            top: 0,
                            transform: `translateZ(${scaledW / 2}px)`,
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        {Array.from({ length: ply }).map((_, i) => (
                            <div
                                key={i}
                                className="flex-1"
                                style={{
                                    background: i % 2 === 0 ? scheme.front : "rgba(139, 115, 85, 0.6)",
                                    borderBottom: i < ply - 1 ? "0.5px solid rgba(0,0,0,0.2)" : "none",
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Dimension Labels */}
            {showDimensions && (
                <>
                    {/* Length */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
                        <div className="h-0.5 w-6 bg-neural-gold/50" />
                        <span className="text-xs font-bold text-neural-gold">{length}mm</span>
                        <div className="h-0.5 w-6 bg-neural-gold/50" />
                    </div>

                    {/* Width */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                        <div className="w-0.5 h-4 bg-blue-400/50" />
                        <span className="text-xs font-bold text-blue-400 writing-mode-vertical">{width}mm</span>
                        <div className="w-0.5 h-4 bg-blue-400/50" />
                    </div>

                    {/* Height */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                        <div className="w-0.5 h-4 bg-green-400/50" />
                        <span className="text-xs font-bold text-green-400">{height}mm</span>
                        <div className="w-0.5 h-4 bg-green-400/50" />
                    </div>
                </>
            )}

            {/* Annotations */}
            {showAnnotations && (
                <div className="absolute top-1 right-1 flex flex-col gap-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold">
                        {ply} PLY
                    </span>
                    {laminationType !== "None" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400">
                            {laminationType}
                        </span>
                    )}
                    {jointType !== "No Joint" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400">
                            {jointType}
                        </span>
                    )}
                </div>
            )}

            {/* Printing colors indicator */}
            {renderPrintingIndicator()}

            {/* Interactive hint */}
            {interactive && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground/50">
                    Drag to rotate
                </div>
            )}
        </div>
    );
}

export default BoxVisualizer3D;
