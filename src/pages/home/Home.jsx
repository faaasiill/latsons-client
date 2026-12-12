import ContactUs from "./ContactUs";
import Faq from "./Faq";
import Featured from "./featured";
import Hero from "./Hero";
import Testimonials from "./Testimonials";
import TextRevealByWord from "./TextRevealByWord";

const Home = () => {
    return (
        <>
            <Hero />
            <Featured />
            <TextRevealByWord text="Latsons Originals brings you reliable charging adapters, high-quality cables, and everyday mobile accessories. Designed for dependable performance, quality, and convenience." />
            <Testimonials />
            <ContactUs />
            <Faq />
        </>
    );
};

export default Home;
