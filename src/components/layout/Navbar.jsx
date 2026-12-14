import React, {
    useCallback,
    useMemo,
    useRef,
    useState,
    useEffect,
} from "react";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";
import { Link, useLocation } from "react-router-dom";

const loadGsap = () => import("gsap").then((m) => m.gsap || m.default);

export const Navbar = ({
    position = "right",
    colors = ["#B19EEF", "#5227FF"],
    className,
    menuButtonColor = "#fff",
    openMenuButtonColor = "#000",
    changeMenuColorOnOpen = true,
    isFixed = false,
    accentColor = "#5227FF",

    home = true,
    about = true,
    contact = true,
    products = true,
    signup = true,
}) => {
    // AUTH + ROUTE STATE
    const location = useLocation();
    const { user, logoutUser } = useAuth();
    const currentPath = location.pathname;

    // MENU ITEMS BUILDER
    const items = useMemo(() => {
        const arr = [];

        const push = (path, label) => {
            if (currentPath !== path) {
                arr.push({ label, link: path });
            }
        };

        // PUBLIC PAGES
        if (home) push("/", "Home");
        if (about) push("/aboutUs", "About");
        if (products) push("/products", "Products");
        if (contact) push("/contactUs", "Contact");

        // AUTH
        if (user) {
            arr.push({
                label: "Logout",
                link: "#",
                onClick: logoutUser,
            });
        } else {
            if (currentPath !== "/login")
                arr.push({ label: "Login", link: "/login" });
            if (signup && currentPath !== "/signUp")
                arr.push({ label: "Signup", link: "/signUp" });
        }

        return arr;
    }, [home, about, contact, products, signup, user, currentPath, logoutUser]);

    // STATES + REFS
    const [closing, setClosing] = useState(false);
    const [open, setOpen] = useState(false);
    const openRef = useRef(false);

    const panelRef = useRef(null);
    const preLayersRef = useRef(null);
    const preLayerElsRef = useRef([]);

    const plusHRef = useRef(null);
    const plusVRef = useRef(null);
    const iconRef = useRef(null);

    const textInnerRef = useRef(null);
    const [textLines] = useState(["Menu", "Close"]);

    const openTlRef = useRef(null);
    const closeTweenRef = useRef(null);
    const spinTweenRef = useRef(null);
    const colorTweenRef = useRef(null);
    const toggleBtnRef = useRef(null);

    const busyRef = useRef(false);
    const gsapInitRef = useRef(false);
    const gsapInitPromiseRef = useRef(null);
    const [gsapReady, setGsapReady] = useState(false);

    // AUTO-HIDE NAVBAR ON SCROLL
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);
    const hideAfter = useRef(
        typeof window !== "undefined" ? window.innerHeight : 800
    );

    const handleScroll = useCallback(() => {
        const currentY = window.scrollY;

        if (currentY > lastScrollY.current && currentY > hideAfter.current) {
            setIsVisible(false);
        }
        if (currentY < lastScrollY.current) {
            setIsVisible(true);
        }

        lastScrollY.current = currentY;
    }, []);

    useEffect(() => {
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    // MENU OPEN / CLOSE STATE HANDLING
    useEffect(() => {
        if (open) {
            const scrollY = window.scrollY;
            document.body.style.position = "fixed";
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = "0";
            document.body.style.right = "0";
            document.body.style.overflow = "hidden";
            document.body.dataset.scrollY = scrollY;
        } else if (document.body.dataset.scrollY !== undefined) {
            const scrollY = document.body.dataset.scrollY || "0";
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.overflow = "";
            delete document.body.dataset.scrollY;
            window.scrollTo(0, parseInt(scrollY || "0", 10));
        }
    }, [open]);

    const ensureGsapInit = useCallback(async () => {
        if (gsapInitRef.current) {
            return await loadGsap();
        }
        if (gsapInitPromiseRef.current) {
            return await gsapInitPromiseRef.current;
        }

        gsapInitPromiseRef.current = (async () => {
            const gsap = await loadGsap();
            const panel = panelRef.current;
            const preContainer = preLayersRef.current;
            const plusH = plusHRef.current;
            const plusV = plusVRef.current;
            const icon = iconRef.current;
            const textInner = textInnerRef.current;

            if (panel && plusH && plusV && icon && textInner) {
                const preLayers = preContainer
                    ? Array.from(preContainer.querySelectorAll(".sm-prelayer"))
                    : [];
                preLayerElsRef.current = preLayers;

                const offscreen = position === "left" ? -100 : 100;
                gsap.set([panel, ...preLayers], { x: 0, xPercent: offscreen });
                [panel, ...preLayers].forEach((el) =>
                    el.classList.remove("sm-init-hidden")
                );
                gsap.set(plusH, { rotate: 0 });
                gsap.set(plusV, { rotate: 90 });
                gsap.set(icon, { rotate: 0 });
                gsap.set(textInner, { yPercent: 0 });
            }

            gsapInitRef.current = true;
            setGsapReady(true);
            return gsap;
        })();

        return await gsapInitPromiseRef.current;
    }, [position]);

    // MENU TOGGLES
    const buildOpenTimeline = useCallback((gsap) => {
        const panel = panelRef.current;
        const layers = preLayerElsRef.current;
        if (!panel) return null;

        openTlRef.current?.kill();
        closeTweenRef.current?.kill();

        const itemEls = Array.from(
            panel.querySelectorAll(".sm-panel-itemLabel")
        );
        const socialTitle = panel.querySelector(".sm-socials-title");
        const socialLinks = Array.from(
            panel.querySelectorAll(".sm-socials-link")
        );

        const layerStates = layers.map((el) => ({
            el,
            start: Number(gsap.getProperty(el, "xPercent")),
        }));

        const panelStart = Number(gsap.getProperty(panel, "xPercent"));

        if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });

        if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
        if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });

        const tl = gsap.timeline({ paused: true });

        layerStates.forEach((ls, i) => {
            tl.fromTo(
                ls.el,
                { x: 0, xPercent: ls.start },
                { x: 0, xPercent: 0, duration: 0.5, ease: "power4.out" },
                i * 0.07
            );
        });

        const panelInsert = layerStates.length * 0.07 + 0.1;

        tl.fromTo(
            panel,
            { x: 0, xPercent: panelStart },
            { x: 0, xPercent: 0, duration: 0.65, ease: "power4.out" },
            panelInsert
        );

        tl.to(
            itemEls,
            {
                yPercent: 0,
                rotate: 0,
                duration: 1,
                ease: "power4.out",
                stagger: { each: 0.1 },
            },
            panelInsert + 0.15
        );

        if (socialTitle) {
            tl.to(
                socialTitle,
                { opacity: 1, duration: 0.5, ease: "power2.out" },
                panelInsert + 0.4
            );
        }
        if (socialLinks.length) {
            tl.to(
                socialLinks,
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.55,
                    ease: "power3.out",
                    stagger: { each: 0.08 },
                },
                panelInsert + 0.45
            );
        }

        openTlRef.current = tl;
        return tl;
    }, []);

    const playOpen = useCallback(async () => {
        if (busyRef.current) return;
        busyRef.current = true;

        const gsap = await ensureGsapInit();
        const tl = buildOpenTimeline(gsap);
        if (tl) {
            tl.eventCallback("onComplete", () => {
                busyRef.current = false;
            });
            tl.play(0);
        } else {
            busyRef.current = false;
        }
    }, [ensureGsapInit, buildOpenTimeline]);

    const playClose = useCallback(async () => {
        openTlRef.current?.kill();
        busyRef.current = false;

        const panel = panelRef.current;
        const layers = preLayerElsRef.current;

        if (!panel) return;

        const gsap = await ensureGsapInit();
        const offscreen = position === "left" ? -100 : 100;

        closeTweenRef.current = gsap.to([...layers, panel], {
            x: 0,
            xPercent: offscreen,
            duration: 0.32,
            ease: "power3.in",
            overwrite: "auto",
            onComplete: () => {
                busyRef.current = false;
                setClosing(false);
            },
        });
    }, [position, ensureGsapInit]);

    const animateIcon = useCallback(
        async (opening) => {
            const h = plusHRef.current;
            const v = plusVRef.current;
            if (!h || !v) return;

            const gsap = await ensureGsapInit();
            spinTweenRef.current?.kill();

            if (opening) {
                spinTweenRef.current = gsap
                    .timeline()
                    .to(h, { rotate: 45, duration: 0.5 }, 0)
                    .to(v, { rotate: -45, duration: 0.5 }, 0);
            } else {
                spinTweenRef.current = gsap
                    .timeline()
                    .to(h, { rotate: 0, duration: 0.35 }, 0)
                    .to(v, { rotate: 90, duration: 0.35 }, 0);
            }
        },
        [ensureGsapInit]
    );

    const animateColor = useCallback(
        async (opening) => {
            const btn = toggleBtnRef.current;
            if (!btn) return;

            const gsap = await ensureGsapInit();
            colorTweenRef.current?.kill();

            const targetColor = opening ? openMenuButtonColor : menuButtonColor;

            if (changeMenuColorOnOpen) {
                colorTweenRef.current = gsap.to(btn, {
                    color: targetColor,
                    delay: 0.18,
                    duration: 0.3,
                });
            }
        },
        [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen, ensureGsapInit]
    );

    const toggleMenu = useCallback(() => {
        const next = !openRef.current;
        openRef.current = next;
        setOpen(next);

        if (next) {
            playOpen();
        } else {
            setClosing(true);
            playClose();
        }

        animateIcon(next);
        animateColor(next);
    }, [playOpen, playClose, animateIcon, animateColor]);

    const offscreenClass = gsapReady ? "" : "sm-init-hidden";

    // RENDER
    return (
        <div
            style={{
                transform: isVisible ? undefined : "translateY(-120px)",
                transition: "transform 0.55s ease-out",
            }}
            className={`sm-scope z-[150] ${
                isFixed
                    ? `fixed top-0 left-0 w-screen ${
                          open || closing
                              ? "h-screen overflow-hidden"
                              : "h-auto overflow-visible"
                      }`
                    : "relative w-full"
            }`}
        >
            <div
                className={
                    (className ? className + " " : "") +
                    "staggered-menu-wrapper relative w-full"
                }
                style={
                    accentColor ? { ["--sm-accent"]: accentColor } : undefined
                }
                data-position={position}
                data-open={open || undefined}
            >
                {/* COLOR LAYERS */}
                <div
                    ref={preLayersRef}
                    className="sm-prelayers absolute top-0 right-0 bottom-0 pointer-events-none z-[5]"
                >
                    {colors.slice(0, 3).map((c, i) => (
                        <div
                            key={i}
                            className={`sm-prelayer absolute top-0 right-0 h-full w-full ${offscreenClass}`}
                            style={{ background: c }}
                        />
                    ))}
                </div>

                {/* NAV HEADER */}
                <header className="staggered-menu-header flex justify-between p-[2em] pointer-events-none z-20">
                    <Link
                        to="/"
                        className="pointer-events-auto select-none inline-flex flex-col items-center gap-0.5"
                    >
                        <img
                            src="/latsons_logo.svg"
                            width={32}
                            height={32}
                            alt=""
                            className={`w-7 h-7 sm:w-8 sm:h-8 object-contain transition-all duration-300 ${
                                open ? "invert lg:invert-0" : ""
                            }`}
                        />
                        <span
                            className={`inline-flex items-baseline gap-[0.25em] text-sm sm:text-lg tracking-tighter uppercase leading-none transition-colors duration-300 ${
                                open ? "text-black lg:text-white" : "text-white"
                            }`}
                        >
                            <span className="font-bold">LATSONS</span>{" "}
                            <span className="font-extralight">
                                ORIGINALS
                            </span>
                        </span>
                    </Link>

                    {/* MENU TOGGLE BTN */}
                    <button
                        ref={toggleBtnRef}
                        style={{ color: menuButtonColor }}
                        className="sm-toggle inline-flex items-center gap-[0.3rem] pointer-events-auto"
                        onMouseEnter={() => {
                            loadGsap();
                        }}
                        onClick={toggleMenu}
                    >
                        <span className="sm-toggle-textWrap h-[1em] overflow-hidden">
                            <span
                                ref={textInnerRef}
                                className="sm-toggle-textInner flex flex-col"
                            >
                                {textLines.map((l, i) => (
                                    <span key={i}>{l}</span>
                                ))}
                            </span>
                        </span>

                        <span
                            ref={iconRef}
                            className="sm-icon w-[14px] h-[14px]"
                        >
                            <span
                                ref={plusHRef}
                                className="sm-icon-line absolute w-full h-[2px] bg-current"
                            />
                            <span
                                ref={plusVRef}
                                className={`sm-icon-line absolute w-full h-[2px] bg-current ${
                                    gsapReady ? "" : "sm-icon-line-v-init"
                                }`}
                            />
                        </span>
                    </button>
                </header>

                {/* MENU PANEL */}
                <aside
                    id="staggered-menu-panel"
                    ref={panelRef}
                    className={`staggered-menu-panel absolute top-0 right-0 h-full bg-white flex flex-col p-[8em_2em_2em_2em] overflow-y-auto z-10 ${offscreenClass}`}
                >
                    <div className="sm-panel-inner flex-1 mt-10 flex flex-col gap-5">
                        <ul className="sm-panel-list flex flex-col gap-2">
                            {items.map((it, idx) => (
                                <li
                                    key={idx}
                                    className="sm-panel-itemWrap overflow-hidden"
                                >
                                    <Link
                                        className="sm-panel-item text-black font-semibold text-[4rem] uppercase"
                                        to={it.onClick ? "#" : it.link}
                                        onClick={() => {
                                            toggleMenu();
                                            if (it.onClick) it.onClick();
                                        }}
                                    >
                                        <span className="sm-panel-itemLabel">
                                            {it.label}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Navbar;