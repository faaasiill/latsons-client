import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Hero from "./Hero";

const Featured = lazy(() => import("./Featured"));
const TextRevealByWord = lazy(() => import("./TextRevealByWord"));
const Testimonials = lazy(() => import("./Testimonials"));
const ContactUs = lazy(() => import("./ContactUs"));
const Faq = lazy(() => import("./Faq"));

const LazySection = ({ children, minHeight = "60vh", rootMargin = "300px" }) => {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { rootMargin, threshold: 0.01 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [rootMargin]);

    if (!visible) {
        return <div ref={ref} style={{ minHeight }} className="bg-black" />;
    }

    return <Suspense fallback={<div style={{ minHeight }} className="bg-black" />}>{children}</Suspense>;
};

const Home = () => {
    return (
        <>
            <Hero />
            <LazySection minHeight="100vh" rootMargin="0px">
                <Featured />
            </LazySection>
            <LazySection minHeight="80vh" rootMargin="200px">
                <TextRevealByWord text="Latsons Originals brings you reliable charging adapters, high-quality cables, and everyday mobile accessories. Designed for dependable performance, quality, and convenience." />
            </LazySection>
            <LazySection minHeight="80vh" rootMargin="200px">
                <Testimonials />
            </LazySection>
            <LazySection minHeight="100vh" rootMargin="200px">
                <ContactUs />
            </LazySection>
            <LazySection minHeight="60vh" rootMargin="200px">
                <Faq />
            </LazySection>
        </>
    );
};

export default Home;
