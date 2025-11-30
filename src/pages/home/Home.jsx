import ContactUs from "./ContactUs";
import Faq from "./Faq";
import Featured from "./featured";
import Hero from "./Hero";
import InfiniteLogo from "./InfinateLogo";
import Testimonials from "./Testimonials";
import TextRevealByWord from "./TextRevealByWord";

const Home = () => {
    return (
        <>
            <Hero />
            <Featured />
            <TextRevealByWord text="Latsons Originals brings you original accessories and premium used iPhones with fair prices, fast delivery, and effortless quality for everyone." />
            <InfiniteLogo />
            <Testimonials />
            <ContactUs />
            <Faq />
        </>
    );
};

export default Home;
