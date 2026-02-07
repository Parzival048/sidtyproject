'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'

interface Particle {
    id: number
    opacity: number
    x: string
    y: string
    scale: number
    duration: number
}

export default function DecorativeElements() {
    const { scrollYProgress } = useScroll()
    const [particles, setParticles] = useState<Particle[]>([])

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -200])
    const y2 = useTransform(scrollYProgress, [0, 1], [0, -400])
    const rotate = useTransform(scrollYProgress, [0, 1], [0, 45])
    const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"])

    useEffect(() => {
        const newParticles = [...Array(20)].map((_, i) => ({
            id: i,
            opacity: Math.random() * 0.5,
            x: Math.random() * 100 + "%",
            y: Math.random() * 100 + "%",
            scale: Math.random() * 0.5 + 0.5,
            duration: 10 + Math.random() * 20
        }))
        setParticles(newParticles)
    }, [])

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            {/* Premium Background Image */}
            <div className="absolute inset-0 z-[-1] opacity-50 mix-blend-screen filter saturate-[1.2] contrast-[1.1]">
                <motion.div
                    style={{ y: imgY }}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1566800047065-2489620d049c?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center"
                />
                {/* Masking Gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background opacity-60" />
            </div>

            {/* Light Beams */}
            <div className="absolute inset-0 pointer-events-none z-[-1] overflow-hidden">
                <div className="absolute -top-1/4 left-1/4 w-[1px] h-[150%] bg-gradient-to-b from-transparent via-white/10 to-transparent rotate-[30deg] blur-[2px]" />
                <div className="absolute -top-1/4 left-1/3 w-[1px] h-[150%] bg-gradient-to-b from-transparent via-white/5 to-transparent rotate-[30deg] blur-[1px]" />
                <div className="absolute -top-1/4 right-1/4 w-[1px] h-[150%] bg-gradient-to-b from-transparent via-white/10 to-transparent rotate-[30deg] blur-[2px]" />
            </div>

            {/* Particle System */}
            <div className="absolute inset-0 z-0">
                {particles.map((p) => (
                    <motion.div
                        key={p.id}
                        initial={{
                            opacity: p.opacity,
                            x: p.x,
                            y: p.y,
                            scale: p.scale
                        }}
                        animate={{
                            y: [null, "-20%"],
                            opacity: [null, 0]
                        }}
                        transition={{
                            duration: p.duration,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                        className="absolute w-1 h-1 bg-white rounded-full blur-[1px]"
                    />
                ))}
            </div>

            {/* Liquid Orbs */}
            <motion.div
                style={{ y: y1, rotate }}
                className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] bg-purple-600/10 blur-[120px] rounded-full"
            />
            <motion.div
                style={{ y: y2, rotate: -rotate }}
                className="absolute top-[30%] -right-[10%] w-[40vw] h-[40vw] bg-pink-600/5 blur-[120px] rounded-full"
            />

            {/* Fine Lines */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

            {/* Gradient Vignette */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        </div>
    )
}
