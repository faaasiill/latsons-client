import React, { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import {
    Zap,
    Smartphone,
    CheckCircle,
    DollarSign,
    Clock,
    Users,
    MessageCircle,
    Shield,
    LocationEditIcon,
    MapPin,
} from "lucide-react";

const AboutUs = () => {
    const containerRef = useRef(null);
    const heroRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
    const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

    return (
        <div
            ref={containerRef}
            className="bg-black text-white overflow-hidden font-sans antialiased"
        >
            {/* Hero Section */}
            <motion.section
                ref={heroRef}
                className="h-screen flex items-center justify-center px-4 relative overflow-hidden"
                style={{ opacity: heroOpacity, scale: heroScale }}
            >
                <div className="relative max-w-6xl mx-auto text-center z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 1,
                            ease: [0.6, 0.05, 0.01, 0.9],
                        }}
                    >
                        <motion.h1
                            className="text-white font-bold tracking-tighter text-7xl md:text-9xl lg:text-[180px] mb-4 leading-none"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                duration: 1.2,
                                ease: [0.6, 0.05, 0.01, 0.9],
                            }}
                        >
                            LATSONS
                        </motion.h1>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 1 }}
                        >
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 font-light tracking-tight text-5xl md:text-7xl lg:text-8xl">
                                ORIGINALS
                            </span>
                        </motion.div>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6, duration: 1 }}
                            className="text-gray-600 text-xl md:text-2xl lg:text-3xl mt-12 font-light tracking-wide"
                        >
                            Premium made accessible
                        </motion.p>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ delay: 1.5, duration: 1 }}
                    className="absolute bottom-12 left-1/2 transform -translate-x-1/2 z-10"
                >
                    <motion.div
                        animate={{ y: [0, 12, 0] }}
                        transition={{
                            repeat: Infinity,
                            duration: 2.5,
                            ease: "easeInOut",
                        }}
                        className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2"
                    >
                        <motion.div
                            className="w-1.5 h-3 bg-white rounded-full"
                            animate={{ opacity: [1, 0.3, 1] }}
                            transition={{
                                repeat: Infinity,
                                duration: 2.5,
                                ease: "easeInOut",
                            }}
                        />
                    </motion.div>
                </motion.div>
            </motion.section>

            {/* Story Section */}
            <section className="py-40 px-4 relative">
                <div className="max-w-6xl mx-auto">
                    <FadeInWhenVisible>
                        <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-center mb-24 tracking-tighter leading-none">
                            It started with
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                one belief.
                            </span>
                        </h2>
                    </FadeInWhenVisible>

                    <FadeInWhenVisible delay={0.2}>
                        <motion.div
                            className="border border-white/10 p-16 md:p-20 rounded-3xl relative overflow-hidden group cursor-pointer"
                            whileHover={{
                                borderColor: "rgba(255, 255, 255, 0.3)",
                                scale: 1.01,
                            }}
                            transition={{ duration: 0.4 }}
                        >
                            <div className="relative z-10">
                                <motion.p
                                    className="text-4xl md:text-5xl lg:text-6xl font-semibold text-white mb-12 leading-tight tracking-tight"
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6 }}
                                >
                                    People deserve premium products without
                                    paying premium prices.
                                </motion.p>
                                <motion.div
                                    className="h-px w-full bg-white/10 my-12"
                                    initial={{ scaleX: 0 }}
                                    whileInView={{ scaleX: 1 }}
                                    transition={{ duration: 0.8, delay: 0.3 }}
                                />
                                <motion.p
                                    className="text-2xl md:text-3xl text-gray-400 leading-relaxed font-light"
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    transition={{ duration: 0.6, delay: 0.4 }}
                                >
                                    From a small shop in Wayanad in 2010 to
                                    Kerala's leading supplier of original mobile
                                    accessories and certified used iPhones.
                                </motion.p>
                            </div>
                        </motion.div>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-32 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <StatCard
                            number="15"
                            suffix=""
                            label="Years of Excellence"
                            delay={0}
                        />
                        <StatCard
                            number="5"
                            suffix=""
                            label="Major Cities"
                            delay={0.1}
                        />
                        <StatCard
                            number="1000"
                            suffix="+"
                            label="Happy Customers"
                            delay={0.2}
                        />
                    </div>
                </div>
            </section>

            {/* Locations Grid */}
            <section className="py-32 px-4 relative overflow-hidden">
                <div className="max-w-7xl mx-auto relative z-10">
                    <FadeInWhenVisible>
                        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-center mb-20 tracking-tighter">
                            Coast to coast.
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                Kerala to Dubai.
                            </span>
                        </h2>
                    </FadeInWhenVisible>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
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
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-6xl mx-auto">
                    <FadeInWhenVisible>
                        <h2 className="text-6xl md:text-7xl font-bold text-center mb-24 tracking-tighter">
                            Everything you need.
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                All in one place.
                            </span>
                        </h2>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-2 gap-8">
                        <ProductCard
                            title="Original Accessories"
                            description="100% authentic mobile accessories from Apple, Samsung, Realme, Vivo, Oppo, Xiaomi, Nothing, OnePlus, and more. Original chargers, cables, and adapters you can trust."
                            icon={Zap}
                            delay={0}
                        />
                        <ProductCard
                            title="Premium Used iPhones"
                            description="Carefully inspected, certified iPhones. Every device passes rigorous IMEI checks, battery health tests, and complete functionality verification."
                            icon={Smartphone}
                            delay={0.1}
                        />
                    </div>

                    {/* Brands Showcase */}
                    <FadeInWhenVisible delay={0.3}>
                        <motion.div
                            className="mt-20 p-12 border border-white/10 rounded-3xl"
                            whileHover={{
                                borderColor: "rgba(255, 255, 255, 0.3)",
                            }}
                        >
                            <p className="text-center text-gray-500 mb-8 text-lg uppercase tracking-wider">
                                Authorized dealer for
                            </p>
                            <div className="flex flex-wrap justify-center gap-8 items-center">
                                {[
                                    "Apple",
                                    "Samsung",
                                    "Realme",
                                    "Vivo",
                                    "Oppo",
                                    "Xiaomi",
                                    "Nothing",
                                    "OnePlus",
                                ].map((brand, i) => (
                                    <motion.div
                                        key={brand}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        whileHover={{ scale: 1.1, y: -5 }}
                                        className="text-2xl font-semibold text-gray-600 hover:text-white transition-colors cursor-pointer"
                                    >
                                        {brand}
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Trust Section */}
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <FadeInWhenVisible>
                        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tighter">
                            Why people trust us
                        </h2>
                        <p className="text-xl md:text-2xl text-gray-500 mb-20 font-light">
                            15 years of delivering excellence
                        </p>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-3 gap-6 mt-20">
                        {[
                            {
                                title: "Authentic",
                                desc: "100% original products only",
                                icon: CheckCircle,
                            },
                            {
                                title: "Affordable",
                                desc: "Unmatched pricing in Kerala",
                                icon: DollarSign,
                            },
                            {
                                title: "Reliable",
                                desc: "Fast delivery, every time",
                                icon: Clock,
                            },
                            {
                                title: "Trusted",
                                desc: "Thousands of happy customers",
                                icon: Users,
                            },
                            {
                                title: "Friendly",
                                desc: "Human-first service",
                                icon: MessageCircle,
                            },
                            {
                                title: "Protected",
                                desc: "6-month warranty included",
                                icon: Shield,
                            },
                        ].map((item, index) => (
                            <TrustCard
                                key={index}
                                title={item.title}
                                desc={item.desc}
                                icon={item.icon}
                                index={index}
                            />
                        ))}
                    </div>

                    <FadeInWhenVisible delay={0.8}>
                        <motion.div
                            className="mt-20 p-8 border border-white/10 rounded-3xl"
                            whileHover={{
                                scale: 1.01,
                                borderColor: "rgba(255, 255, 255, 0.3)",
                            }}
                        >
                            <p className="text-xl md:text-2xl text-gray-400 italic font-light">
                                "Trust is something we work for every day — and
                                that's what keeps us growing."
                            </p>
                        </motion.div>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Mission */}
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <FadeInWhenVisible>
                        <p className="text-sm md:text-base text-gray-600 uppercase tracking-widest mb-8">
                            Our Mission
                        </p>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight mb-12">
                            To make premium accessories and used iPhones
                            accessible to{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                everyone in Kerala.
                            </span>
                        </h2>
                        <p className="text-2xl md:text-3xl text-gray-500 font-light">
                            Quality shouldn't be expensive.
                        </p>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Footer CTA */}
            <section className="py-40 px-4 text-center relative overflow-hidden border-t border-white/10">
                <div className="relative z-10">
                    <FadeInWhenVisible>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 tracking-tight">
                            This is just the{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                beginning
                            </span>
                        </h2>
                        <p className="text-xl md:text-2xl text-gray-500 max-w-3xl mx-auto leading-relaxed font-light mb-12">
                            From a small shop to a statewide supplier. We're
                            committed to bringing better products, better
                            service, and better value.
                        </p>
                    </FadeInWhenVisible>

                    <FadeInWhenVisible delay={0.2}>
                        <div className="inline-flex flex-col items-center gap-8">
                            <div className="h-px w-32 bg-white/20" />
                            <div className="text-3xl md:text-4xl font-bold tracking-tight">
                                LATSONS ORIGINALS
                            </div>
                            <p className="text-gray-600 text-lg">
                                Premium made accessible
                            </p>
                        </div>
                    </FadeInWhenVisible>
                </div>
            </section>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ number, suffix = "", label, delay }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const [count, setCount] = React.useState(0);

    React.useEffect(() => {
        if (isInView) {
            const target = parseInt(number);
            const duration = 2000;
            const steps = 60;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    setCount(target);
                    clearInterval(timer);
                } else {
                    setCount(Math.floor(current));
                }
            }, duration / steps);

            return () => clearInterval(timer);
        }
    }, [isInView, number]);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay, ease: [0.6, 0.05, 0.01, 0.9] }}
            whileHover={{ y: -12, scale: 1.02 }}
            className="group text-center p-12 border border-white/10 rounded-2xl hover:border-white/30 transition-all duration-300 cursor-pointer relative overflow-hidden"
        >
            <div className="relative z-10">
                <h3 className="text-6xl md:text-7xl font-bold text-white mb-4">
                    {count}
                    {suffix}
                </h3>
                <p className="text-xl text-gray-500 font-light">{label}</p>
            </div>
        </motion.div>
    );
};

