import "./Footer.css";
import img from "../../assets/thanks.svg";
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

        function createComet() {
            const comet = document.createElement("div");
            comet.classList.add("comet");

            comet.style.left = Math.random() * 100 + "%";

            comet.style.animationDuration = 3 + Math.random() * 2 + "s";

            comet.style.height = 60 + Math.random() * 60 + "px";

            container.appendChild(comet);

            setTimeout(() => comet.remove(), 5000);
        }

        const interval = setInterval(createComet, 400);

        return () => clearInterval(interval);
    }, []);
    return (
        <footer className="relative mt-20 w-full overflow-hidden h-[550px] sm:h-[480px] md:h-[300px] md:w-[90%] md:mx-auto flex flex-col items-center md:items-start md:justify-center px-4 md:px-12">
            <div
                id="comet-container"
                className="absolute inset-0 overflow-hidden z-0 pointer-events-none"
            ></div>

            {/* TEXT BLOCK */}
            <div className="text-amber-50 text-center md:text-left tracking-tight leading-tight flex flex-col mx-auto md:mx-0 font-extralight mb-5 mt-10 md:mb-3 max-w-[250px]">
                <h1 className="text-7xl md:text-[130px] font-bold tracking-tighter">
                    Latsons
                    <span className="text-2xl md:text-3xl pl-1 font-extralight">
                        ©
                    </span>
                </h1>

                <p>Experience the future of mobile accessories with Latsons.</p>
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

            {/* IMAGE */}
            <img
                src={img}
                alt="iphone image"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-auto md:left-auto md:translate-x-0 md:right-0 md:w-auto md:h-full md:max-h-[500px] object-contain pointer-events-none select-none"
            />
        </footer>
    );
};

export default Footer;
