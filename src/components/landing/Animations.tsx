'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

export const FadeIn = ({ children, delay = 0, className = '' }: { children: ReactNode, delay?: number, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{
            duration: 0.8,
            delay,
            type: "spring",
            stiffness: 100,
            damping: 20
        }}
        className={className}
    >
        {children}
    </motion.div>
)

export const SpringIn = ({ children, delay = 0, className = '' }: { children: ReactNode, delay?: number, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
            delay
        }}
        className={className}
    >
        {children}
    </motion.div>
)

export const PerspectiveHover = ({ children, className = '' }: { children: ReactNode, className?: string }) => (
    <motion.div
        whileHover={{ rotateY: -8, rotateX: 5, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 150, damping: 20 }}
        style={{ transformStyle: "preserve-3d" }}
        className={className}
    >
        {children}
    </motion.div>
)

export const StaggerContainer = ({ children, className = '', delay = 0 }: { children: ReactNode, className?: string, delay?: number }) => (
    <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{
            hidden: {},
            visible: {
                transition: {
                    staggerChildren: 0.1,
                    delayChildren: delay
                }
            }
        }}
        className={className}
    >
        {children}
    </motion.div>
)