// Location Card Component
const LocationCard = ({ location, index }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{
                duration: 0.8,
                delay: index * 0.1,
                ease: [0.6, 0.05, 0.01, 0.9],
            }}
            whileHover={{ scale: 1.05, y: -12, transition: { duration: 0.3 } }}
            className="group relative overflow-hidden cursor-pointer"
        >
            <div className="relative p-12 md:p-16 rounded-3xl hover:border-white/30 transition-all duration-500 h-full flex items-center justify-center">
                <h3 className="text-2xl md:text-2xl font-medium flex tracking-tighter text-center">
                    <MapPin className="mt-1.5" /> {location}
                </h3>
            </div>
        </motion.div>
    );
};

// Product Card Component
const ProductCard = ({ title, description, icon: Icon, delay }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const [isHovered, setIsHovered] = React.useState(false);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay, ease: [0.6, 0.05, 0.01, 0.9] }}
            whileHover={{ y: -12, scale: 1.01, transition: { duration: 0.3 } }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="group relative overflow-hidden cursor-pointer"
        >
            <div className="relative border border-white/10 p-12 md:p-16 rounded-3xl hover:border-white/30 transition-all duration-500 h-full">
                <motion.div
                    animate={{
                        scale: isHovered ? 1.1 : 1,
                        rotate: isHovered ? 5 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="mb-6"
                >
                    <Icon size={48} strokeWidth={1.5} className="text-white" />
                </motion.div>
                <h3 className="text-3xl md:text-4xl font-bold mb-6 tracking-tight">
                    {title}
                </h3>
                <p className="text-lg md:text-xl text-gray-400 leading-relaxed font-light">
                    {description}
                </p>

                <motion.div
                    className="mt-8 inline-flex items-center gap-2 text-white font-medium"
                    animate={{ x: isHovered ? 5 : 0 }}
                    transition={{ duration: 0.3 }}
                >
                    Learn more <span>→</span>
                </motion.div>
            </div>
        </motion.div>
    );
};

// Trust Card Component
const TrustCard = ({ title, desc, icon: Icon, index }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });
    const [isHovered, setIsHovered] = React.useState(false);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{
                duration: 0.6,
                delay: index * 0.1,
                ease: [0.6, 0.05, 0.01, 0.9],
            }}
            whileHover={{ y: -8, scale: 1.02 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="group border border-white/10 p-8 rounded-3xl hover:border-white/30 transition-all duration-300 cursor-pointer relative overflow-hidden"
        >
            <div className="relative z-10">
                <motion.div
                    animate={{
                        scale: isHovered ? 1.15 : 1,
                        rotate: isHovered ? 5 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="mb-4"
                >
                    <Icon size={32} strokeWidth={1.5} className="text-white" />
                </motion.div>
                <h4 className="text-2xl font-bold mb-3 tracking-tight">
                    {title}
                </h4>
                <p className="text-gray-500 font-light">{desc}</p>
            </div>
        </motion.div>
    );
};

// Fade In When Visible Component
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay, ease: [0.6, 0.05, 0.01, 0.9] }}
        >
            {children}
        </motion.div>
    );
};

export default AboutUs;
