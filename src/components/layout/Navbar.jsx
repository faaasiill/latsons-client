import React, {
    useCallback,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    useEffect,
} from "react";
import { gsap } from "gsap";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/Latsons.svg";
import "./Navbar.css";
import { Link, useLocation } from "react-router-dom";

export const Navbar = ({
    position = "right",
    colors = ["#B19EEF", "#5227FF"],
    displaySocials = true,
    displayItemNumbering = true,
    className,
    logoUrl = logo,
    menuButtonColor = "#fff",
    openMenuButtonColor = "#000",
    changeMenuColorOnOpen = true,
    isFixed = false,
    accentColor = "#5227FF",

    // these props are kept but overridden by auth logic
    home = true,
    about = true,
    contact = true,
    products = true,
    signup = true,
}) => {
    // -----------------------------------------
    // AUTH + ROUTE STATE
    // -----------------------------------------
    const location = useLocation();
    const { user, logoutUser } = useAuth();
    const currentPath = location.pathname;

    // -----------------------------------------
    // MENU ITEMS BUILDER
    // -----------------------------------------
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
            if (currentPath !== "/login") arr.push({ label: "Login", link: "/login" });
            if (signup && currentPath !== "/signUp")
                arr.push({ label: "Signup", link: "/signUp" });
        }

        return arr;
    }, [home, about, contact, products, signup, user, currentPath, logoutUser]);

    // -----------------------------------------
    // STATES + REFS
    // -----------------------------------------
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
    const textWrapRef = useRef(null);
    const [textLines, setTextLines] = useState(["Menu", "Close"]);

    const openTlRef = useRef(null);
    const closeTweenRef = useRef(null);
    const spinTweenRef = useRef(null);
    const textCycleAnimRef = useRef(null);
    const colorTweenRef = useRef(null);
    const toggleBtnRef = useRef(null);
    const itemEntranceTweenRef = useRef(null);

    const busyRef = useRef(false);

    // -----------------------------------------
    // AUTO-HIDE NAVBAR ON SCROLL
    // -----------------------------------------
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);
    const hideAfter = useRef(window.innerHeight);
    const containerRef = useRef(null);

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

    useLayoutEffect(() => {
        if (!containerRef.current) return;
        gsap.to(containerRef.current, {
            y: isVisible ? 0 : -120,
            duration: 0.55,
            ease: "power2.out",
        });
    }, [isVisible]);

    // -----------------------------------------
    // MENU OPEN / CLOSE STATE HANDLING
    // -----------------------------------------
    useEffect(() => {
        if (open) {
            const scrollY = window.scrollY;
            document.body.style.position = "fixed";
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = "0";
            document.body.style.right = "0";
            document.body.style.overflow = "hidden";
            document.body.dataset.scrollY = scrollY;
        } else {
            const scrollY = document.body.dataset.scrollY || "0";
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.overflow = "";
            window.scrollTo(0, parseInt(scrollY || "0"));
        }
    }, [open]);

    // -----------------------------------------
    // INITIAL GSAP SETUP
    // -----------------------------------------
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            const panel = panelRef.current;
            const preContainer = preLayersRef.current;
            const plusH = plusHRef.current;
            const plusV = plusVRef.current;
            const icon = iconRef.current;
            const textInner = textInnerRef.current;

            if (!panel || !plusH || !plusV || !icon || !textInner) return;

            let preLayers = [];
            if (preContainer) {
                preLayers = Array.from(
                    preContainer.querySelectorAll(".sm-prelayer")
                );
            }
            preLayerElsRef.current = preLayers;

            const offscreen = position === "left" ? -100 : 100;

            gsap.set([panel, ...preLayers], { xPercent: offscreen });
            gsap.set(plusH, { rotate: 0 });
            gsap.set(plusV, { rotate: 90 });
            gsap.set(icon, { rotate: 0 });
            gsap.set(textInner, { yPercent: 0 });

            if (toggleBtnRef.current) {
                gsap.set(toggleBtnRef.current, { color: menuButtonColor });
            }
        });
        return () => ctx.revert();
    }, [menuButtonColor, position]);

    // -----------------------------------------
    // MENU TOGGLES
    // -----------------------------------------
    const buildOpenTimeline = useCallback(() => {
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
                { xPercent: ls.start },
                { xPercent: 0, duration: 0.5, ease: "power4.out" },
                i * 0.07
            );
        });

        const panelInsert = layerStates.length * 0.07 + 0.1;

        tl.fromTo(
            panel,
            { xPercent: panelStart },
            { xPercent: 0, duration: 0.65, ease: "power4.out" },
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

        tl.to(
            socialTitle,
            { opacity: 1, duration: 0.5, ease: "power2.out" },
            panelInsert + 0.4
        );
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

        openTlRef.current = tl;
        return tl;
    }, [position]);

    const playOpen = useCallback(() => {
        if (busyRef.current) return;
        busyRef.current = true;

        const tl = buildOpenTimeline();
        if (tl) {
            tl.eventCallback("onComplete", () => {
                busyRef.current = false;
            });
            tl.play(0);
        }
    }, [buildOpenTimeline]);

    const playClose = useCallback(() => {
        openTlRef.current?.kill();

        const panel = panelRef.current;
        const layers = preLayerElsRef.current;

        if (!panel) return;

        const offscreen = position === "left" ? -100 : 100;

        closeTweenRef.current = gsap.to([...layers, panel], {
            xPercent: offscreen,
            duration: 0.32,
            ease: "power3.in",
            overwrite: "auto",
            onComplete: () => {
                busyRef.current = false;
                setClosing(false);
            },
        });
    }, [position]);

    const animateIcon = useCallback((opening) => {
        const h = plusHRef.current;
        const v = plusVRef.current;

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
    }, []);

    const animateColor = useCallback(
        (opening) => {
            const btn = toggleBtnRef.current;
            if (!btn) return;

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
        [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen]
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

    // -----------------------------------------
    // RENDER
    // -----------------------------------------
    return (
        <div
            ref={containerRef}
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
                style={accentColor ? { ["--sm-accent"]: accentColor } : undefined}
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
                            className="sm-prelayer absolute top-0 right-0 h-full w-full translate-x-0"
                            style={{ background: c }}
                        />
                    ))}
                </div>

                {/* NAV HEADER */}
                <header className="staggered-menu-header flex justify-between p-[2em] pointer-events-none z-20">
                    <Link to="/" className="pointer-events-auto">
                        <img src={logoUrl} width={110} alt="Logo" />
                    </Link>

                    {/* MENU TOGGLE BTN */}
                    <button
                        ref={toggleBtnRef}
                        className="sm-toggle inline-flex items-center gap-[0.3rem] pointer-events-auto"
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

                        <span ref={iconRef} className="sm-icon w-[14px] h-[14px]">
                            <span
                                ref={plusHRef}
                                className="sm-icon-line absolute w-full h-[2px] bg-current"
                            />
                            <span
                                ref={plusVRef}
                                className="sm-icon-line absolute w-full h-[2px] bg-current"
                            />
                        </span>
                    </button>
                </header>

                {/* MENU PANEL */}
                <aside
                    id="staggered-menu-panel"
                    ref={panelRef}
                    className="staggered-menu-panel absolute top-0 right-0 h-full bg-white flex flex-col p-[8em_2em_2em_2em] overflow-y-auto z-10"
                >
                    <div className="sm-panel-inner flex-1 mt-10 flex flex-col gap-5">
                        <ul className="sm-panel-list flex flex-col gap-2">
                            {items.map((it, idx) => (
                                <li key={idx} className="sm-panel-itemWrap overflow-hidden">
                                    <Link
                                        className="sm-panel-item text-black font-semibold text-[4rem] uppercase"
                                        to={it.onClick ? "#" : it.link}
                                        onClick={() => {
                                            toggleMenu();
                                            if (it.onClick) it.onClick();
                                        }}
                                    >
                                        <span className="sm-panel-itemLabel">{it.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {displaySocials && (
                            <div className="sm-socials mt-auto pt-8">
                                <h3 className="sm-socials-title text-[#5227FF] text-base">
                                    Socials
                                </h3>
                                <ul className="sm-socials-list flex gap-4 flex-wrap">
                                    <li><a href="https://twitter.com">Twitter</a></li>
                                    <li><a href="https://github.com">GitHub</a></li>
                                    <li><a href="https://linkedin.com">LinkedIn</a></li>
                                </ul>
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Navbar;
