'use client'

import { motion } from 'framer-motion'
import { Flower2, ShieldCheck, Zap, BarChart3, Globe, Sparkles } from 'lucide-react'
import { FadeIn, SpringIn, PerspectiveHover } from './Animations'

const features = [
    {
        title: 'Precision Inventory',
        description: 'AI-driven stock tracking that predicts seasonal demand before it happens.',
        icon: Zap,
        color: 'from-accent-orchid to-purple-500',
        size: 'lg'
    },
    {
        title: 'Global Logistics',
        description: 'Seamless delivery routing optimized for freshness and speed.',
        icon: Globe,
        color: 'from-blue-500 to-cyan-400',
        size: 'md'
    },
    {
        title: 'Enterprise Security',
        description: 'Bank-grade encryption for every transaction and customer record.',
        icon: ShieldCheck,
        color: 'from-emerald-500 to-teal-400',
        size: 'md'
    },
    {
        title: 'Visual Analytics',
        description: 'Bespoke reporting suite designed to turn data into floral poetry.',
        icon: BarChart3,
        color: 'from-orange-500 to-rose-500',
        size: 'lg'
    },
]

export default function BentoGrid() {
    return (
        <section className="relative z-10 py-32 px-6 md:px-12 max-w-7xl mx-auto">
            <FadeIn className="text-center mb-20">
                <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-accent-orchid mb-4">The Infrastructure</h2>
                <p className="text-4xl md:text-5xl font-black text-white tracking-tight">Built for the <span className="text-foreground-muted">Art of Flowing</span></p>
            </FadeIn>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                {features.map((feature, idx) => (
                    <div
                        key={idx}
                        className={`${feature.size === 'lg' ? 'md:col-span-3' : 'md:col-span-2'} relative group`}
                    >
                        <SpringIn delay={idx * 0.1}>
                            <PerspectiveHover>
                                <div className="glass-card p-8 h-full min-h-[300px] flex flex-col justify-between overflow-hidden relative group-hover:border-white/20 transition-all">
                                    {/* Decorative Background Icon */}
                                    <feature.icon className="absolute -right-8 -bottom-8 w-40 h-40 text-white/[0.02] -rotate-12 group-hover:text-white/[0.04] transition-colors" />

                                    <div>
                                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg shadow-black/20`}>
                                            <feature.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">{feature.title}</h3>
                                        <p className="text-foreground-muted leading-relaxed font-medium">
                                            {feature.description}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 group-hover:text-white transition-colors">
                                        Explorer Feature <ArrowRight className="w-4 h-4" />
                                    </div>

                                    {/* Liquid Glow */}
                                    <div className={`absolute -inset-20 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 blur-[80px] transition-opacity pointer-events-none`} />
                                </div>
                            </PerspectiveHover>
                        </SpringIn>
                    </div>
                ))}
            </div>
        </section>
    )
}

function ArrowRight({ className }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
    )
}
