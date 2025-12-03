import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import PrivateLayout from "./layouts/PrivateLayout";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/home/Home";
import Products from "./pages/products/Products";
import ProductDetails from "./pages/productDetails/ProductDetails";

import SignUp from "./pages/login/SignUp";
import Login from "./pages/login/Login";
import Terms from "./pages/login/Terms";

import { lazy } from "react";
import FourNotFour from "./pages/ErrorPage/FourNotFour";
const AboutUs = lazy(() => import("./pages/about/AboutUs"));
const ContactUs = lazy(() => import("./pages/contact/ContactUs"));
const Admin = lazy(() => import("./pages/admin/Admin"));

const App = () => {
    return (
        <Routes>
            {/* PUBLIC PAGES */}
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/aboutUs" element={<AboutUs />} />
                <Route path="/contactUs" element={<ContactUs />} />
                <Route path="*" element={ <FourNotFour /> } />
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
    );
};

export default App;
