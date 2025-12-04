import React, { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";

const AboutUs = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);

    return (
        <div ref={containerRef} className="bg-black text-white overflow-hidden">
            {/* Hero Section */}
            <motion.section
                style={{ opacity, scale }}
                className="min-h-screen flex items-center justify-center px-6 relative"
            >
                <div className="max-w-4xl mx-auto text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="text-6xl md:text-8xl font-bold mb-6 tracking-tight"
                    >
                        LATSONS
                        <br />
                        ORIGINALS
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 1,
                            delay: 0.3,
                            ease: "easeOut",
                        }}
                        className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
                    >
                        Premium made accessible. From a small shop in Wayanad to
                        Kerala's trusted name in original mobile accessories.
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5, duration: 1 }}
                    className="absolute bottom-12 left-1/2 transform -translate-x-1/2"
                >
                    <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex justify-center">
                        <motion.div
                            animate={{ y: [0, 12, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="w-1.5 h-1.5 bg-white rounded-full mt-2"
                        />
                    </div>
                </motion.div>
            </motion.section>

            {/* Story Section */}
            <Section title="Our Story" delay={0}>
                <p className="text-xl md:text-2xl text-gray-300 leading-relaxed mb-8">
                    LATSONS ORIGINALS didn't start as a big business — it began
                    in 2010 as a small local store in Wayanad with one simple
                    belief:
                </p>
                <p className="text-2xl md:text-4xl font-semibold mb-8 text-white">
                    People deserve premium products without paying premium
                    prices.
                </p>
                <p className="text-xl md:text-2xl text-gray-300 leading-relaxed">
                    Over the years, with trust, hard work, and loyal customers,
                    that small store has grown into one of Kerala's leading
                    wholesale and retail suppliers of Original Mobile
                    Accessories and Certified Premium used iPhones.
                </p>
            </Section>

            {/* Locations Grid */}
            <section className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <AnimatedText
                        text="Expanding Across Kerala & Beyond"
                        className="text-4xl md:text-6xl font-bold text-center mb-20"
                    />

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            "Malappuram",
                            "Calicut",
                            "Wayanad",
                            "Ernakulam",
                            "Dubai",
                        ].map((location, index) => (
                            <LocationCard
                                key={location}
                                location={location}
                                index={index}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* What We Do */}
            <Section title="What We Do" delay={0.2}>
                <p className="text-xl md:text-2xl text-gray-300 leading-relaxed mb-12">
                    We bring together leading global brands such as{" "}
                    <span className="text-white font-semibold">
                        Apple, Samsung, Realme, Vivo, Oppo, Xiaomi, Nothing,
                        OnePlus
                    </span>
                    , and many more under one roof.
                </p>
                <div className="grid md:grid-cols-2 gap-8">
                    <FeatureCard
                        title="Original Accessories"
                        description="100% authentic mobile accessories from all major brands. Whether you're a retail shop, reseller, or individual buyer."
                    />
                    <FeatureCard
                        title="Premium Used iPhones"
                        description="Carefully checked and handpicked devices. Best performance, quality, and value guaranteed."
                    />
                </div>
            </Section>

            {/* Trust Section */}
            <section className="py-32 px-6 bg-gradient-to-b from-black to-gray-900">
                <div className="max-w-5xl mx-auto text-center">
                    <AnimatedText
                        text="15 Years of Trust"
                        className="text-5xl md:text-7xl font-bold mb-12"
                    />

                    <div className="grid md:grid-cols-2 gap-6 mt-16">
                        {[
                            "Original & branded products only",
                            "Unmatched wholesale pricing",
                            "Fast & reliable delivery",
                            "Large client network",
                            "Friendly, human-first service",
                        ].map((item, index) => (
                            <TrustItem key={index} text={item} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Mission */}
            <Section title="Our Mission" delay={0.1}>
                <p className="text-3xl md:text-5xl font-semibold text-white leading-tight">
                    To make premium accessories and used iPhones accessible to
                    everyone in Kerala.
                </p>
                <p className="text-2xl md:text-3xl text-gray-400 mt-8">
                    Quality shouldn't be expensive — and we're here to prove
                    that.
                </p>
            </Section>

            {/* Footer CTA */}
            <section className="py-40 px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                >
                    <h2 className="text-4xl md:text-6xl font-bold mb-6">
                        Looking Ahead
                    </h2>
                    <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
                        From a small shop to a statewide supplier, our journey
                        is still just beginning. We're committed to bringing
                        better products, better service, and better value to
                        every customer who chooses us.
                    </p>
                </motion.div>
            </section>
        </div>
    );
};

// Reusable Section Component
const Section = ({ title, children, delay = 0 }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <section ref={ref} className="py-32 px-6">
            <div className="max-w-5xl mx-auto">
                <motion.h2
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, delay }}
                    className="text-4xl md:text-6xl font-bold mb-16"
                >
                    {title}
                </motion.h2>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, delay: delay + 0.2 }}
                >
                    {children}
                </motion.div>
            </div>
        </section>
    );
};

// Location Card Component
const LocationCard = ({ location, index }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            className="bg-gray-900 p-8 rounded-2xl text-center cursor-pointer border border-gray-800 hover:border-gray-600 transition-colors"
        >
            <h3 className="text-2xl font-semibold">{location}</h3>
        </motion.div>
    );
};

// Feature Card Component
const FeatureCard = ({ title, description }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="bg-gray-900 p-8 rounded-3xl border border-gray-800"
        >
            <h3 className="text-2xl md:text-3xl font-bold mb-4">{title}</h3>
            <p className="text-lg text-gray-400 leading-relaxed">
                {description}
            </p>
        </motion.div>
    );
};

// Trust Item Component
const TrustItem = ({ text, index }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="flex items-center gap-4 bg-gray-900 p-6 rounded-2xl border border-gray-800"
        >
            <div className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
            <p className="text-lg text-gray-300">{text}</p>
        </motion.div>
    );
};

// Animated Text Component
const AnimatedText = ({ text, className }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <motion.h2
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className={className}
        >
            {text}
        </motion.h2>
    );
};

export default AboutUs;
