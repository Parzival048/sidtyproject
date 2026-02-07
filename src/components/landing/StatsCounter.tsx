'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

const stats = [
    { label: 'Bouquets Crafted', value: '142k+', growth: '+12%' },
    { label: 'Uptime Reliability', value: '99.9%', growth: 'Stable' },
    { label: 'Active Florists', value: '2.4k', growth: '+5.2%' },
    { label: 'Avg Freshness (Hrs)', value: '< 18', growth: '-4.1%' },
]

export default function StatsCounter() {
    const containerRef = useRef(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"]
    })

    const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
    const scale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.8, 1, 1, 0.8])

    return (
        <section ref={containerRef} className="relative z-10 py-24 px-6 md:px-12 max-w-7xl mx-auto border-y border-white/[0.05]">
            <motion.div
                style={{ opacity, scale }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center"
            >
                {stats.map((stat, idx) => (
                    <div key={idx} className="relative group">
                        <h4 className="text-sm font-bold tracking-[0.2em] uppercase text-foreground-muted mb-4">{stat.label}</h4>
                        <div className="relative inline-block">
                            <span className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter block mb-2">
                                {stat.value}
                            </span>
                            <div className="absolute -right-12 top-0 text-xs font-black px-2 py-1 rounded bg-white/5 border border-white/10 text-accent-orchid scale-0 group-hover:scale-100 transition-transform origin-left">
                                {stat.growth}
                            </div>
                        </div>
                        {/* Visual Underline */}
                        <div className="w-12 h-[2px] bg-gradient-to-r from-accent-orchid to-transparent mx-auto mt-4 opacity-40 group-hover:w-full transition-all duration-500" />
                    </div>
                ))}
            </motion.div>
        </section>
    )
}
