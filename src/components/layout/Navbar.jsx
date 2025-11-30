import React, {
    useCallback,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    useEffect,
} from "react";
import { gsap } from "gsap";
import logo from "../../assets/Latsons.svg";
import "./Navbar.css";
import { Link } from "react-router-dom";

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
    onMenuOpen = () => console.log("Menu opened"),
    onMenuClose = () => console.log("Menu closed"),
    home = true,
    about = true,
    contact = true,
    products = true,
    login = true,
    signup = false,
    logout = false,
}) => {
    // ------------------------------
    // MENU ITEMS
    // ------------------------------

    const socialItems = [
        { label: "Twitter", link: "https://twitter.com" },
        { label: "GitHub", link: "https://github.com" },
        { label: "LinkedIn", link: "https://linkedin.com" },
    ];

    const items = useMemo(() => {
        const arr = [];
        if (home)
            arr.push({
                label: "Home",
                ariaLabel: "Go to home page",
                link: "/",
            });
        if (about)
            arr.push({
                label: "About",
                ariaLabel: "Learn about us",
                link: "/about",
            });
        if (products)
            arr.push({
                label: "Products",
                ariaLabel: "View products",
                link: "/products",
            });
        if (contact)
            arr.push({
                label: "Contact",
                ariaLabel: "Get in touch",
                link: "/contact",
            });
        if (login)
            arr.push({ label: "Login", ariaLabel: "Log in", link: "/login" });
        if (signup)
            arr.push({
                label: "Signup",
                ariaLabel: "Create new account",
                link: "/signup",
            });
        if (logout)
            arr.push({
                label: "Logout",
                ariaLabel: "Log out",
                link: "/logout",
            });
        return arr;
    }, [home, about, contact, products, login, signup, logout]);

    // ------------------------------
    // STATES + REFS
    // ------------------------------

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

    // ================================================
    // ⭐ 100vh SMART NAVBAR HIDE/SHOW
    // ================================================

    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);
    const hideAfter = useRef(window.innerHeight); // 100vh
    const containerRef = useRef(null);

    const handleScroll = useCallback(() => {
        const currentY = window.scrollY;

        // Hide if scrolling DOWN & passed 100vh
        if (currentY > lastScrollY.current && currentY > hideAfter.current) {
            setIsVisible(false);
        }

        // Show if scrolling UP anytime
        if (currentY < lastScrollY.current) {
            setIsVisible(true);
        }

        lastScrollY.current = currentY;
    }, []);

    useEffect(() => {
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    // Smooth GSAP visibility animation
    useLayoutEffect(() => {
        if (!containerRef.current) return;

        gsap.to(containerRef.current, {
            y: isVisible ? 0 : -120,
            duration: 0.55,
            ease: "power2.out",
        });
    }, [isVisible]);

    // ================================================
    // MENU OPEN/CLOSE LOGIC (UNCHANGED FROM YOUR VERSION)
    // ================================================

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

    // --------------------------------------
    // INITIAL GSAP SETUP (UNCHANGED)
    // --------------------------------------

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
            gsap.set(plusH, { rotate: 0, transformOrigin: "50% 50%" });
            gsap.set(plusV, { rotate: 90, transformOrigin: "50% 50%" });
            gsap.set(icon, { rotate: 0 });
            gsap.set(textInner, { yPercent: 0 });

            if (toggleBtnRef.current) {
                gsap.set(toggleBtnRef.current, { color: menuButtonColor });
            }
        });
        return () => ctx.revert();
    }, [menuButtonColor, position]);

    // --------------------------------------
    // OPEN MENU TIMELINE (UNCHANGED)
    // --------------------------------------

    const buildOpenTimeline = useCallback(() => {
        const panel = panelRef.current;
        const layers = preLayerElsRef.current;
        if (!panel) return null;

        openTlRef.current?.kill();
        closeTweenRef.current?.kill();

        itemEntranceTweenRef.current?.kill();

        const itemEls = Array.from(
            panel.querySelectorAll(".sm-panel-itemLabel")
        );
        const numberEls = Array.from(
            panel.querySelectorAll(
                ".sm-panel-list[data-numbering] .sm-panel-item"
            )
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
        if (numberEls.length) gsap.set(numberEls, { ["--sm-num-opacity"]: 0 });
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

        const lastTime = layerStates.length
            ? (layerStates.length - 1) * 0.07
            : 0;
        const panelInsertTime = lastTime + (layerStates.length ? 0.08 : 0);
        const panelDuration = 0.65;

        tl.fromTo(
            panel,
            { xPercent: panelStart },
            { xPercent: 0, duration: panelDuration, ease: "power4.out" },
            panelInsertTime
        );

        if (itemEls.length) {
            const itemsStartRatio = 0.15;
            const itemsStart =
                panelInsertTime + panelDuration * itemsStartRatio;

            tl.to(
                itemEls,
                {
                    yPercent: 0,
                    rotate: 0,
                    duration: 1,
                    ease: "power4.out",
                    stagger: { each: 0.1, from: "start" },
                },
                itemsStart
            );

            if (numberEls.length) {
                tl.to(
                    numberEls,
                    {
                        duration: 0.6,
                        ease: "power2.out",
                        ["--sm-num-opacity"]: 1,
                        stagger: { each: 0.08, from: "start" },
                    },
                    itemsStart + 0.1
                );
            }
        }

        if (socialTitle || socialLinks.length) {
            const socialsStart = panelInsertTime + panelDuration * 0.4;

            if (socialTitle) {
                tl.to(
                    socialTitle,
                    { opacity: 1, duration: 0.5, ease: "power2.out" },
                    socialsStart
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
                        stagger: { each: 0.08, from: "start" },
                    },
                    socialsStart + 0.04
                );
            }
        }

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
        } else {
            busyRef.current = false;
        }
    }, [buildOpenTimeline]);

    const playClose = useCallback(() => {
        openTlRef.current?.kill();
        openTlRef.current = null;

        itemEntranceTweenRef.current?.kill();

        const panel = panelRef.current;
        const layers = preLayerElsRef.current;
        if (!panel) return;

        const all = [...layers, panel];
        closeTweenRef.current?.kill();

        const offscreen = position === "left" ? -100 : 100;

        closeTweenRef.current = gsap.to(all, {
            xPercent: offscreen,
            duration: 0.32,
            ease: "power3.in",
            overwrite: "auto",
            onComplete: () => {
                const itemEls = Array.from(
                    panel.querySelectorAll(".sm-panel-itemLabel")
                );
                if (itemEls.length)
                    gsap.set(itemEls, { yPercent: 140, rotate: 10 });

                const numberEls = Array.from(
                    panel.querySelectorAll(
                        ".sm-panel-list[data-numbering] .sm-panel-item"
                    )
                );
                if (numberEls.length)
                    gsap.set(numberEls, { ["--sm-num-opacity"]: 0 });

                const socialTitle = panel.querySelector(".sm-socials-title");
                const socialLinks = Array.from(
                    panel.querySelectorAll(".sm-socials-link")
                );

                if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
                if (socialLinks.length)
                    gsap.set(socialLinks, { y: 25, opacity: 0 });

                busyRef.current = false;
                setClosing(false);
            },
        });
    }, [position]);

    // --------------------------------------
    // ICON + TEXT ANIMATIONS (UNCHANGED)
    // --------------------------------------

    const animateIcon = useCallback((opening) => {
        const icon = iconRef.current;
        const h = plusHRef.current;
        const v = plusVRef.current;
        if (!icon || !h || !v) return;

        spinTweenRef.current?.kill();

        if (opening) {
            spinTweenRef.current = gsap
                .timeline()
                .to(h, { rotate: 45, duration: 0.5, ease: "power4.out" }, 0)
                .to(v, { rotate: -45, duration: 0.5, ease: "power4.out" }, 0);
        } else {
            spinTweenRef.current = gsap
                .timeline()
                .to(h, { rotate: 0, duration: 0.35, ease: "power3.inOut" }, 0)
                .to(v, { rotate: 90, duration: 0.35, ease: "power3.inOut" }, 0);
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
                    ease: "power2.out",
                });
            } else {
                gsap.set(btn, { color: menuButtonColor });
            }
        },
        [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen]
    );

    const animateText = useCallback((opening) => {
        const inner = textInnerRef.current;
        if (!inner) return;

        textCycleAnimRef.current?.kill();

        const currentLabel = opening ? "Menu" : "Close";
        const targetLabel = opening ? "Close" : "Menu";

        const cycles = 3;
        const seq = [currentLabel];
        let last = currentLabel;

        for (let i = 0; i < cycles; i++) {
            last = last === "Menu" ? "Close" : "Menu";
            seq.push(last);
        }

        if (last !== targetLabel) seq.push(targetLabel);

        seq.push(targetLabel);

        setTextLines(seq);

        gsap.set(inner, { yPercent: 0 });

        const lineCount = seq.length;
        const finalShift = ((lineCount - 1) / lineCount) * 100;

        textCycleAnimRef.current = gsap.to(inner, {
            yPercent: -finalRate,
            duration: 0.5 + lineCount * 0.07,
            ease: "power4.out",
        });
    }, []);

    // --------------------------------------
    // TOGGLE MENU
    // --------------------------------------

    const toggleMenu = useCallback(() => {
        const target = !openRef.current;
        openRef.current = target;
        setOpen(target);

        if (target) {
            onMenuOpen();
            playOpen();
        } else {
            setClosing(true);
            onMenuClose();
            playClose();
        }

        animateIcon(target);
        animateColor(target);
        animateText(target);
    }, [
        playOpen,
        playClose,
        animateIcon,
        animateColor,
        animateText,
        onMenuOpen,
        onMenuClose,
    ]);

    // --------------------------------------
    // RENDER (YOUR ORIGINAL JSX)
    // --------------------------------------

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
                style={
                    accentColor ? { ["--sm-accent"]: accentColor } : undefined
                }
                data-position={position}
                data-open={open || undefined}
            >
                <div
                    ref={preLayersRef}
                    className="sm-prelayers absolute top-0 right-0 bottom-0 pointer-events-none z-[5]"
                    aria-hidden="true"
                >
                    {(() => {
                        const raw =
                            colors && colors.length
                                ? colors.slice(0, 4)
                                : ["#1e1e22", "#35353c"];

                        let arr = [...raw];
                        if (arr.length >= 3) {
                            const mid = Math.floor(arr.length / 2);
                            arr.splice(mid, 1);
                        }

                        return arr.map((c, i) => (
                            <div
                                key={i}
                                className="sm-prelayer absolute top-0 right-0 h-full w-full translate-x-0"
                                style={{ background: c }}
                            />
                        ));
                    })()}
                </div>

                <header
                    className="staggered-menu-header relative w-full flex items-center justify-between p-[2em] bg-transparent pointer-events-none z-20"
                    aria-label="Main navigation header"
                >
                    <div
                        className="sm-logo flex items-center select-none pointer-events-auto"
                        aria-label="Logo"
                    >
                        <img
                            src={logoUrl}
                            alt="Logo"
                            className="sm-logo-img block w-auto object-contain"
                            draggable={false}
                            width={110}
                            height={24}
                        />
                    </div>

                    <button
                        ref={toggleBtnRef}
                        className="sm-toggle relative inline-flex items-center gap-[0.3rem] bg-transparent border-0 cursor-pointer text-[#e9e9ef] font-medium leading-none overflow-visible pointer-events-auto"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        aria-controls="staggered-menu-panel"
                        onClick={toggleMenu}
                        type="button"
                    >
                        <span
                            ref={textWrapRef}
                            className="sm-toggle-textWrap relative inline-block h-[1em] overflow-hidden whitespace-nowrap"
                        >
                            <span
                                ref={textInnerRef}
                                className="sm-toggle-textInner flex flex-col leading-none"
                            >
                                {textLines.map((l, i) => (
                                    <span
                                        className="sm-toggle-line block h-[1em] leading-none"
                                        key={i}
                                    >
                                        {l}
                                    </span>
                                ))}
                            </span>
                        </span>

                        <span
                            ref={iconRef}
                            className="sm-icon relative w-[14px] h-[14px] shrink-0 inline-flex items-center justify-center"
                        >
                            <span
                                ref={plusHRef}
                                className="sm-icon-line absolute left-1/2 top-1/2 w-full h-[2px] bg-current rounded-[2px] -translate-x-1/2 -translate-y-1/2"
                            />
                            <span
                                ref={plusVRef}
                                className="sm-icon-line sm-icon-line-v absolute left-1/2 top-1/2 w-full h-[2px] bg-current rounded-[2px] -translate-x-1/2 -translate-y-1/2"
                            />
                        </span>
                    </button>
                </header>

                <aside
                    id="staggered-menu-panel"
                    ref={panelRef}
                    className="staggered-menu-panel absolute top-0 right-0 h-full bg-white flex flex-col p-[8em_2em_2em_2em] overflow-y-auto z-10 backdrop-blur-[12px]"
                >
                    <div className="sm-panel-inner flex-1 mt-10 flex flex-col gap-5">
                        <ul
                            className="sm-panel-list list-none m-0 p-0 flex flex-col gap-2"
                            role="list"
                            data-numbering={displayItemNumbering || undefined}
                        >
                            {items.map((it, idx) => (
                                <li
                                    className="sm-panel-itemWrap relative overflow-hidden leading-none"
                                    key={it.label + idx}
                                >
                                    <Link
                                        className="sm-panel-item relative text-black font-semibold text-[4rem] uppercase leading-none tracking-[-2px] inline-block pr-[1.4em]"
                                        to={it.link}
                                        onClick={() => toggleMenu()}
                                    >
                                        <span className="sm-panel-itemLabel inline-block">
                                            {it.label}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {displaySocials && (
                            <div className="sm-socials mt-auto pt-8 flex flex-col gap-3">
                                <h3 className="sm-socials-title text-base font-medium text-[#5227FF]">
                                    Socials
                                </h3>
                                <ul className="sm-socials-list flex gap-4 flex-wrap">
                                    {socialItems.map((s, i) => (
                                        <li key={i}>
                                            <a
                                                href={s.link}
                                                className="sm-socials-link text-[1.2rem] font-medium text-[#111]"
                                            >
                                                {s.label}
                                            </a>
                                        </li>
                                    ))}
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
