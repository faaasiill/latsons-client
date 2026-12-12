import React, { useState, useEffect, useRef } from "react";
import { Instagram, Facebook, Phone, Mail, MapPin, Send } from "lucide-react";

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [isVisible, setIsVisible] = useState(false);
    const formRef = useRef(null);
    const contactCardsRef = useRef([]);

    useEffect(() => {
        setIsVisible(true);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.style.opacity = "1";
                            entry.target.style.transform = "translateY(0)";
                        }, index * 100);
                    }
                });
            },
            { threshold: 0.1 }
        );

        contactCardsRef.current.forEach((card) => {
            if (card) observer.observe(card);
        });

        return () => observer.disconnect();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const mailtoLink = `mailto:latsonsoriginal@gmail.com?subject=${encodeURIComponent(
            formData.subject
        )}&body=${encodeURIComponent(
            `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
        )}`;
        window.location.href = mailtoLink;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const contactMethods = [
        {
            icon: <Phone className="w-5 h-5" />,
            title: "phone",
            details: [
                "+91 8592-958005",
                "75920 13024",
                "+91 75580 05779 (Kozhikode Customer Care)",
            ],
            links: [
                "tel:+918592958005",
                "tel:+917592013024",
                "tel:+917558005779",
            ],
        },
        {
            icon: <Mail className="w-5 h-5" />,
            title: "email",
            details: ["latsonsoriginal@gmail.com"],
            links: ["mailto:latsonsoriginal@gmail.com"],
        },
        {
            icon: <Instagram className="w-5 h-5" />,
            title: "instagram",
            details: ["@latsons_originals"],
            links: ["https://www.instagram.com/latsons_originals"],
        },
        {
            icon: <Facebook className="w-5 h-5" />,
            title: "facebook",
            details: ["Latsons"],
            links: [
                "https://www.facebook.com/share/17cRnSNJfz/?mibextid=wwXIfr",
            ],
        },
        {
            icon: <Send className="w-5 h-5" />,
            title: "whatsapp",
            details: ["+91 75580 05779"],
            links: ["https://wa.me/+917558005779"],
        },
        {
            icon: <MapPin className="w-5 h-5" />,
            title: "address",
            details: ["Pathanapuram, Areekode", "Malappuram"],
            links: [
                "https://maps.app.goo.gl/rSJggMyFg8t1WCwG8",
                "https://maps.app.goo.gl/rSJggMyFg8t1WCwG8",
            ],
        },
    ];

    return (
        <div className="min-h-screen mt-20 bg-black text-white px-4 py-12 md:py-20">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div
                    className={`mb-5 transition-all duration-1000 ${
                        isVisible
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-8"
                    }`}
                >
                    <h1 className="text-4xl text-center md:text-6xl tracking-tight mb-3">
                        let's connect
                    </h1>
                    <div className="w-16 mx-auto h-[1px] bg-white/30"></div>
                </div>

                {/* Contact Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-25">
                    {contactMethods.map((method, index) => (
                        <div
                            key={index}
                            ref={(el) => (contactCardsRef.current[index] = el)}
                            className="opacity-0 translate-y-8 transition-all duration-700"
                        >
                            <div className="border border-white/10 rounded-3xl p-6 group h-full">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="text-white/60 group-hover:text-white transition-colors duration-300">
                                        {method.icon}
                                    </div>
                                    <span className="text-xs uppercase tracking-tight text-white/40">
                                        {method.title}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {method.details.map((detail, idx) =>
                                        method.links ? (
                                            <a
                                                key={idx}
                                                href={method.links[idx]}
                                                target={
                                                    method.title !== "phone" &&
                                                    method.title !== "email"
                                                        ? "_blank"
                                                        : undefined
                                                }
                                                rel={
                                                    method.title !== "phone" &&
                                                    method.title !== "email"
                                                        ? "noopener noreferrer"
                                                        : undefined
                                                }
                                                className="block text-sm tracking-tight text-white/70 hover:text-white transition-colors duration-300"
                                            >
                                                {detail}
                                            </a>
                                        ) : (
                                            <p
                                                key={idx}
                                                className="text-sm tracking-tight text-white/70"
                                            >
                                                {detail}
                                            </p>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Contact Form */}
                <div
                    ref={formRef}
                    className={`max-w-3xl mx-auto transition-all duration-1000 delay-300 ${
                        isVisible
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-8"
                    }`}
                >
                    <h2 className="text-2xl text-center md:text-3xl tracking-tight mb-2">
                        send us a message
                    </h2>
                    <div className="w-16 mx-auto mb-10 h-[1px] bg-white/30"></div>
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="your name"
                                    className="w-full bg-transparent border border-white/10 rounded-2xl px-4 py-3 text-sm tracking-tight focus:border-white/30 focus:outline-none transition-colors duration-300"
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="your email"
                                    className="w-full bg-transparent border border-white/10 rounded-2xl px-4 py-3 text-sm tracking-tight focus:border-white/30 focus:outline-none transition-colors duration-300"
                                />
                            </div>
                        </div>
                        <div>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="subject"
                                className="w-full bg-transparent border border-white/10 rounded-2xl px-4 py-3 text-sm tracking-tight focus:border-white/30 focus:outline-none transition-colors duration-300"
                            />
                        </div>
                        <div>
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="your message"
                                rows="6"
                                className="w-full bg-transparent border border-white/10 rounded-2xl px-4 py-3 text-sm tracking-tight focus:border-white/30 focus:outline-none transition-colors duration-300 resize-none"
                            ></textarea>
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={handleSubmit}
                                className="group relative px-8 py-3 border border-white/20 rounded-2xl text-sm tracking-tight overflow-hidden"
                            >
                                <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                                    send message
                                </span>
                                <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-20 text-center">
                    <p className="text-sm tracking-tight text-white/30">
                        we typically respond within 24 hours
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;
