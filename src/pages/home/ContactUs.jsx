"use client";
import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
    Mail,
    Phone,
    MapPin,
    Instagram,
    Facebook,
    Building2,
    Clock,
    MessageCircle,
} from "lucide-react";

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
    const [loadBg, setLoadBg] = useState(false);

    const wrapperRef = useRef(null);
    const screenRef = useRef(null);
    const indicatorRef = useRef(null);

    const BTN_WIDTH = 110;
    const INDICATOR_WIDTH = 100;
    const BTN_HEIGHT = 43;

    // AUTOSCALE
    useEffect(() => {
        function scaleDevice() {
            const vw = window.innerWidth * 0.9;
            const vh = window.innerHeight * 0.9;

            wrapperRef.current.style.transform = `scale(${Math.min(
                vw / DEVICE_WIDTH,
                vh / DEVICE_HEIGHT,
                window.innerWidth < 500 ? 0.75 : 1
            )})`;
        }

        scaleDevice();
        window.addEventListener("resize", scaleDevice);

        const el = wrapperRef.current;
        let observer;
        if (el && typeof IntersectionObserver !== "undefined") {
            observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setLoadBg(true);
                        observer.disconnect();
                    }
                },
                { rootMargin: "500px" }
            );
            observer.observe(el);
        } else {
            setLoadBg(true);
        }

        return () => {
            window.removeEventListener("resize", scaleDevice);
            observer?.disconnect();
        };
    }, []);

    // FADE IN
    useLayoutEffect(() => {
        gsap.fromTo(
            wrapperRef.current,
            { autoAlpha: 0, y: 20, scale: 0.95 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }
        );
    }, []);

    // INDICATOR SLIDE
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
                    { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
                );
            },
        });
    };

    const Section = ({ title, children }) => (
        <div className="space-y-1">
            {title && (
                <div className="text-[11px] uppercase tracking-[0.12em] text-gray-400 pl-1 mb-1">
                    {title}
                </div>
            )}

            <div
                className="
                    bg-white/7 backdrop-blur-2xl
                    border border-white/10 
                    rounded-2xl overflow-hidden
                    divide-y divide-white/10
                    shadow-[0_4px_25px_rgba(0,0,0,0.18)]
                "
            >
                {children}
            </div>
        </div>
    );

    const Row = ({ icon: IconComp, label, value, href }) => {
        const Wrapper = href ? "a" : "div";

        return (
            <Wrapper
                href={href}
                target="_blank"
                className="flex items-center gap-3 px-4 py-3 active:bg-white/5 transition-colors"
            >
                <IconComp
                    size={18}
                    className="text-gray-300"
                    strokeWidth={1.5}
                />

                <div className="flex flex-col">
                    <div className="text-[15px] text-gray-100">{label}</div>
                    {value && (
                        <div className="text-sm text-gray-400">{value}</div>
                    )}
                </div>
            </Wrapper>
        );
    };

    const renderContent = () => {
        switch (active) {
            // EMAIL
            case "email":
                return (
                    <div className="space-y-5">
                        <Section title="Product & Dealer Enquiries">
                            <Row
                                icon={Mail}
                                label="Product Enquiries"
                                value="latsonsoriginal@gmail.com"
                                href="mailto:latsonsoriginal@gmail.com"
                            />
                        </Section>

                        <Section title="Support & Bulk Orders">
                            <Row
                                icon={Mail}
                                label="Customer Support & Product Info"
                                value="support@latsons.com"
                                href="mailto:support@latsons.com"
                            />
                            <Row
                                icon={Mail}
                                label="Bulk Orders & Dealer Enquiries"
                                value="sales@latsons.com"
                                href="mailto:sales@latsons.com"
                            />
                        </Section>

                        <Section title="Social Media">
                            <Row
                                icon={Instagram}
                                label="Instagram"
                                value="latsons_originals"
                                href="https://www.instagram.com/latsons_originals"
                            />
                            <Row
                                icon={Facebook}
                                label="Facebook"
                                value="Lat Sons"
                                href="https://www.facebook.com/share/17cRnSNJfz/?mibextid=wwXIfr"
                            />
                        </Section>
                    </div>
                );

            // PHONE
            case "phone":
                return (
                    <div className="space-y-5">
                        <Section title="Dealer & Bulk Enquiries">
                            <Row
                                icon={Phone}
                                label="+91 8592 958005"
                                href="tel:+918592958005"
                            />
                        </Section>

                        <Section title="Customer Support & Product Info">
                            <Row
                                icon={Phone}
                                label="+91 75920 13024"
                                href="tel:+917592013024"
                            />
                            <Row
                                icon={Phone}
                                label="+91 75580 05779"
                                value="Kozhikode Customer Care"
                                href="tel:+917558005779"
                            />
                        </Section>

                        <Section title="WhatsApp Enquiries">
                            <Row
                                icon={MessageCircle}
                                label="Product & Bulk Orders on WhatsApp"
                                href="https://wa.me/+917558005779"
                            />
                        </Section>

                        <Section title="Support Hours">
                            <Row
                                icon={Clock}
                                label="Mon–Sat"
                                value="10 AM – 7 PM"
                            />
                        </Section>
                    </div>
                );

            // OFFICE
            case "office":
                return (
                    <div className="space-y-5">
                        <Section title="Brand & Office">
                            <Row
                                icon={Building2}
                                label="Latsons Originals"
                                value="Product Information & Bulk Enquiries"
                            />
                        </Section>

                        <Section title="Address">
                            <Row
                                icon={MapPin}
                                label="Pathanapuram, Areekode"
                                value="Malappuram, Kerala"
                            />
                        </Section>

                        <Section title="Location Map">
                            <Row
                                icon={MapPin}
                                label="Open in Google Maps"
                                href="https://maps.app.goo.gl/rSJggMyFg8t1WCwG8"
                            />
                        </Section>
                    </div>
                );
        }
    };

    // MAIN RENDER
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
                        backgroundImage: loadBg
                            ? `url("https://wallpapercg.com/media/ts_v/16588.webp")`
                            : undefined,
                        backgroundColor: "#0a0a0a",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="absolute inset-0 bg-black/45" />

                    <div className="relative flex flex-col h-full overflow-hidden px-6 pt-16 pb-6">
                        <h2 className="text-white text-center text-xl mb-3 tracking-tight">
                            Contact Us
                        </h2>

                        {/* SEGMENT CONTROL */}
                        <div
                            className="
                                relative flex items-center
                                bg-white/5 backdrop-blur-xl
                                rounded-full p-1 mb-5
                                border border-white/10
                                overflow-hidden
                            "
                            style={{
                                height: "52px",
                                width: BTN_WIDTH * tabs.length,
                                margin: "0 auto",
                            }}
                        >
                            <div
                                ref={indicatorRef}
                                className="
                                    absolute rounded-full
                                    bg-white/15 backdrop-blur-2xl
                                    border border-white/10
                                "
                                style={{
                                    height: BTN_HEIGHT,
                                    width: INDICATOR_WIDTH,
                                    top: 4,
                                }}
                            />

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
                        <div className="contact-content flex-1 overflow-y-auto bg-black/25 p-4 mt-10 rounded-2xl border border-white/10">
                            {renderContent()}
                        </div>

                        <div className="flex justify-center mt-6">
                            <div className="w-24 h-2 rounded-full bg-white/20"></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
