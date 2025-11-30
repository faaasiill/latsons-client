"use client";
import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

try {
    gsap.registerPlugin(ScrollTrigger);
} catch (e) {}

const DEVICE_WIDTH = 390;
const DEVICE_HEIGHT = 744;

const tabs = [
    { id: "email", label: "Email" },
    { id: "phone", label: "Phone" },
    { id: "office", label: "Office" },
];

export default function ContactUsIphone() {
    const [active, setActive] = useState("email");

    const wrapperRef = useRef(null);
    const screenRef = useRef(null);
    const indicatorRef = useRef(null);
    const segRef = useRef(null);

    const BTN_WIDTH = 110; // FIXED WIDTH
    const INDICATOR_WIDTH = 100; // SAME AS BUTTON
    const BTN_HEIGHT = 43;

    // ===== AUTOSCALE =====
    useEffect(() => {
        function scaleDevice() {
            const vw = window.innerWidth * 0.9;
            const vh = window.innerHeight * 0.9;

            if (window.innerWidth < 500) {
                wrapperRef.current.style.transform = `scale(${Math.min(
                    vw / DEVICE_WIDTH,
                    vh / DEVICE_HEIGHT,
                    0.75
                )})`;
                return;
            }

            wrapperRef.current.style.transform = `scale(${Math.min(
                vw / DEVICE_WIDTH,
                vh / DEVICE_HEIGHT
            )})`;
        }

        scaleDevice();
        window.addEventListener("resize", scaleDevice);
        return () => window.removeEventListener("resize", scaleDevice);
    }, []);

    // ==== FADE IN ====
    useLayoutEffect(() => {
        gsap.fromTo(
            wrapperRef.current,
            { autoAlpha: 0, y: 20, scale: 0.95 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }
        );
    }, []);

    // ===== INDICATOR ANIMATION (FIXED WIDTH, FIXED POSITIONS) =====
    useEffect(() => {
        const index = tabs.findIndex((t) => t.id === active);
        const offsetX = index * BTN_WIDTH;

        gsap.to(indicatorRef.current, {
            x: offsetX,
            duration: 0.35,
            ease: "cubic-bezier(0.25, 0.6, 0.25, 1)",
        });
    }, [active]);

    const switchTab = (id) => {
        if (id === active) return;

        const content = screenRef.current.querySelector(".contact-content");

        gsap.to(content, {
            opacity: 0,
            y: 10,
            duration: 0.22,
            ease: "power2.out",
            onComplete: () => {
                setActive(id);
                gsap.fromTo(
                    content,
                    { opacity: 0, y: -10 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.3,
                        ease: "power2.out",
                    }
                );
            },
        });
    };

    // ===== CONTENT DATA =====
    const renderContent = () => {
        switch (active) {
            case "email":
                return (
                    <div className="space-y-1 text-sm text-gray-100">
                        <div>support@latsons.com</div>
                        <div>sales@latsons.com</div>
                    </div>
                );
            case "phone":
                return (
                    <div className="space-y-1 text-sm text-gray-100">
                        <div>+91 98765 43210</div>
                        <div className="text-xs text-gray-300">
                            Mon–Sat, 10AM–7PM
                        </div>
                    </div>
                );
            case "office":
                return (
                    <div className="space-y-1 text-sm text-gray-100">
                        <div>Latsons Originals</div>
                        <div className="text-xs text-gray-300">
                            Pathanapuram Areekode road, Kochi, Kerala
                        </div>
                    </div>
                );
        }
    };

    return (
        <section className="w-full h-[120vh] flex items-center justify-center bg-black overflow-hidden">
            <div
                ref={wrapperRef}
                style={{
                    width: DEVICE_WIDTH,
                    height: DEVICE_HEIGHT,
                    transformOrigin: "center",
                }}
                className="relative bg-black rounded-[55px] border border-[#1a1a1a] overflow-hidden"
            >
                {/* NOTCH */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 w-[115px] h-[35px] bg-black rounded-full z-50" />

                {/* SCREEN */}
                <div
                    ref={screenRef}
                    className="absolute inset-[6px] rounded-[50px] border border-[#151515] overflow-hidden"
                    style={{
                        backgroundImage: `url("https://wallpapercg.com/media/ts_v/16588.webp")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="absolute inset-0 bg-black/45" />

                    <div className="relative flex flex-col h-full overflow-hidden px-6 pt-16 pb-6">
                        <h2 className="text-white text-center text-xl mb-3 tracking-tight">
                            Contact Us
                        </h2>

                        {/* ===== FIXED SEGMENT CONTROL ===== */}
                        <div
                            ref={segRef}
                            className="
                                relative flex items-center
                                bg-white/5 backdrop-blur-xl
                                rounded-full p-1 mb-5
                                border border-white/10
                                overflow-hidden
                                shadow-[inset_0_0_20px_rgba(255,255,255,0.12)]
                            "
                            style={{
                                height: "52px",
                                width: BTN_WIDTH * tabs.length,
                                margin: "0 auto",
                            }}
                        >
                            {/* INDICATOR */}
                            <div
                                ref={indicatorRef}
                                className="
                                    absolute rounded-full
                                    bg-white/20 backdrop-blur-2xl
                                    border border-white/15
                                "
                                style={{
                                    height: BTN_HEIGHT,
                                    width: INDICATOR_WIDTH,
                                    top: 4,
                                }}
                            />

                            {/* BUTTONS */}
                            {tabs.map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => switchTab(t.id)}
                                    className={`
                                        relative z-10 text-sm font-medium rounded-full
                                        ${
                                            active === t.id
                                                ? "text-white"
                                                : "text-gray-400"
                                        }
                                    `}
                                    style={{
                                        width: BTN_WIDTH,
                                        height: BTN_HEIGHT,
                                        lineHeight: `${BTN_HEIGHT}px`,
                                    }}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {/* CONTENT */}
                        <div className="contact-content  flex-1 overflow-y-auto bg-black/30 p-4 mt-10 rounded-2xl border border-white/10">
                            {renderContent()}
                        </div>

                        {/* HOME INDICATOR */}
                        <div className="flex justify-center mt-6">
                            <div className="w-24 h-2 rounded-full bg-white/20"></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
