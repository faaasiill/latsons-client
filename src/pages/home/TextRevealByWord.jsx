import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import logo from "../../assets/latsons_logo.svg";

gsap.registerPlugin(ScrollTrigger);

export default function TextRevealByWord({
    text = "",
    perWordVh = 12, // faster scroll
    stagger = 0.08, // fast reveal timing
    debug = false,
}) {
    const wrapperRef = useRef(null);
    const stickyRef = useRef(null);

    const words = text.split(" ").filter(Boolean);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const sticky = stickyRef.current;
        if (!wrapper || !sticky) return;

        // total scrollable height = words * vh-per-word
        wrapper.style.height = `${words.length * perWordVh}vh`;

        gsap.set(".tr-word", { opacity: 0.1, color: "white" });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: wrapper,
                start: "top top",
                end: "bottom bottom",
                scrub: true,
                pin: sticky,
                markers: debug,
                anticipatePin: 1,
            },
        });

        tl.to(".tr-word", {
            opacity: 1,
            stagger,
            ease: "none",
        });

        // LENIS SUPPORT
        const lenis = window.lenis || window._lenis;
        if (lenis) {
            ScrollTrigger.scrollerProxy(document.body, {
                scrollTop(value) {
                    if (arguments.length) {
                        lenis.scrollTo(value, { immediate: true });
                    }
                    return lenis.scroll;
                },
                getBoundingClientRect() {
                    return {
                        top: 0,
                        left: 0,
                        width: window.innerWidth,
                        height: window.innerHeight,
                    };
                },
                pinType: "transform",
            });

            lenis.on("scroll", ScrollTrigger.update);
            ScrollTrigger.refresh();
        }

        return () => {
            tl.scrollTrigger?.kill();
            tl.kill();
        };
    }, [text, perWordVh, stagger, debug]);

    return (
        <>
            <h1 className="text-white text-center text-5xl sm:text-6xl -mb-40 sm:-mb-20 tracking-tighter mt-30">
                Pure{" "}
                <span className="italic font-extralight underline decoration-1 text-orange-500">
                    Originals
                </span>
                <div className="br"></div> Always.
            </h1>
            <div ref={wrapperRef} className="relative -mb-40">
                <div
                    ref={stickyRef}
                    className="h-screen sticky top-0 flex items-center justify-between px-6"
                >
                    {/* TEXT BLOCK (safe width + overflow protection) */}
                    <div className="max-w-[32ch] sm:max-w-[90ch] overflow-hidden">
                        <p
                            className="flex flex-wrap text-amber-50 pl-10 pb-20 leading-tight
                        text-3xl md:text-4xl lg:text-5xl font-normal"
                        >
                            {words.map((word, i) => (
                                <span
                                    key={i}
                                    className="tr-word mr-2 whitespace-nowrap inline-block"
                                >
                                    {word}
                                </span>
                            ))}
                        </p>
                    </div>

                    {/* IMAGE – Hidden on mobile */}
                    <img
                        className="hidden text-amber-50 md:block h-80 object-contain ml-6"
                        src={logo}
                        alt="logo"
                    />
                </div>
            </div>
        </>
    );
}
