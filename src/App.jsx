import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Home from "./pages/home/Home";
import Products from "./pages/products/Products";
import ProductDetails from "./pages/productDetails/ProductDetails";
import AboutUs from "./pages/about/AboutUs";
import ContactUs from "./pages/contact/ContactUs";
import SignUp from "./pages/login/SignUp";
import Login from "./pages/login/Login";
import { lazy } from "react";
const Admin = lazy(() => import("./pages/admin/Admin"))
const Terms = lazy(() => import("./pages/login/Terms"));

const App = () => {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/productsDetails/" element={<ProductDetails />} />
                <Route path="/aboutUs" element={<AboutUs />} />
                <Route path="/contactUs" element={<ContactUs />} />
            </Route>
            <Route path="/signUp" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/terms" element={<Terms />} />

            <Route path="/admin" element={ <Admin/> } />
        </Routes>
    );
};

export default App;
