'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Sparkles, LayoutDashboard, Database, BarChart3, Shield, Activity, Zap } from 'lucide-react'
import { FadeIn, SpringIn, PerspectiveHover } from './Animations'
import { useEffect } from 'react'

export default function HeroSection() {
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    // Smooth springs for mouse movement
    const springX = useSpring(mouseX, { stiffness: 50, damping: 20 })
    const springY = useSpring(mouseY, { stiffness: 50, damping: 20 })

    // Parallax transforms
    const titleX = useTransform(springX, [-500, 500], [-15, 15])
    const titleY = useTransform(springY, [-500, 500], [-10, 10])
    const cardRotateX = useTransform(springY, [-500, 500], [10, -10])
    const cardRotateY = useTransform(springX, [-500, 500], [-10, 10])

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX - window.innerWidth / 2)
            mouseY.set(e.clientY - window.innerHeight / 2)
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [mouseX, mouseY])

    return (
        <section className="relative z-10 pt-32 pb-48 px-6 md:px-12 max-w-7xl mx-auto overflow-visible">

            {/* Background Glow Beams */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10 overflow-visible">
                <div className="absolute top-[10%] right-[5%] w-[40%] h-[60%] bg-accent-orchid/10 blur-[120px] rounded-full rotate-45 animate-pulse" />
                <div className="absolute bottom-[20%] left-[10%] w-[30%] h-[40%] bg-accent-rose/5 blur-[100px] rounded-full -rotate-12" />
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-20">

                {/* Left Content */}
                <motion.div
                    style={{ x: titleX, y: titleY }}
                    className="flex-1 text-center lg:text-left z-20"
                >
                    <FadeIn delay={0.1}>
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] mb-8 shadow-inner">
                            <Sparkles className="w-4 h-4 text-accent-orchid animate-pulse" />
                            <span className="text-[10px] font-black tracking-[0.2em] uppercase text-foreground-muted">
                                System Version 4.0 // Quantum Floral
                            </span>
                        </div>
                    </FadeIn>

                    <FadeIn delay={0.2}>
                        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-8 leading-[0.85] text-white drop-shadow-2xl">
                            Cultivate <br />
                            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-br from-white via-accent-orchid to-accent-rose bg-[length:200%_auto] animate-gradient-flow filter drop-shadow-[0_10px_10px_rgba(217,70,239,0.3)]">
                                Excellence.
                            </span>
                        </h1>
                    </FadeIn>

                    <FadeIn delay={0.3}>
                        <p className="text-xl md:text-2xl text-foreground-muted mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                            A high-precision operating system for the world's most elite florists.
                            Built with <span className="text-white">mathematical beauty</span> for an industry that demands it.
                        </p>
                    </FadeIn>

                    <FadeIn delay={0.4} className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                        <Link href="/register" className="group relative px-12 py-5 bg-white text-black rounded-full font-black text-xs tracking-[0.2em] uppercase overflow-hidden transition-all hover:scale-105 active:scale-95">
                            <span className="relative z-10 flex items-center gap-3">
                                Launch Environment
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            {/* Button Aura */}
                            <div className="absolute inset-0 bg-gradient-to-r from-accent-orchid/20 via-transparent to-accent-rose/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                        </Link>
                        <Link href="/login" className="px-12 py-5 rounded-full font-black text-xs tracking-[0.2em] uppercase border border-white/10 hover:bg-white/5 transition-all text-white backdrop-blur-md group overflow-hidden relative">
                            <span className="relative z-10">Access Console</span>
                            <div className="absolute inset-0 bg-white/[0.02] translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                        </Link>
                    </FadeIn>
                </motion.div>

                {/* Right Content: Advanced 3D Visualization */}
                <div className="flex-1 w-full max-w-2xl relative perspective-2000">
                    <SpringIn delay={0.5}>
                        <motion.div
                            style={{ rotateX: cardRotateX, rotateY: cardRotateY }}
                            className="relative"
                        >
                            <div className="aspect-[16/10] rounded-[2.5rem] bg-[#050508] border border-white/10 p-2 shadow-[0_0_150px_rgba(217,70,239,0.1)] relative overflow-hidden group">

                                {/* Glass Inner Frame */}
                                <div className="w-full h-full rounded-[2rem] bg-white/[0.01] border border-white/5 overflow-hidden flex flex-col">

                                    {/* Mock OS Header */}
                                    <div className="h-12 border-b border-white/5 flex items-center px-6 gap-3">
                                        <div className="flex gap-1.5">
                                            <div className="w-3 h-3 rounded-full bg-red-500/20 group-hover:bg-red-500/40 transition-colors" />
                                            <div className="w-3 h-3 rounded-full bg-amber-500/20 group-hover:bg-amber-500/40 transition-colors" />
                                            <div className="w-3 h-3 rounded-full bg-emerald-500/20 group-hover:bg-emerald-500/40 transition-colors" />
                                        </div>
                                        <div className="flex-1 flex justify-center">
                                            <div className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black tracking-widest text-white/20 uppercase">Environment: Stable</div>
                                        </div>
                                        <Activity className="w-4 h-4 text-accent-orchid opacity-40 animate-pulse" />
                                    </div>

                                    {/* Mock Dashboard Body */}
                                    <div className="flex-1 p-8 grid grid-cols-12 gap-6">
                                        {/* Sidebar Mock */}
                                        <div className="col-span-3 space-y-6">
                                            <div className="space-y-3">
                                                <div className="w-full h-3 bg-white/10 rounded-full" />
                                                <div className="w-2/3 h-2 bg-white/5 rounded-full" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="aspect-square rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                                                    <Zap className="w-4 h-4 text-accent-orchid" />
                                                </div>
                                                <div className="aspect-square rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                                                    <Database className="w-4 h-4 text-accent-rose" />
                                                </div>
                                            </div>
                                            <div className="h-20 rounded-2xl bg-gradient-to-br from-accent-orchid/10 to-transparent border border-white/5" />
                                        </div>

                                        {/* Main Content Mock */}
                                        <div className="col-span-9 space-y-6">
                                            <div className="h-40 rounded-3xl bg-white/[0.03] border border-white/5 p-6 relative overflow-hidden">
                                                <div className="flex justify-between items-start">
                                                    <div className="space-y-2">
                                                        <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Global Freshness Index</div>
                                                        <div className="text-3xl font-black text-white">99.2%</div>
                                                    </div>
                                                    <BarChart3 className="w-6 h-6 text-accent-orchid" />
                                                </div>
                                                {/* Animated Graph Line Placeholder */}
                                                <div className="absolute bottom-6 left-6 right-6 h-12 flex items-end gap-1">
                                                    {[...Array(20)].map((_, i) => (
                                                        <motion.div
                                                            key={i}
                                                            animate={{ height: [10, 20 + Math.random() * 20, 10] }}
                                                            transition={{ duration: 2 + Math.random(), repeat: Infinity }}
                                                            className="flex-1 bg-accent-orchid/20 rounded-t-sm"
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-6">
                                                <div className="h-24 rounded-3xl border border-white/5 bg-white/[0.02] p-5">
                                                    <Shield className="w-5 h-5 text-emerald-400 mb-3" />
                                                    <div className="w-1/2 h-2 bg-white/10 rounded-full" />
                                                </div>
                                                <div className="h-24 rounded-3xl border border-white/5 bg-white/[0.02] p-5">
                                                    <LayoutDashboard className="w-5 h-5 text-blue-400 mb-3" />
                                                    <div className="w-3/4 h-2 bg-white/10 rounded-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Light Scanning Ray */}
                                <motion.div
                                    animate={{ x: [-500, 1000] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                                    className="absolute top-0 bottom-0 w-32 bg-white/[0.03] -skew-x-12 blur-2xl z-20 pointer-events-none"
                                />

                                {/* Interactive Glowing Orbitals */}
                                <div className="absolute -inset-10 bg-gradient-to-tr from-accent-orchid/5 via-transparent to-accent-rose/5 opacity-50 pointer-events-none" />
                            </div>
                        </motion.div>

                        {/* Visual Depth Flips */}
                        <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-accent-orchid/10 blur-[100px] rounded-full pointer-events-none" />
                        <div className="absolute -top-10 -left-10 w-48 h-48 bg-accent-rose/5 blur-[80px] rounded-full pointer-events-none" />
                    </SpringIn>
                </div>
            </div>
        </section>
    )
}
