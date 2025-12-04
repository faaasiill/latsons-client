import React, { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";

const AboutUs = () => {
    const containerRef = useRef(null);
    const heroRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
    const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
    const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -50]);

    return (
        <div
            ref={containerRef}
            className=" text-white mt-20 overflow-hidden font-sans antialiased"
        >
            {/* Hero Section */}
            <motion.section
                ref={heroRef}
                className="h-screen flex items-center justify-center px-4 relative"
                style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
            >
                {/* Background wrapper with rounded corners */}
                <div
                    className="
            absolute inset-0 
            bg-cover bg-center bg-no-repeat 
            rounded-4xl 
            overflow-hidden
        "
                    style={{
                        backgroundImage:
                            "url('https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764869199/all_stickers__f7fxuv1ppze6_large_2x_-_Edited_emrfyy.png')",
                    }}
                />

                {/* Overlay for better readability (optional — adjust as needed) */}
                <div className="absolute inset-0  rounded-4xl" />

                {/* CONTENT — make everything relative so it's above background */}
                <div className="relative max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.8,
                            ease: [0.6, 0.05, 0.01, 0.9],
                        }}
                        className="mb-6"
                    >
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tighter mb-4 bg-white p-5 rounded-full px-10 text-red-500 ">
                            LATSONS ORIGINALS
                        </h1>
                        <div className="h-px w-20 bg-black mx-auto my-8 opacity-60" />
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 1.2, duration: 1 }}
                    className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
                >
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{
                            repeat: Infinity,
                            duration: 2,
                            ease: "easeInOut",
                        }}
                        className="w-5 h-8 border border-black rounded-full flex justify-center pt-1.5"
                    >
                        <div className="w-1 h-2 bg-black rounded-full" />
                    </motion.div>
                </motion.div>
            </motion.section>

            {/* Story Section */}
            <ParallaxSection>
                <div className="max-w-4xl mx-auto px-4 py-32">
                    <FadeInWhenVisible>
                        <h2 className="text-sm md:text-base font-medium tracking-tight text-gray-500 mb-4">
                            Our Story
                        </h2>
                        <p className="text-lg md:text-xl text-gray-400 leading-relaxed mb-6 tracking-tight">
                            LATSONS ORIGINALS didn't start as a big business —
                            it began in 2010 as a small local store in Wayanad
                            with one simple belief:
                        </p>
                    </FadeInWhenVisible>
                    <FadeInWhenVisible delay={0.2}>
                        <p className="text-2xl md:text-4xl lg:text-5xl font-semibold mb-8 text-white tracking-tight leading-tight">
                            People deserve premium products without paying
                            premium prices.
                        </p>
                    </FadeInWhenVisible>
                    <FadeInWhenVisible delay={0.3}>
                        <p className="text-lg md:text-xl text-gray-400 leading-relaxed tracking-tight mb-6">
                            Over the years, with trust, hard work, and loyal
                            customers, that small store has grown into one of
                            Kerala's leading wholesale and retail suppliers of
                            Original Mobile Accessories and Certified Premium
                            used iPhones.
                        </p>
                        <p className="text-lg md:text-xl text-gray-400 leading-relaxed tracking-tight">
                            Today, we proudly operate from{" "}
                            <span className="text-white font-medium">
                                Malappuram
                            </span>{" "}
                            and have expanded with branches in{" "}
                            <span className="text-white font-medium">
                                Calicut, Wayanad, Ernakulam, and even Dubai
                            </span>
                            .
                        </p>
                    </FadeInWhenVisible>
                </div>
            </ParallaxSection>

            {/* Locations Grid */}
            <section className="py-32 px-4">
                <div className="max-w-6xl mx-auto">
                    <FadeInWhenVisible>
                        <h2 className="text-3xl md:text-5xl lg:text-6xl font-semibold text-center mb-20 tracking-tight">
                            Expanding Across Kerala & Beyond
                        </h2>
                    </FadeInWhenVisible>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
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
            <ParallaxSection>
                <div className="max-w-4xl mx-auto px-4 py-32">
                    <FadeInWhenVisible>
                        <h2 className="text-sm md:text-base font-medium tracking-tight text-gray-500 mb-8">
                            What We Do
                        </h2>
                        <p className="text-lg md:text-xl text-gray-400 leading-relaxed mb-6 tracking-tight">
                            We bring together leading global brands such as{" "}
                            <span className="text-white font-medium">
                                Apple, Samsung, Realme, Vivo, Oppo, Xiaomi,
                                Nothing, OnePlus
                            </span>
                            , and many more under one roof.
                        </p>
                        <p className="text-lg md:text-xl text-gray-400 leading-relaxed mb-12 tracking-tight">
                            Whether you're a{" "}
                            <span className="text-white font-medium">
                                retail shop, reseller, or an individual buyer
                            </span>
                            , you'll always find genuine products, steady
                            stocks, and reliable service with us.
                        </p>
                    </FadeInWhenVisible>
                    <div className="grid md:grid-cols-2 gap-6">
                        <FeatureCard
                            title="Original Accessories"
                            description="100% authentic mobile accessories from all major brands. We stock original wall adapters, real charging cables (Type-C, USB-A, Lightning), and branded original charger sets for every device."
                            delay={0.1}
                        />
                        <FeatureCard
                            title="Premium Used iPhones"
                            description="High-quality used iPhones, carefully checked and handpicked. Every device undergoes IMEI authenticity checks, battery health tests, and complete functionality verification for the best performance and value."
                            delay={0.2}
                        />
                    </div>
                </div>
            </ParallaxSection>

            {/* Trust Section */}
            <section className="py-32 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <FadeInWhenVisible>
                        <h2 className="text-4xl md:text-6xl lg:text-7xl font-semibold mb-4 tracking-tight">
                            Why People Trust Us
                        </h2>
                        <p className="text-base md:text-lg text-gray-400 mt-6 mb-4 tracking-tight">
                            15 Years of Excellence
                        </p>
                        <div className="h-px w-16 bg-gray-700 mx-auto my-12" />
                    </FadeInWhenVisible>

                    <FadeInWhenVisible delay={0.1}>
                        <p className="text-lg md:text-xl text-gray-400 mb-16 tracking-tight leading-relaxed">
                            For 15 years, thousands of customers across Kerala
                            have relied on us because we offer:
                        </p>
                    </FadeInWhenVisible>

                    <div className="grid md:grid-cols-2 gap-4 mt-16 text-left">
                        {[
                            "Original & branded products only",
                            "Wholesale and retail pricing that's unmatched in Kerala",
                            "Fast & reliable delivery",
                            "A large and growing client network",
                            "Friendly, human-first service",
                            "6-month warranty on all products",
                        ].map((item, index) => (
                            <li className="list-none text-center bg-gray-900/80 font-normal border border-gray-800 p-3 rounded-3xl" key={index} index={index}> {item}</li>
                        ))}
                    </div>

                    <FadeInWhenVisible delay={0.6}>
                        <p className="text-base md:text-lg text-gray-400 mt-12 tracking-tight italic">
                            Trust is something we work for every day — and
                            that's what keeps us growing.
                        </p>
                    </FadeInWhenVisible>
                </div>
            </section>

            {/* Mission */}
            <ParallaxSection>
                <div className="max-w-4xl mx-auto px-4 py-32">
                    <FadeInWhenVisible>
                        <h2 className="text-sm md:text-base font-medium tracking-tight text-gray-500 mb-8">
                            Our Mission
                        </h2>
                        <p className="text-2xl md:text-4xl lg:text-5xl font-semibold text-white leading-tight tracking-tight mb-6">
                            To make premium accessories and used iPhones
                            accessible to everyone in Kerala.
                        </p>
                    </FadeInWhenVisible>
                    <FadeInWhenVisible delay={0.2}>
                        <p className="text-lg md:text-xl text-gray-400 tracking-tight">
                            Quality shouldn't be expensive — and we're here to
                            prove that.
                        </p>
                    </FadeInWhenVisible>
                </div>
            </ParallaxSection>

            {/* Footer CTA */}
            <section className="py-40 px-4 text-center">
                <FadeInWhenVisible>
                    <h2 className="text-3xl md:text-5xl font-semibold mb-6 tracking-tight">
                        Looking Ahead
                    </h2>
                    <p className="text-base md:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed tracking-tight mb-8">
                        From a small shop to a statewide supplier, our journey
                        is still just beginning. We're committed to bringing
                        better products, better service, and better value to
                        every customer who chooses us.
                    </p>
                    <div className="h-px w-20 bg-gray-700 mx-auto my-12" />
                    <p className="text-lg md:text-xl text-white font-medium tracking-tight">
                        LATSONS ORIGINALS — Premium made accessible.
                    </p>
                </FadeInWhenVisible>
            </section>
        </div>
    );
};

