import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import PrivateLayout from "./layouts/PrivateLayout";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/home/Home";

const Products = lazy(() => import("./pages/products/Products"));
const ProductDetails = lazy(() =>
    import("./pages/productDetails/ProductDetails")
);
const SignUp = lazy(() => import("./pages/login/SignUp"));
const Login = lazy(() => import("./pages/login/Login"));
const Terms = lazy(() => import("./pages/login/Terms"));
const FourNotFour = lazy(() => import("./pages/ErrorPage/FourNotFour"));
const AboutUs = lazy(() => import("./pages/about/AboutUs"));
const ContactUs = lazy(() => import("./pages/contact/ContactUs"));
const Admin = lazy(() => import("./pages/admin/Admin"));

const App = () => {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
            <Routes>
                {/* PUBLIC PAGES */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/aboutUs" element={<AboutUs />} />
                    <Route path="/contactUs" element={<ContactUs />} />
                    <Route path="*" element={<FourNotFour />} />
                </Route>

                {/* AUTH REQUIRED */}
                <Route element={<PrivateLayout />}>
                    <Route element={<MainLayout />}>
                        <Route path="/products" element={<Products />} />
                        <Route path="/products/:id" element={<ProductDetails />} />
                    </Route>
                </Route>

                {/* ADMIN ONLY */}
                <Route element={<AdminLayout />}>
                    <Route path="/admin" element={<Admin />} />
                </Route>

                {/* STANDALONE PUBLIC */}
                <Route path="/signUp" element={<SignUp />} />
                <Route path="/login" element={<Login />} />
                <Route path="/terms" element={<Terms />} />
            </Routes>
        </Suspense>
    );
};

export default App;
