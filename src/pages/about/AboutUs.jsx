import React, { useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Zap,
    Cable,
    Plug,
    Smartphone,
    CheckCircle,
    ShieldCheck,
    Layers,
    DollarSign,
    MessageCircle,
    Package,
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
                            Powering Everyday Connections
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

            {/* Our Story Section */}
            <section className="py-40 px-4 relative">
                <div className="max-w-6xl mx-auto">
                    <FadeInWhenVisible>
                        <p className="text-center text-sm md:text-base text-gray-500 uppercase tracking-widest mb-6">
                            Our Story
                        </p>
                        <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-center mb-24 tracking-tighter leading-none">
                            Built for
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                everyday power.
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
                                    Latsons Originals is our dedicated mobile
                                    accessories brand built around reliable
                                    everyday charging.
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
                                    We focus on essential charging adapters, USB
                                    cables, Type-C cables, and everyday mobile
                                    accessories crafted to keep your devices
                                    connected with dependable quality and fair
                                    value.
                                </motion.p>
                            </div>
                        </motion.div>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* What We Offer */}
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-6xl mx-auto">
                    <FadeInWhenVisible>
                        <p className="text-center text-sm md:text-base text-gray-500 uppercase tracking-widest mb-6">
                            What We Offer
                        </p>
                        <h2 className="text-6xl md:text-7xl font-bold text-center mb-24 tracking-tighter">
                            Everything you need.
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                Powering every device.
                            </span>
                        </h2>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-2 gap-8">
                        <ProductCard
                            title="Charging Adapters"
                            description="Reliable wall and fast-charging adapters designed to deliver steady, dependable power for your daily devices."
                            icon={Zap}
                            delay={0}
                        />
                        <ProductCard
                            title="USB Cables"
                            description="Durable USB-A to Type-C cables built for everyday charging and smooth, consistent connectivity."
                            icon={Cable}
                            delay={0.1}
                        />
                        <ProductCard
                            title="Type-C Cables"
                            description="High-performance Type-C to Type-C and fast-charging cables engineered for modern smartphones and adapters."
                            icon={Plug}
                            delay={0.2}
                        />
                        <ProductCard
                            title="Mobile Accessories"
                            description="Practical everyday mobile accessories crafted under the Latsons Originals brand for lasting convenience."
                            icon={Smartphone}
                            delay={0.3}
                        />
                    </div>
                </div>
            </section>

            {/* Our Commitment */}
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <FadeInWhenVisible>
                        <p className="text-sm md:text-base text-gray-500 uppercase tracking-widest mb-6">
                            Our Commitment
                        </p>
                        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tighter">
                            Built on quality and trust
                        </h2>
                        <p className="text-xl md:text-2xl text-gray-500 mb-20 font-light">
                            Every product is backed by our focus on everyday
                            dependability
                        </p>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-2 gap-6 mt-20">
                        {[
                            {
                                title: "Product Quality",
                                desc: "Consistent build standards and carefully chosen materials for lasting daily use.",
                                icon: CheckCircle,
                            },
                            {
                                title: "Reliability",
                                desc: "Dependable charging performance you can rely on at home, work, or on the move.",
                                icon: ShieldCheck,
                            },
                            {
                                title: "Compatibility",
                                desc: "Designed to work smoothly across a wide range of smartphones and USB-powered devices.",
                                icon: Cable,
                            },
                            {
                                title: "Customer Satisfaction",
                                desc: "Clear product guidance and responsive support from enquiry to delivery.",
                                icon: MessageCircle,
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
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-40 px-4 relative overflow-hidden">
                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <FadeInWhenVisible>
                        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tighter">
                            Why choose us
                        </h2>
                        <p className="text-xl md:text-2xl text-gray-500 mb-20 font-light">
                            Focused on what matters for everyday charging
                        </p>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
                        {[
                            {
                                title: "Quality",
                                desc: "Dependable accessories built for daily charging performance.",
                                icon: CheckCircle,
                            },
                            {
                                title: "Product Range",
                                desc: "Adapters, USB-A to Type-C, Type-C to Type-C, and fast charging cables.",
                                icon: Layers,
                            },
                            {
                                title: "Customer Support",
                                desc: "Helpful assistance for retail orders, product info, and dealer enquiries.",
                                icon: Package,
                            },
                            {
                                title: "Value",
                                desc: "Accessible pricing designed for everyday users and bulk buyers alike.",
                                icon: DollarSign,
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
                                "Reliable charging accessories start with a
                                commitment to quality, compatibility, and
                                everyday value."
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
                            To provide reliable and{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                accessible mobile accessories.
                            </span>
                        </h2>
                        <p className="text-2xl md:text-3xl text-gray-500 font-light">
                            Powering everyday connections with dependable
                            quality.
                        </p>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Footer CTA */}
            <section className="py-40 px-4 text-center relative overflow-hidden border-t border-white/10">
                <div className="relative z-10">
                    <FadeInWhenVisible>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 tracking-tight">
                            Power every{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                                connection
                            </span>
                        </h2>
                        <p className="text-xl md:text-2xl text-gray-500 max-w-3xl mx-auto leading-relaxed font-light mb-12">
                            Explore the Latsons Originals lineup of charging
                            adapters, USB cables, Type-C cables, and mobile
                            accessories.
                        </p>
                    </FadeInWhenVisible>

                    <FadeInWhenVisible delay={0.2}>
                        <div className="inline-flex flex-col items-center gap-8">
                            <div className="h-px w-32 bg-white/20" />
                            <div className="text-3xl md:text-4xl font-bold tracking-tight">
                                LATSONS ORIGINALS
                            </div>
                            <p className="text-gray-600 text-lg">
                                Powering Everyday Connections
                            </p>
                        </div>
                    </FadeInWhenVisible>
                </div>
            </section>
        </div>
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

                <Link to="/products">
                    <motion.div
                        className="mt-8 inline-flex items-center gap-2 text-white font-medium"
                        animate={{ x: isHovered ? 5 : 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        Explore products <span>→</span>
                    </motion.div>
                </Link>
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
