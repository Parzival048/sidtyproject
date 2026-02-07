'use client'

import { motion } from 'framer-motion'
import { FadeIn, SpringIn } from './Animations'

export default function AboutSection() {
    return (
        <section className="relative z-10 py-32 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
            <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                {/* Left: Atmospheric Title */}
                <div className="flex-1">
                    <FadeIn delay={0.1}>
                        <h2 className="text-sm font-bold tracking-[0.3em] uppercase text-accent-orchid mb-6">Our Philosophy</h2>
                        <p className="text-4xl md:text-6xl font-black text-white leading-[0.9] tracking-tighter mb-8">
                            The Intersection of <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-orchid to-accent-rose">Biology & Technology.</span>
                        </p>
                    </FadeIn>

                    <div className="w-24 h-1 bg-gradient-to-r from-accent-orchid to-transparent mb-12" />

                    <FadeIn delay={0.2}>
                        <div className="space-y-6 text-lg text-foreground-muted font-medium leading-relaxed max-w-xl">
                            <p>
                                We believe that the beauty of a flower bouquet is unmatched, but the complexity of managing a floral empire shouldn't be.
                            </p>
                            <p>
                                Bloom & Petal was born from a simple observation: florists spend more time on spreadsheets than on stems. We built a system that bridges that gap, using high-precision data to protect low-latency nature.
                            </p>
                        </div>
                    </FadeIn>
                </div>

                {/* Right: Modern Typography/Visuals */}
                <div className="flex-1 grid grid-cols-2 gap-4">
                    <SpringIn delay={0.3} className="aspect-square glass-card p-8 flex flex-col justify-center gap-4 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl group-hover:opacity-20 transition-opacity">01</div>
                        <h4 className="text-xl font-bold text-white uppercase tracking-wider">Perishable Precision</h4>
                        <p className="text-xs text-foreground-muted uppercase tracking-widest font-bold">Latency Matters</p>
                    </SpringIn>
                    <SpringIn delay={0.4} className="aspect-square glass-card p-8 flex flex-col justify-center gap-4 mt-8 relative overflow-hidden group border-accent-orchid/20">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl group-hover:opacity-20 transition-opacity">02</div>
                        <h4 className="text-xl font-bold text-accent-orchid uppercase tracking-wider">Visual Harmony</h4>
                        <p className="text-xs text-foreground-muted uppercase tracking-widest font-bold">Art Defined</p>
                    </SpringIn>
                    <SpringIn delay={0.5} className="aspect-square glass-card p-8 flex flex-col justify-center gap-4 -mt-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl group-hover:opacity-20 transition-opacity">03</div>
                        <h4 className="text-xl font-bold text-white uppercase tracking-wider">Floral Intelligence</h4>
                        <p className="text-xs text-foreground-muted uppercase tracking-widest font-bold">Future Ready</p>
                    </SpringIn>
                    <SpringIn delay={0.6} className="aspect-square glass-card p-8 flex flex-col justify-center gap-4 relative overflow-hidden group border-accent-rose/20">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl group-hover:opacity-20 transition-opacity">04</div>
                        <h4 className="text-xl font-bold text-accent-rose uppercase tracking-wider">Secure Growth</h4>
                        <p className="text-xs text-foreground-muted uppercase tracking-widest font-bold">Scale Proof</p>
                    </SpringIn>
                </div>
            </div>
        </section>
    )
}
