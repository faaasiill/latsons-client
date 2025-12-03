import React, { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getAllProducts } from "../../firebase/productService";
import { useNavigate } from "react-router-dom";
import { useAlert } from "../../context/AlertContext";
import Spinner from "../../components/common/Spinner";

gsap.registerPlugin(ScrollTrigger);

const CARD_WIDTH = 344;
const AUTO_SPEED = 0.05;
const MOMENTUM_MULT = 300;

export default function Featured() {
    const [activeTab, setActiveTab] = useState(0);
    const [mobilesData, setMobilesData] = useState([]);
    const [accessoriesData, setAccessoriesData] = useState([]);
    const [loading, setLoading] = useState(true);

    const tabs = ["Mobiles", "Accessories"];
    const navigate = useNavigate();
    const { showWarning } = useAlert();

    /* ----------------------------------------------
    FETCH PRODUCTS
    ---------------------------------------------- */
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);

                const mobiles = await getAllProducts({
                    category: "mobiles",
                    isListed: true,
                    limitCount: 10,
                    orderByField: "createdAt",
                    orderDirection: "desc",
                });

                const accessories = await getAllProducts({
                    category: "accessories",
                    isListed: true,
                    limitCount: 10,
                    orderByField: "createdAt",
                    orderDirection: "desc",
                });

                setMobilesData(transformProducts(mobiles));
                setAccessoriesData(transformProducts(accessories));
            } catch (err) {
                console.log(err);
                showWarning("Failed to load featured products.");
            } finally {
                setLoading(false);

                // IMPORTANT: refresh ScrollTrigger AFTER load
                setTimeout(() => ScrollTrigger.refresh(), 100);
            }
        };

        fetchProducts();
    }, []);

    const transformProducts = (products) => {
        return products.map((product, index) => {
            const firstVariant = product.variants?.[0];
            const price = firstVariant?.price || 0;
            const image = product.baseImages?.[0] || "";
            const subtitle =
                product.keyFeatures?.[0] ||
                product.description?.substring(0, 50) ||
                "Discover amazing features";

            const accents = [
                "from-blue-500 to-purple-600",
                "from-cyan-400 to-blue-500",
                "from-purple-400 to-pink-500",
                "from-gray-300 to-gray-500",
                "from-pink-400 to-rose-500",
                "from-slate-600 to-slate-800",
                "from-indigo-500 to-purple-600",
                "from-emerald-400 to-teal-500",
                "from-green-400 to-emerald-500",
                "from-blue-300 to-slate-400",
            ];

            return {
                id: product.id,
                name: product.name,
                subtitle,
                price: `₹${price.toLocaleString("en-IN")}`,
                image,
                accent: accents[index % accents.length],
                productData: product,
            };
        });
    };

    const currentData = activeTab === 0 ? mobilesData : accessoriesData;
    const tripleData =
        currentData.length > 0
            ? [...currentData, ...currentData, ...currentData]
            : [];

    /* ----------------------------------------------
    GSAP BASE
    ---------------------------------------------- */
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

    const wrap = (pos, setWidth) => {
        while (pos <= -setWidth * 2) pos += setWidth;
        while (pos > 0) pos -= setWidth;
        return pos;
    };

    /* ----------------------------------------------
    AUTO-SCROLL
    ---------------------------------------------- */
    useEffect(() => {
        if (!trackRef.current || currentData.length === 0) return;

        quickSetRef.current = gsap.quickSetter(trackRef.current, "x", "px");

        const setWidth = currentData.length * CARD_WIDTH;
        sRef.current.position = -setWidth;
        quickSetRef.current(sRef.current.position);

        const tick = (time, delta) => {
            if (!sRef.current.isDragging) {
                sRef.current.position -= AUTO_SPEED * delta;
                sRef.current.position = wrap(sRef.current.position, setWidth);
                quickSetRef.current(sRef.current.position);
            }
        };

        gsap.ticker.add(tick);

        return () => {
            gsap.ticker.remove(tick);
            gsap.killTweensOf(trackRef.current);
        };
    }, [currentData.length]);

    /* ----------------------------------------------
    DRAG
    ---------------------------------------------- */
    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport || currentData.length === 0) return;

        const onDown = (e) => {
            if (e.target.closest("button, a")) return; // don't drag over buttons

            if (e.pointerType === "mouse" && e.button !== 0) return;

            try {
                viewport.setPointerCapture(e.pointerId);
            } catch {}

            const s = sRef.current;
            s.isDragging = true;
            s.startX = e.clientX;
            s.startPos = s.position;
            s.lastVelPos = s.position;
            s.lastVelTime = performance.now();

            gsap.killTweensOf(trackRef.current);
            viewport.style.cursor = "grabbing";
        };

        const onMove = (e) => {
            const s = sRef.current;
            if (!s.isDragging) return;

            const dx = e.clientX - s.startX;
            const setWidth = currentData.length * CARD_WIDTH;

            s.position = wrap(s.startPos + dx, setWidth);
            quickSetRef.current(s.position);

            const now = performance.now();
            if (now - s.lastVelTime > 16) {
                s.lastVelPos = s.position;
                s.lastVelTime = now;
            }
        };

        const onUp = (e) => {
            const s = sRef.current;
            if (!s.isDragging) return;
            s.isDragging = false;

            try {
                viewport.releasePointerCapture(e.pointerId);
            } catch {}

            const now = performance.now();
            const dt = Math.max(1, now - s.lastVelTime);
            const velocity = (s.position - s.lastVelPos) / dt;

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
            });

            viewport.style.cursor = "grab";
        };

        viewport.addEventListener("pointerdown", onDown);
        viewport.addEventListener("pointermove", onMove, { passive: true });
        viewport.addEventListener("pointerup", onUp);
        viewport.addEventListener("pointercancel", onUp);

        viewport.style.cursor = "grab";

        return () => {
            viewport.removeEventListener("pointerdown", onDown);
            viewport.removeEventListener("pointermove", onMove);
            viewport.removeEventListener("pointerup", onUp);
            viewport.removeEventListener("pointercancel", onUp);
        };
    }, [currentData.length]);

    /* ----------------------------------------------
    TAB SWIPE
    ---------------------------------------------- */
    const tabPointer = useRef({ dragging: false, startX: 0 });

    const onTabDown = (e) => {
        tabPointer.current.dragging = true;
        tabPointer.current.startX = e.touches?.[0]?.pageX ?? e.pageX;
    };

    const onTabUp = (e) => {
        if (!tabPointer.current.dragging) return;
        tabPointer.current.dragging = false;

        const endX = e.changedTouches?.[0]?.pageX ?? e.pageX;
        const dist = tabPointer.current.startX - endX;

        if (Math.abs(dist) > 50) {
            if (dist > 0 && activeTab < tabs.length - 1)
                setActiveTab((v) => v + 1);
            else if (dist < 0 && activeTab > 0)
                setActiveTab((v) => v - 1);
        }
    };

    /* ----------------------------------------------
    BUY NOW
    ---------------------------------------------- */
    const handleBuyNow = (product) => {
        if (!product?.id) {
            showWarning("Unable to open product details.");
            return;
        }
        navigate(`/products/${product.id}`);
    };

    /* ----------------------------------------------
    IMPORTANT FIX: REMOVE GPU TRANSFORM FROM WRAPPER
    ---------------------------------------------- */
    const gpuWrapStyle = {
        willChange: "transform",
        contain: "layout paint",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
    };

    /* ----------------------------------------------
    RENDER
    ---------------------------------------------- */

    if (loading) return <Spinner />;

    return (
        <div className="min-h-screen bg-black text-white overflow-hidden">
            <div style={gpuWrapStyle}>
                <div className="max-w-[1400px] mx-auto px-6 py-16">
                    {/* TABS */}
                    <div className="flex justify-center mb-12 mt-10">
                        <div
                            className="relative flex gap-10 select-none cursor-pointer pb-2"
                            onPointerDown={onTabDown}
                            onPointerUp={onTabUp}
                            onTouchStart={onTabDown}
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
                                        <span className="absolute left-0 right-0 -bottom-0 h-[1px] bg-white rounded-full" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* EMPTY UI */}
                    {currentData.length === 0 && (
                        <div className="h-[400px] flex items-center justify-center text-gray-600 text-sm ">
                            No products available in this category yet.
                        </div>
                    )}

                    {/* CAROUSEL */}
                    {currentData.length > 0 && (
                        <div className="relative tracking-tighter -mx-6">
                            <div ref={viewportRef} className="overflow-hidden px-6">
                                <div ref={trackRef} className="flex gap-6">
                                    {tripleData.map((item, idx) => (
                                        <article
                                            key={`${item.id}-${idx}`}
                                            className="
                                                flex-shrink-0 w-[320px] h-[480px] rounded-3xl
                                                overflow-hidden relative group select-none shadow-sm
                                            "
                                            draggable={false}
                                            style={{
                                                transform: "translateZ(0)",
                                                willChange: "transform",
                                                contain: "paint",
                                            }}
                                        >
                                            {/* IMAGE */}
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="absolute inset-0 w-full h-full object-cover"
                                                loading="lazy"
                                                decoding="async"
                                                draggable="false"
                                                onError={(e) =>
                                                    (e.target.src =
                                                        "https://via.placeholder.com/320x480?text=Product+Image")
                                                }
                                            />

                                            {/* BLUR OVERLAY */}
                                            <div
                                                className="absolute bottom-0 left-0 w-full pointer-events-none z-10"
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
                                            <div
                                                className="
                                                    absolute bottom-0 left-0 w-full h-[50%] px-8 pb-8 pt-6
                                                    flex flex-col z-20 pointer-events-auto
                                                "
                                            >
                                                <div className="flex-grow" />

                                                <div className="space-y-1 mb-3">
                                                    <h3 className="text-3xl font-semibold -mb-1 tracking-tight text-white">
                                                        {item.name}
                                                    </h3>
                                                    <p className="text-base text-gray-200 line-clamp-2">
                                                        {item.subtitle}
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <div className="text-3xl text-white">
                                                        {item.price}
                                                    </div>

                                                    <button
                                                        onClick={() =>
                                                            handleBuyNow(item.productData)
                                                        }
                                                        className="
                                                            px-5 py-3 rounded-full font-bold text-sm bg-white text-black
                                                            hover:bg-gray-100 transition-all transform hover:scale-[1.05] active:scale-95
                                                        "
                                                    >
                                                        Buy Now
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                div::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
}
