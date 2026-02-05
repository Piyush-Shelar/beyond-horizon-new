"use client";
import { motion } from "motion/react";


/**
 * Aurora Background Component (Updated)
 * Simulates a refined, wavy Northern Lights effect using user-specified colors.
 * Height reduced to 400px to sit at the top without overlapping content text.
 * Colors: #5227FF, #6faece, #ea8a8a, #6c5794
 */
export default function Aurora() {
    return (
        <div
            className="absolute top-0 left-0 w-full h-[400px] overflow-hidden pointer-events-none z-0"
            style={{ opacity: 0.9 }}
        >
            {/* Dark Base */}
            <div className="absolute inset-0 bg-transparent" />

            {/* 1. Deep Blue/Purple Wave (Heavy Base) */}
            <motion.div
                animate={{
                    x: ["-5%", "5%", "-5%"],
                    scaleX: [1, 1.1, 1],
                    rotate: [-1, 1, -1]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-20 left-[-10%] w-[120%] h-[300px] blur-[80px] mix-blend-screen opacity-60"
                style={{
                    backgroundColor: "#5227FF",
                    borderRadius: "50% 50% 50% 50% / 100% 100% 0% 0%"  // Arch shape
                }}
            />

            {/* 2. Cyber Blue Stream (The detailed ribbon) */}
            <motion.div
                animate={{
                    x: ["5%", "-5%", "5%"],
                    skewX: [0, -10, 0],
                    opacity: [0.6, 0.8, 0.6]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-0 w-[110%] h-[200px] blur-[60px] mix-blend-screen opacity-70"
                style={{
                    background: "linear-gradient(90deg, transparent, #6faece, transparent)",
                    transformOrigin: "top"
                }}
            />

            {/* 3. Pink/Salmon Glow (Highlight touches) */}
            <motion.div
                animate={{
                    y: [0, -20, 0],
                    opacity: [0.3, 0.6, 0.3],
                    scale: [1, 1.2, 1]
                }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-10 right-[20%] w-[40%] h-[150px] blur-[70px] mix-blend-overlay"
                style={{ backgroundColor: "#ea8a8a" }}
            />

            {/* 4. Muted Purple Depth (Background filler) */}
            <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 left-[30%] w-[50%] h-[300px] blur-[90px] mix-blend-color-dodge opacity-40"
                style={{ backgroundColor: "#6c5794" }}
            />

            {/* Texture */}
            <div className="absolute inset-0 opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-soft-light" />

            {/* Strong Bottom Fade to Black - Clears the text area */}
            <div className="absolute bottom-0 left-0 w-full h-[200px] bg-gradient-to-t from-[#000814] via-[#000814]/80 to-transparent" />
        </div>
    );
}