// Parallax Section Component
const ParallaxSection = ({ children }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const y = useTransform(scrollYProgress, [0, 1], [50, -50]);

    return (
        <motion.div ref={ref} style={{ y }}>
            {children}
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
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay, ease: [0.6, 0.05, 0.01, 0.9] }}
        >
            {children}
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
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{
                duration: 0.6,
                delay: index * 0.08,
                ease: [0.6, 0.05, 0.01, 0.9],
            }}
            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
            className="bg-zinc-900 bg-opacity-50 backdrop-blur-sm p-6 md:p-8 rounded-2xl text-center cursor-pointer border border-zinc-800 hover:border-zinc-700 transition-colors duration-300"
        >
            <h3 className="text-base md:text-lg font-medium tracking-tight">
                {location}
            </h3>
        </motion.div>
    );
};

// Feature Card Component
const FeatureCard = ({ title, description, delay }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay, ease: [0.6, 0.05, 0.01, 0.9] }}
            whileHover={{ y: -4, transition: { duration: 0.3 } }}
            className="bg-zinc-900 bg-opacity-40 backdrop-blur-sm p-8 rounded-3xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300"
        >
            <h3 className="text-xl md:text-2xl font-semibold mb-4 tracking-tight">
                {title}
            </h3>
            <p className="text-sm md:text-base text-gray-400 leading-relaxed tracking-tight">
                {description}
            </p>
        </motion.div>
    );
};

// Trust Item Component
const TrustItem = ({ text, index }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{
                duration: 0.6,
                delay: index * 0.1,
                ease: [0.6, 0.05, 0.01, 0.9],
            }}
            className="flex items-start gap-4 bg-zinc-900 bg-opacity-30 backdrop-blur-sm p-5 rounded-2xl border border-zinc-800"
        >
            <div className="w-1.5 h-1.5 bg-white rounded-full flex-shrink-0 mt-2" />
            <p className="text-sm md:text-base text-gray-300 tracking-tight">
                {text}
            </p>
        </motion.div>
    );
};

export default AboutUs;
