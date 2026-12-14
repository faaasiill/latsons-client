import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const optimizeAvatar = (url) =>
    url.includes("/image/upload/")
        ? url.replace("/image/upload/", "/image/upload/w_80,h_80,c_fill,f_auto,q_auto/")
        : url;

const testimonials = [
    {
        text: "Best Fast Chargers for iPhones and Androids",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786955/1_hfr14f.png",
        name: "Fasil Rahman",
    },
    {
        text: "I bought a Samsung 25w from here it's good one Get within 2 days good service",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786956/2_hqtwvd.png",
        name: "Sinan Muhammad",
    },
    {
        text: "I purchase a Samsung 25W from their shop Best quality product and got for best price , good customer service and good behaviour",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786955/3_jxd6n0.png",
        name: "aleef",
    },
    {
        text: "I've been purchasing mobile chargers from LATSONS Originals, and the quality has truly impressed me. They provide 100% original chargers for popular brands like Apple, Samsung, Vivo, Oppo, Realme, and more — all at reasonable wholesale prices.",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786955/4_jqh1z2.png",
        name: "Rishad",
    },
    {
        text: "I recently visited LATSONS to purchase a MI Charger, and my experience was fantastic! The shop offers an impressive selection of mobile accessories, and the staff was incredibly helpful in guiding me to the right product.",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786956/5_lv1nsx.png",
        name: "Adhil Pt",
    },
    {
        text: "Fantastic Earpods – Great Sound & Comfort!",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786956/6_brrud4.png",
        name: "FATHIMA SHAHANI",
    },
    {
        text: "I recently purchased an original OnePlus 30W charger from Latsons Originals, and the experience was amazing! The product is 100% genuine and works perfectly.",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786956/7_pebfag.png",
        name: "Abi Krishnan",
    },
    {
        text: "Amazing Sound Quality & Comfortable Fit – Highly Recommend!",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786957/8_igh1iy.png",
        name: "Shibla Sherin",
    },
    {
        text: "My mobile was not charging properly one of my friend said that We need to use original chargers then we will get good charging in our phone.So I searched here for the original chargers which we will get for very low cost Finally I found Latsons, The charger is worthy",
        image: "https://res.cloudinary.com/dnpx4tpeo/image/upload/v1764786958/9_bcbimx.png",
        name: "Shifana",
    },
];

const TestimonialsColumn = ({
    className = "",
    testimonials,
    duration = 10,
}) => {
    return (
        <div className={className}>
            <motion.div
                animate={{
                    translateY: "-50%",
                }}
                transition={{
                    duration: duration,
                    repeat: Infinity,
                    ease: "linear",
                    repeatType: "loop",
                }}
                className="flex flex-col gap-6 pb-6"
            >
                {[...new Array(2)].fill(0).map((_, index) => (
                    <React.Fragment key={index}>
                        {testimonials.map(({ text, image, name }, i) => (
                            <div
                                className="p-10 rounded-3xl border border-gray-900/50 max-w-xs w-full"
                                key={i}
                            >
                                <div className="text-gray-200">{text}</div>
                                <div className="flex items-center gap-2 mt-5">
                                    <img
                                        width={40}
                                        height={40}
                                        src={optimizeAvatar(image)}
                                        alt={name}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-10 w-10 rounded-full object-cover"
                                    />
                                    <div className="flex flex-col">
                                        <div className="font-medium tracking-tight leading-5 text-white">
                                            {name}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </React.Fragment>
                ))}
            </motion.div>
        </div>
    );
};

const Testimonials = () => {
    const [isDesktop, setIsDesktop] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth >= 768 : true
    );

    useEffect(() => {
        const mq = window.matchMedia("(min-width: 768px)");
        const onChange = (e) => setIsDesktop(e.matches);
        setIsDesktop(mq.matches);
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    const firstColumn = testimonials.slice(0, 3);
    const secondColumn = testimonials.slice(3, 6);
    const thirdColumn = testimonials.slice(6, 9);

    return (
        <section className="bg-black relative py-10">
            <div className="container z-10 mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.8,
                        delay: 0.1,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center justify-center max-w-[540px] mx-auto"
                >
                    <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tighter mt-5 text-white">
                        What Our Customers Say
                    </h2>

                    <p className="text-center mt-5 max-w-[24ch] opacity-75 text-gray-400">
                        Discover what our customers think about Latsons Originals.
                    </p>
                </motion.div>

                {!isDesktop ? (
                    <div
                        className="
                        flex justify-center gap-6 mt-10
                        [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]
                        max-h-[740px] overflow-hidden
                        "
                    >
                        <TestimonialsColumn
                            testimonials={testimonials}
                            duration={35}
                        />
                    </div>
                ) : (
                    <div
                        className="
                        flex justify-center gap-6 mt-10
                        [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]
                        max-h-[740px] overflow-hidden
                        "
                    >
                        <TestimonialsColumn
                            testimonials={firstColumn}
                            duration={28}
                        />
                        <TestimonialsColumn
                            testimonials={secondColumn}
                            duration={32}
                        />
                        <TestimonialsColumn
                            testimonials={thirdColumn}
                            duration={30}
                        />
                    </div>
                )}
            </div>
        </section>
    );
};

export default Testimonials;
