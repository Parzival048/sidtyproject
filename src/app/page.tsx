'use client'

import HeroSection from '@/components/landing/HeroSection'
import AboutSection from '@/components/landing/AboutSection'
import BentoGrid from '@/components/landing/BentoGrid'
import StatsCounter from '@/components/landing/StatsCounter'
import DecorativeElements from '@/components/landing/DecorativeElements'
import { motion, useScroll, useSpring } from 'framer-motion'
import Link from 'next/link'
import { Flower2 } from 'lucide-react'

export default function LandingPage() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-accent-orchid/30 overflow-x-hidden relative">
      <DecorativeElements />

      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent-orchid to-accent-rose origin-left z-[100]"
        style={{ scaleX }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-6 transition-all duration-500 backdrop-blur-xl border-b border-white/[0.03] bg-background/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-orchid to-accent-rose flex items-center justify-center shadow-lg shadow-accent-orchid/20 group-hover:rotate-12 transition-transform duration-500">
              <Flower2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-white group-hover:text-accent-orchid transition-colors">Bloom & Petal</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/login" className="text-sm font-bold tracking-widest uppercase text-foreground-muted hover:text-white transition-colors hidden sm:block">
              Logistics
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm font-bold tracking-widest uppercase text-foreground-muted hover:text-white transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="px-6 py-2.5 bg-white text-black text-xs font-black tracking-[0.15em] uppercase rounded-full hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5">
                Onboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <HeroSection />
        <AboutSection />
        <StatsCounter />
        <BentoGrid />

        {/* Closing CTA */}
        <section className="relative z-10 px-6 py-40 md:px-12 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="glass-card p-20 border-white/[0.05] relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-accent-orchid/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight tracking-tighter">
              The platform that <br />
              <span className="text-accent-orchid">understands</span> floral.
            </h2>
            <p className="text-xl text-foreground-muted mb-12 max-w-2xl mx-auto font-medium">
              Join 2,000+ florists worldwide who transformed their operations from manual chaos to visual harmony.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 px-10 py-5 bg-white text-black rounded-full font-black tracking-widest uppercase text-sm hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/10">
              Get Started Now
            </Link>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-20 border-t border-white/[0.03] bg-background">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-3 opacity-60">
            <Flower2 className="w-5 h-5 text-accent-orchid" />
            <span className="font-black text-lg tracking-tight text-white uppercase">Bloom & Petal</span>
          </div>
          <div className="flex gap-12 text-[10px] font-black tracking-[0.2em] uppercase text-foreground-muted">
            <Link href="#" className="hover:text-white transition-colors">Protocol</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms</Link>
            <Link href="#" className="hover:text-white transition-colors">Contact</Link>
            <Link href="#" className="hover:text-white transition-colors">India (HQ)</Link>
          </div>
          <p className="text-[10px] font-bold text-foreground-muted/40 uppercase tracking-[0.1em]">
            2026 Bloom & Petal OS. Designed in Mumbai.
          </p>
        </div>
      </footer>
    </div>
  )
}
