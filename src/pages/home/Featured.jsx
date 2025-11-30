import React, { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import dummy1 from "../../assets/Iphones/1.png";
import dummy2 from "../../assets/Iphones/2.png";
import dummy3 from "../../assets/Iphones/3.png";
import dummy4 from "../../assets/Iphones/4.png";
import dummy5 from "../../assets/Iphones/5.png";
import dummy6 from "../../assets/Iphones/6.png";

const CARD_WIDTH = 344;
const AUTO_SPEED = 0.08;
const MOMENTUM_MULT = 300;

export default function Featured() {
    const [activeTab, setActiveTab] = useState(0);
    const tabs = ["Mobiles", "Accessories"];

    // Data
    const mobilesData = [
        {
            id: 1,
            name: "iPhone 15 Pro",
            subtitle: "Titanium. So strong. So light. So Pro.",
            price: "$999",
            image: dummy1,
            accent: "from-blue-500 to-purple-600",
        },
        {
            id: 2,
            name: "iPhone 15",
            subtitle: "New camera. New design. Newphoria.",
            price: "$799",
            image: dummy2,
            accent: "from-cyan-400 to-blue-500",
        },
        {
            id: 3,
            name: "iPhone 14",
            subtitle: "Big and bigger.",
            price: "$699",
            image: dummy3,
            accent: "from-purple-400 to-pink-500",
        },
        {
            id: 4,
            name: "iPhone SE",
            subtitle: "Lots to love. Less to spend.",
            price: "$429",
            image: dummy1,
            accent: "from-gray-300 to-gray-500",
        },
        {
            id: 5,
            name: "iPhone 15 Plus",
            subtitle: "Get the gist of it.",
            price: "$899",
            image: dummy2,
            accent: "from-pink-400 to-rose-500",
        },
    ];

    const accessoriesData = [
        {
            id: 1,
            name: "AirPods Pro",
            subtitle: "Adaptive Audio. Now playing.",
            price: "$249",
            image: dummy4,
            accent: "from-slate-600 to-slate-800",
        },
        {
            id: 2,
            name: "AirPods Max",
            subtitle: "Computational audio. Powerful listening.",
            price: "$549",
            image: dummy5,
            accent: "from-indigo-500 to-purple-600",
        },
        {
            id: 3,
            name: "MagSafe Charger",
            subtitle: "Snap and charge.",
            price: "$39",
            image: dummy6,
            accent: "from-emerald-400 to-teal-500",
        },
        {
            id: 4,
            name: "Apple Watch Band",
            subtitle: "Made to move with you.",
            price: "$49",
            image: dummy4,
            accent: "from-green-400 to-emerald-500",
        },
        {
            id: 5,
            name: "Leather Wallet",
            subtitle: "Holds up to three cards.",
            price: "$59",
            image: dummy5,
            accent: "from-blue-300 to-slate-400",
        },
    ];

    const currentData = activeTab === 0 ? mobilesData : accessoriesData;
    const tripleData = [...currentData, ...currentData, ...currentData];

    const viewportRef = useRef(null);
    const trackRef = useRef(null);
    const quickSetRef = useRef(null);
    const sRef = useRef({
        isDragging: false,
        startX: 0,
        startPos: 0,
        position: 0,
        lastVelPos: 0,
        lastVelTime: 0,
    });

    // Helper: wrap into (-setWidth*2, 0]
    const wrap = (pos, setWidth) => {
        while (pos <= -setWidth * 2) pos += setWidth;
        while (pos > 0) pos -= setWidth;
        return pos;
    };

    /* ---------- Setup quickSetter + auto-ticker ---------- */
    useEffect(() => {
        if (!trackRef.current) return;
        quickSetRef.current = gsap.quickSetter(trackRef.current, "x", "px");

        const setWidth = currentData.length * CARD_WIDTH;
        // start in middle set so we can wrap both directions
        sRef.current.position = -setWidth;
        quickSetRef.current(sRef.current.position);

        const tick = (time, delta) => {
            const s = sRef.current;
            if (!s.isDragging) {
                s.position -= AUTO_SPEED * delta;
                s.position = wrap(s.position, setWidth);
                quickSetRef.current(s.position);
            }
        };

        gsap.ticker.add(tick);
        return () => {
            gsap.ticker.remove(tick);
            gsap.killTweensOf(trackRef.current);
        };
    }, [currentData.length]);

    /* ---------- Pointer drag (use pointer capture on the viewport to avoid global listeners) ---------- */
    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        const onDown = (e) => {
            // only left mouse button or touch
            if (e.pointerType === "mouse" && e.button !== 0) return;

            try {
                viewport.setPointerCapture(e.pointerId);
            } catch (err) {
                /* ignore if not supported */
            }

            const s = sRef.current;
            s.isDragging = true;
            s.startX = e.clientX;
            s.startPos = s.position;
            s.lastVelPos = s.position;
            s.lastVelTime = performance.now();

            // stop any running tweens
            gsap.killTweensOf(trackRef.current);

            // set small active style
            viewport.style.cursor = "grabbing";
        };

        const onMove = (e) => {
            const s = sRef.current;
            if (!s.isDragging) return;
            const x = e.clientX;
            const dx = x - s.startX;
            s.position = s.startPos + dx;
            const setWidth = currentData.length * CARD_WIDTH;
            s.position = wrap(s.position, setWidth);
            quickSetRef.current(s.position);

            const now = performance.now();
            if (now - s.lastVelTime > 16) {
                s.lastVelPos = s.position;
                s.lastVelTime = now;
            }
        };

        const onUpOrCancel = (e) => {
            const s = sRef.current;
            if (!s.isDragging) return;
            s.isDragging = false;

            try {
                viewport.releasePointerCapture(e.pointerId);
            } catch (_) {}

            // compute velocity (px/ms)
            const now = performance.now();
            const dt = Math.max(1, now - s.lastVelTime);
            const velocity = (s.position - s.lastVelPos) / dt;

            // momentum target + tween
            const momentumTarget = s.position + velocity * MOMENTUM_MULT;
            const setWidth = currentData.length * CARD_WIDTH;
            const obj = { x: s.position };

            gsap.to(obj, {
                x: momentumTarget,
                duration: Math.min(1.2, Math.abs(velocity) * 0.8 + 0.25),
                ease: "power3.out",
                onUpdate: () => {
                    s.position = wrap(obj.x, setWidth);
                    quickSetRef.current(s.position);
                },
                onComplete: () => {
                    s.position = wrap(obj.x, setWidth);
                    quickSetRef.current(s.position);
                },
            });

            viewport.style.cursor = "grab";
        };

        // attach listeners to the viewport (pointer events will deliver while captured)
        viewport.addEventListener("pointerdown", onDown, { passive: true });
        viewport.addEventListener("pointermove", onMove, { passive: true });
        viewport.addEventListener("pointerup", onUpOrCancel, { passive: true });
        viewport.addEventListener("pointercancel", onUpOrCancel, {
            passive: true,
        });

        // initial cursor
        viewport.style.cursor = "grab";

        return () => {
            viewport.removeEventListener("pointerdown", onDown);
            viewport.removeEventListener("pointermove", onMove);
            viewport.removeEventListener("pointerup", onUpOrCancel);
            viewport.removeEventListener("pointercancel", onUpOrCancel);
        };
    }, [currentData.length]);

    /* ---------- Tab swipe (kept) ---------- */
    useEffect(() => {}, []);

    /* ---------- Animate to active tab item on change ---------- */
    useEffect(() => {
        const setWidth = currentData.length * CARD_WIDTH;
        const target = -setWidth - activeTab * CARD_WIDTH;
        const s = sRef.current;
        gsap.killTweensOf(trackRef.current);
        const obj = { x: s.position };
        gsap.to(obj, {
            x: target,
            duration: 0.55,
            ease: "power2.out",
            onUpdate: () => {
                s.position = wrap(obj.x, setWidth);
                quickSetRef.current(s.position);
            },
            onComplete: () => {
                s.position = wrap(obj.x, setWidth);
                quickSetRef.current(s.position);
            },
        });
    }, [activeTab, currentData.length]);

    const tabPointer = useRef({ dragging: false, startX: 0 });
    const onTabDown = (e) => {
        tabPointer.current.dragging = true;
        tabPointer.current.startX = e.touches ? e.touches[0].pageX : e.pageX;
    };
    const onTabMove = (e) => {
        if (!tabPointer.current.dragging) return;
    };
    const onTabUp = (e) => {
        if (!tabPointer.current.dragging) return;
        tabPointer.current.dragging = false;
        const endX = e.changedTouches ? e.changedTouches[0].pageX : e.pageX;
        const dist = tabPointer.current.startX - endX;
        if (Math.abs(dist) > 50) {
            if (dist > 0 && activeTab < tabs.length - 1)
                setActiveTab((v) => v + 1);
            else if (dist < 0 && activeTab > 0) setActiveTab((v) => v - 1);
        }
    };

    /* ---------- Render ---------- */
    const gpuWrapStyle = {
        transform: "translateZ(0)",
        willChange: "transform",
        contain: "layout paint",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        WebkitTransform: "translateZ(0)",
    };

    return (
        <div className="min-h-screen bg-black text-white overflow-hidden">
            <div style={gpuWrapStyle}>
                <div className="max-w-[1400px] mx-auto px-6 py-16">
                    {/* TABS */}
                    <div className="flex justify-center mb-12 mt-10">
                        <div
                            className="relative flex gap-10 select-none cursor-pointer pb-2"
                            onPointerDown={onTabDown}
                            onPointerMove={onTabMove}
                            onPointerUp={onTabUp}
                            onTouchStart={onTabDown}
                            onTouchMove={onTabMove}
                            onTouchEnd={onTabUp}
                        >
                            {tabs.map((tab, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveTab(idx)}
                                    className={`relative pb-2 transition-all duration-300 ${
                                        activeTab === idx
                                            ? "text-white"
                                            : "text-gray-400 hover:text-gray-200"
                                    }`}
                                >
                                    {tab}
                                    {activeTab === idx && (
                                        <span className="absolute left-0 right-0 -bottom-0 h-[1px] bg-white rounded-full transition-all duration-300" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* CAROUSEL VIEWPORT */}
                    <div className="relative tracking-tighter -mx-6">
                        <div
                            ref={viewportRef}
                            className="overflow-hidden px-6"
                            aria-label="Featured products carousel"
                        >
                            <div
                                ref={trackRef}
                                className="flex gap-6"
                                style={{}}
                            >
                                {tripleData.map((item, idx) => (
                                    <article
                                        key={`${item.id}-${idx}`}
                                        className="flex-shrink-0 w-[320px] h-[480px] rounded-3xl overflow-hidden relative group select-none shadow-sm"
                                        style={{
                                            transform: "translateZ(0)",
                                            willChange: "transform",
                                            contain: "paint",
                                            WebkitTransform: "translateZ(0)",
                                        }}
                                        draggable={false}
                                        aria-roledescription="slide"
                                    >
                                        {/* IMAGE */}
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="absolute inset-0 w-full h-full object-cover"
                                            loading="lazy"
                                            decoding="async"
                                            draggable="false"
                                            width="320"
                                            height="480"
                                            style={{ display: "block" }}
                                        />

                                        <div
                                            className="absolute bottom-0 left-0 w-full pointer-events-none"
                                            style={{
                                                height: "56%",
                                                backdropFilter: "blur(22px)",
                                                WebkitBackdropFilter:
                                                    "blur(22px)",
                                                background: "rgba(0,0,0,0.32)",

                                                maskImage:
                                                    "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.75) 40%, rgba(0,0,0,0.40) 60%, rgba(0,0,0,0) 100%)",

                                                WebkitMaskImage:
                                                    "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.75) 40%, rgba(0,0,0,0.40) 60%, rgba(0,0,0,0) 100%)",
                                            }}
                                        />

                                        {/* CONTENT */}
                                        <div className="absolute bottom-0 left-0 w-full h-[50%] px-8 pb-8 pt-6 flex flex-col z-20">
                                            <div className="flex-grow" />
                                            <div className="space-y-1 mb-3">
                                                <h3 className="text-3xl font-semibold -mb-1 tracking-tight text-white">
                                                    {item.name}
                                                </h3>
                                                <p className="text-base text-gray-200">
                                                    {item.subtitle}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="text-3xl text-white">
                                                    {item.price}
                                                </div>
                                                <button className="px-5 py-3 rounded-full font-bold text-sm bg-white text-black hover:bg-gray-100 transition-all transform hover:scale-[1.05] active:scale-95">
                                                    Buy Now
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* hide scrollbars (visual) */}
                <style jsx>{`
                    div::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
            </div>
        </div>
    );
}
