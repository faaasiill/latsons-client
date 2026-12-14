import "./Footer.css";
import {
    Instagram,
    Linkedin,
    Facebook,
    Twitter,
    MessageCircle,
} from "lucide-react";
import { useEffect } from "react";

const Footer = () => {
    useEffect(() => {
        const container = document.getElementById("comet-container");
        const footer = container?.closest("footer");
        if (!container || !footer) return;

        let interval = null;

        function createComet() {
            const comet = document.createElement("div");
            comet.classList.add("comet");

            comet.style.left = Math.random() * 100 + "%";
            comet.style.animationDuration = 3 + Math.random() * 2 + "s";
            comet.style.height = 60 + Math.random() * 60 + "px";

            container.appendChild(comet);

            setTimeout(() => comet.remove(), 5000);
        }

        const start = () => {
            if (!interval) interval = setInterval(createComet, 400);
        };
        const stop = () => {
            if (interval) {
                clearInterval(interval);
                interval = null;
            }
        };

        let observer;
        if (typeof IntersectionObserver !== "undefined") {
            observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) start();
                    else stop();
                },
                { rootMargin: "200px" }
            );
            observer.observe(footer);
        } else {
            start();
        }

        return () => {
            stop();
            observer?.disconnect();
        };
    }, []);
    return (
        <footer className="relative mt-20 w-full overflow-hidden h-[550px] sm:h-[480px] md:h-[300px] md:w-[90%] md:mx-auto flex flex-col items-center md:items-start md:justify-center px-4 md:px-12">
            <div
                id="comet-container"
                className="absolute inset-0 overflow-hidden z-0 pointer-events-none"
            ></div>

            {/* TEXT BLOCK */}
            <div className="text-amber-50 text-center md:text-left tracking-tight leading-tight flex flex-col mx-auto md:mx-0 font-extralight mb-5 mt-10 md:mb-3 max-w-[460px]">
                <h1 className="text-3xl sm:text-4xl md:text-5xl tracking-tighter uppercase whitespace-nowrap">
                    <span className="font-bold">LATSONS</span>{" "}
                    <span className="font-extralight">
                        ORIGINALS
                    </span>
                    <span className="text-lg md:text-xl pl-1 font-extralight align-top">
                        ©
                    </span>
                </h1>

                <p className="mt-2">
                    Quality Charging Accessories. Reliable Everyday Connections.
                </p>
            </div>

            {/* SOCIAL ICONS */}
            <div className="flex gap-5 justify-center md:justify-start pt-4">
                <span className="filter drop-shadow-[0_0_10px_rgba(255,0,90,1)]">
                    <a href="https://www.instagram.com/latsons_originals"><Instagram className="text-rose-500 stroke-[1]" /></a>
                </span>

                <span className="filter drop-shadow-[0_0_10px_rgba(0,110,255,1)]">
                    <a href="https://in.linkedin.com/in/latsons-originals-458b63371"><Linkedin className="text-blue-500 stroke-[1]" /></a>
                </span>

                <span className="filter drop-shadow-[0_0_10px_rgba(0,70,255,1)]">
                    <a href="https://www.facebook.com/share/17cRnSNJfz/?mibextid=wwXIfr"><Facebook className="text-blue-700 stroke-[1]" /></a>
                </span>

                {/* <span className="filter drop-shadow-[0_0_10px_rgba(0,200,255,1)]">
                    <a href=""><Twitter className="text-blue-300 stroke-[1]" /></a>
                </span> */}

                <span className="filter drop-shadow-[0_0_10px_rgba(0,255,120,1)]">
                    <a href="https://wa.me/+917558005779"><MessageCircle className="text-green-500 stroke-[1]" /></a>
                </span>
            </div>

            {/* COPYRIGHT */}
            <p className="text-amber-50 opacity-60 text-xs font-normal text-center pt-5 md:absolute md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:pt-0">
                ©2012 Latsons Originals | All rights reserved.
            </p>
        </footer>
    );
};

export default Footer;
