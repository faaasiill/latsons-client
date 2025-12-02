import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SplitText from "../../components/text/SplitText";
import StarButton from "../../components/button/StarBackground";

import imgOne from "../../assets/1.svg";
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
            <div className="absolute inset-0 flex justify-center md:justify-start z-40 px-4 md:px-20 items-start pt-28 pb-[45vh] md:items-center md:pt-0 md:pb-0">
                <div className="flex flex-col gap-8 md:max-w-[50vw] items-center md:items-start">
                    <SplitText
                        text="Find Your Perfect iPhone. Premium Quality, Smarter Prices."
                        data-speed="1.2"
                        className="text-gray-300 tracking-tighter text-3xl md:text-7xl font-extralight text-center md:text-left"
                    />
                    <Link to={"/products"}>
                        <StarButton
                            text="Shop Now"
                            className="w-[100px] h-10 mx-auto md:mx-0"
                        />
                    </Link>
                </div>
            </div>

            {/* FOREGROUND IMAGE */}
            <img
                src={imgOne}
                alt="Hero section"
                data-speed="0.8"
                className="
                    absolute left-0 w-full bottom-[-30px] h-[80%] scale-[1.9]
                    md:inset-0 md:h-full md:object-cover md:scale-100 md:bottom-0 md:translate-x-[350px]
                    z-30
                "
            />

            {/* BOTTOM SHADOW */}
            <div className="absolute bottom-0 left-0 w-full h-[250px] bg-gradient-to-t from-black/100 to-transparent z-50"></div>
        </div>
    );
};

export default Hero;
