import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import logo from "../../assets/latsons_logo.svg";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";

const schema = z
    .object({
        name: z.string().min(2, "Name too short"),
        email: z.string().email("Invalid email"),
        phone: z.string().min(7, "Too short").max(15, "Too long"),
        password: z.string().min(6, "Min 6 characters"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords must match",
        path: ["confirmPassword"],
    });

const SignUp = () => {
    const [showPass, setShowPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const { signup, signinWithGoogle } = useAuth();
    const { showSuccess, showError } = useAlert();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        try {
            await signup(data.email, data.password, data.name, data.phone);
            showSuccess("Account created successfully! Redirecting...");
            setTimeout(() => {
                navigate("/");
            }, 1500);
        } catch (err) {
            showError(
                err.message || "Failed to create account. Please try again."
            );
        }
    };

    const handleGoogleSignup = async () => {
        setIsGoogleLoading(true);

        try {
            await signinWithGoogle();
            showSuccess("Signed up successfully! Redirecting...");
            setTimeout(() => {
                navigate("/");
            }, 1500);
        } catch (err) {
            showError(err.message || "Failed to sign up with Google");
        } finally {
            setIsGoogleLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black flex items-center justify-center px-4">
            <style>
                {`
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
            </style>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45 }}
                className="hide-scrollbar w-full max-w-sm bg-zinc-900/65 backdrop-blur rounded-2xl border border-zinc-800 shadow-lg p-6 max-h-[90vh] overflow-y-auto"
            >
                <div className="mb-4 text-center">
                    <h2 className="text-white text-2xl font-semibold">
                        Create account
                    </h2>
                    <p className="text-zinc-400 text-xs mt-1">
                        Start your journey — it's free.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                    {/* Name */}
                    <div>
                        <label className="text-zinc-300 text-xs">Name</label>
                        <div className="relative">
                            <User
                                className="absolute left-3 top-3 text-zinc-400"
                                size={16}
                            />
                            <input
                                {...register("name")}
                                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-zinc-800 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Full name"
                            />
                        </div>
                        {errors.name && (
                            <p className="text-rose-400 text-xs mt-1">
                                {errors.name.message}
                            </p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="text-zinc-300 text-xs">Email</label>
                        <div className="relative">
                            <Mail
                                className="absolute left-3 top-3 text-zinc-400"
                                size={16}
                            />
                            <input
                                {...register("email")}
                                type="email"
                                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-zinc-800 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="you@example.com"
                            />
                        </div>
                        {errors.email && (
                            <p className="text-rose-400 text-xs mt-1">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="text-zinc-300 text-xs">Phone</label>
                        <div className="relative">
                            <Phone
                                className="absolute left-3 top-3 text-zinc-400"
                                size={16}
                            />
                            <input
                                {...register("phone")}
                                type="tel"
                                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-zinc-800 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                        {errors.phone && (
                            <p className="text-rose-400 text-xs mt-1">
                                {errors.phone.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="text-zinc-300 text-xs">
                            Password
                        </label>
                        <div className="relative">
                            <Lock
                                className="absolute left-3 top-3 text-zinc-400"
                                size={16}
                            />
                            <input
                                {...register("password")}
                                type={showPass ? "text" : "password"}
                                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-zinc-800 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="At least 6 characters"
                                autoComplete="new-password"
                            />
                            {showPass ? (
                                <EyeOff
                                    onClick={() => setShowPass(false)}
                                    className="absolute right-3 top-3 text-zinc-400 cursor-pointer hover:text-zinc-300"
                                    size={16}
                                />
                            ) : (
                                <Eye
                                    onClick={() => setShowPass(true)}
                                    className="absolute right-3 top-3 text-zinc-400 cursor-pointer hover:text-zinc-300"
                                    size={16}
                                />
                            )}
                        </div>
                        {errors.password && (
                            <p className="text-rose-400 text-xs mt-1">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="text-zinc-300 text-xs">
                            Confirm Password
                        </label>
                        <div className="relative">
                            <Lock
                                className="absolute left-3 top-3 text-zinc-400"
                                size={16}
                            />
                            <input
                                {...register("confirmPassword")}
                                type={showConfirmPass ? "text" : "password"}
                                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-zinc-800 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Repeat password"
                                autoComplete="new-password"
                            />
                            {showConfirmPass ? (
                                <EyeOff
                                    onClick={() => setShowConfirmPass(false)}
                                    className="absolute right-3 top-3 text-zinc-400 cursor-pointer hover:text-zinc-300"
                                    size={16}
                                />
                            ) : (
                                <Eye
                                    onClick={() => setShowConfirmPass(true)}
                                    className="absolute right-3 top-3 text-zinc-400 cursor-pointer hover:text-zinc-300"
                                    size={16}
                                />
                            )}
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-rose-400 text-xs mt-1">
                                {errors.confirmPassword.message}
                            </p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-1">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Creating…" : "Create account"}
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center gap-3 mt-1">
                        <div className="h-px bg-zinc-700 flex-1" />
                        <div className="text-zinc-400 text-xs">or</div>
                        <div className="h-px bg-zinc-700 flex-1" />
                    </div>

                    {/* Google Button */}
                    <div>
                        <button
                            type="button"
                            onClick={handleGoogleSignup}
                            disabled={isGoogleLoading}
                            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-zinc-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 533.5 544.3"
                                aria-hidden
                            >
                                <path
                                    fill="#4285F4"
                                    d="M533.5 278.4c0-17.4-1.5-34.1-4.3-50.4H272v95.4h146.9c-6.4 34.4-25.8 63.6-54.9 83v68.8h88.6c51.7-47.6 81.9-118 81.9-196.8z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M272 544.3c73.7 0 135.6-24.5 180.8-66.6l-88.6-68.8c-24.6 16.6-56 26.4-92.2 26.4-70.9 0-131-47.9-152.4-112.2H28.1v70.6C73.4 488 166.6 544.3 272 544.3z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M119.6 324.5c-10.9-32.6-10.9-67.9 0-100.5V153.4H28.1c-43 84.4-43 183.6 0 268l91.5-96.9z"
                                />
                                <path
                                    fill="#EA4335"
                                    d="M272 107.7c39.9 0 75.7 13.8 103.9 40.9l78-78C398 25.5 336.1 0 272 0 166.6 0 73.4 56.3 28.1 153.4l91.5 70.6C141 155.6 201.1 107.7 272 107.7z"
                                />
                            </svg>
                            {isGoogleLoading
                                ? "Signing up..."
                                : "Sign up with Google"}
                        </button>
                    </div>

                    <div className="text-center text-zinc-400 text-[11px] mt-2">
                        By continuing you agree to our{" "}
                        <Link to="/terms">
                            <span className="underline hover:text-zinc-300">
                                Terms
                            </span>
                        </Link>
                        .
                    </div>

                    <div className="text-center text-zinc-400 text-[11px] mt-1">
                        Already have an account?{" "}
                        <Link to="/login">
                            <span className="underline text-blue-500 hover:text-blue-400">
                                login
                            </span>
                        </Link>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default SignUp;