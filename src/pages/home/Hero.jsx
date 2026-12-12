import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SplitText from "../../components/text/SplitText";
import StarButton from "../../components/button/StarBackground";

import logo from "../../assets/latsons_logo.svg";

const Hero = () => {
    return (
        <div className="relative w-full h-screen overflow-hidden bg-black">
            {/* MOVING GRID */}
            <div className="absolute inset-0 z-10 overflow-hidden">
                <div className="moving-grid"></div>
            </div>

            {/* LOGO BEHIND TEXT */}
            <img
                src={logo}
                alt="logo"
                className="
                    absolute 
                    top-1/2 left-1/2
                    -translate-x-1/2 -translate-y-1/2
                    w-[90vh]
                    opacity-10 
                    pointer-events-none
                    z-20
                "
                style={{
                    filter: "drop-shadow(0 0 25px rgba(255,255,255,0.5))",
                }}
            />

            {/* HERO CONTENT */}
            <div className="absolute inset-0 flex justify-center items-center z-40 px-4 md:px-20">
                <div className="flex flex-col gap-8 max-w-4xl items-center text-center">
                    <SplitText
                        text="Stay Connected, Charge Faster."
                        data-speed="1.2"
                        className="text-gray-300 tracking-tighter text-3xl md:text-7xl font-extralight text-center"
                    />
                    <p className="text-gray-400 text-base md:text-xl font-light tracking-tight text-center max-w-xl">
                        Discover premium-quality charging adapters and cables designed to power your everyday devices.
                    </p>
                    <Link to={"/products"}>
                        <StarButton
                            text="Explore Products"
                            className="w-[165px] h-10 mx-auto"
                        />
                    </Link>
                </div>
            </div>

            {/* BOTTOM SHADOW */}
            <div className="absolute bottom-0 left-0 w-full h-[250px] bg-gradient-to-t from-black/100 to-transparent z-50"></div>
        </div>
    );
};

export default Hero;
