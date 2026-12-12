import React, { useState, useEffect } from "react";
import { useMotionValue, animate, motion } from "framer-motion";
import useMeasure from "react-use-measure";

const InfiniteLogo = () => {
    const [currentDuration, setCurrentDuration] = useState(80);
    const [ref, { width }] = useMeasure();
    const translation = useMotionValue(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [key, setKey] = useState(0);

    const logos = [
        {
            src: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Vivo_mobile_logo.png",
            alt: "Vivo_logo",
        },
        {
            src: "https://upload.wikimedia.org/wikipedia/commons/b/b4/Samsung_wordmark.svg",
            alt: "samsung_Logo",
        },
        {
            src: "https://logodix.com/logo/2206302.png",
            alt: "Realme Logo",
        },
        {
            src: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Motorola_new_logo.svg",
            alt: "Motorola_new_logo",
        },
        {
            src: "https://vectorseek.com/wp-content/uploads/2023/09/Xiaomi-Font-Logo-Vector.svg-.png",
            alt: "Xiaomi logo",
        },
        {
            src: "https://www.pngall.com/wp-content/uploads/13/Nothing-Phone-Logo-PNG.png",
            alt: "Nothing",
        },
        {
            src: "https://1000logos.net/wp-content/uploads/2016/10/Apple-Logo.png",
            alt: "Apple Logo",
        },
    ];

    const gap = 42;
    const duration = 80;
    const durationOnHover = 25;

    useEffect(() => {
        let controls;
        const contentSize = width + gap;
        const from = 0;
        const to = -contentSize / 2;

        if (isTransitioning) {
            controls = animate(translation, [translation.get(), to], {
                ease: "linear",
                duration:
                    currentDuration *
                    Math.abs((translation.get() - to) / contentSize),
                onComplete: () => {
                    setIsTransitioning(false);
                    setKey((prevKey) => prevKey + 1);
                },
            });
        } else {
            controls = animate(translation, [from, to], {
                ease: "linear",
                duration: currentDuration,
                repeat: Infinity,
                repeatType: "loop",
                repeatDelay: 0,
                onRepeat: () => {
                    translation.set(from);
                },
            });
        }

        return controls?.stop;
    }, [key, translation, currentDuration, width, gap, isTransitioning]);

    return (
        <>
            <section className="relative mx-auto max-w-3xl py-10 px-4">
                <div
                    className="overflow-hidden py-30"
                    style={{
                        maskImage:
                            "linear-gradient(to right, transparent, black, transparent)",
                    }}
                >
                    <h1 className="text-white pb-15 text-center text-2xl font-normal tracking-tight">
                        Designed for Every Connection.
                    </h1>
                    <motion.div
                        className="flex w-max"
                        style={{
                            x: translation,
                            gap: `${gap}px`,
                        }}
                        ref={ref}
                        onHoverStart={() => {
                            setIsTransitioning(true);
                            setCurrentDuration(durationOnHover);
                        }}
                        onHoverEnd={() => {
                            setIsTransitioning(true);
                            setCurrentDuration(duration);
                        }}
                    >
                        {logos.map((logo, idx) => (
                            <img
                                key={`logo-${logo.alt}-${idx}`}
                                alt={logo.alt}
                                className="pointer-events-none h-4 md:h-5 select-none dark:brightness-0 dark:invert"
                                loading="lazy"
                                src={logo.src}
                            />
                        ))}
                        {logos.map((logo, idx) => (
                            <img
                                key={`logo-duplicate-${logo.alt}-${idx}`}
                                alt={logo.alt}
                                className="pointer-events-none h-4 md:h-5 select-none dark:brightness-0 dark:invert"
                                loading="lazy"
                                src={logo.src}
                            />
                        ))}
                    </motion.div>
                </div>
            </section>
        </>
    );
};

export default InfiniteLogo;