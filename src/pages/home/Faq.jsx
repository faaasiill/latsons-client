"use client";
import React, { useMemo } from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef(({ className, ...props }, ref) => (
    <AccordionPrimitive.Item
        ref={ref}
        className={cn("border-b", className)}
        {...props}
    />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef(
    ({ className, children, ...props }, ref) => (
        <AccordionPrimitive.Header className="flex">
            <AccordionPrimitive.Trigger
                ref={ref}
                className={cn(
                    "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180",
                    className
                )}
                {...props}
            >
                <h3 className="text-left text-base text-white">{children}</h3>
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 text-white" />
            </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
    )
);
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef(
    ({ className, children, ...props }, ref) => (
        <AccordionPrimitive.Content
            ref={ref}
            className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
            {...props}
        >
            <article className={cn("pb-4 pt-0", className)}>
                <p className="text-base text-gray-300 leading-relaxed">
                    {children}
                </p>
            </article>
        </AccordionPrimitive.Content>
    )
);
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

// 🚀 MAIN FAQ COMPONENT WITH SEO
const Faq = () => {
    const faqItems = [
        {
            id: "item-1",
            question:
                "Do you sell original Apple chargers and cables with your iPhones?",
            answer: "Yes, Latsons Originals provides genuine Apple adapters and Lightning/Type-C cables with iPhones. These original accessories ensure safe charging performance and long-term battery health.",
        },
        {
            id: "item-2",
            question:
                "What checks do you perform before selling a used iPhone?",
            answer: "Every device goes through IMEI verification, battery health check, display and touch test, camera and audio tests, Wi-Fi and network checks, and Face ID/Touch ID verification. We also confirm originality of major components.",
        },
        {
            id: "item-3",
            question: "Are the iPhones you sell new, used, or refurbished?",
            answer: "Latsons Originals sells pre-owned iPhones that are fully tested and graded by condition. We clearly share the exact condition and storage variant before purchase.",
        },
        {
            id: "item-4",
            question: "Are your chargers safe to use with any power outlet?",
            answer: "Yes. All our original chargers—Samsung, Vivo, Oppo, Realme, OnePlus, Nothing, and Apple—meet strict safety and power standards. They are designed for daily use and safe charging when used with proper wall sockets.",
        },
        {
            id: "item-5",
            question:
                "Why should I buy an original charger instead of a duplicate or local one?",
            answer: "Original chargers include temperature control, proper insulation, fuses, and stable power delivery. Duplicate chargers often overheat, damage batteries, and lack essential safety components. Original chargers last longer and are significantly safer.",
        },
        {
            id: "item-6",
            question: "Do you provide delivery for charger or iPhone orders?",
            answer: "Yes, we provide safe packing and delivery through trusted couriers or transport services. Delivery timelines and charges are shared at order confirmation.",
        },
        {
            id: "item-7",
            question: "Do you offer warranty on chargers and cables?",
            answer: "Yes, all our original chargers and cables come with a 6-month warranty. This includes Apple, Samsung, Vivo, Oppo, Realme, OnePlus, and other branded products.",
        },
        {
            id: "item-8",
            question: "How do I choose the right charger for my phone?",
            answer: "Always use a charger that matches your phone brand and wattage. For example, Samsung phones should use Samsung original chargers, Vivo with Vivo, Oppo with Oppo, and so on. If unsure, share your phone model and we’ll recommend the correct original charger.",
        },
        {
            id: "item-9",
            question: "Do you sell both charging adapters and cables?",
            answer: "Yes. We offer original adapters and cables including Type-C to Type-C, USB-A to Type-C, Lightning cables, and brand-specific fast-charging cables. You can buy adapters, cables, or full charging sets.",
        },
    ];

    // ⚡ Generate JSON-LD for SEO (Google FAQ Rich Snippets)
    const faqSchema = useMemo(
        () => ({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: item.answer,
                },
            })),
        }),
        [faqItems]
    );

    return (
        <section className="py-16 md:py-24">
            <div className="mx-auto max-w-2xl px-6">
                <div className="space-y-12">
                    {/* SEO Heading */}
                    <h2 className="text-white text-center text-4xl font-semibold">
                        Frequently Asked Questions
                    </h2>

                    {/* Accordion */}
                    <Accordion
                        type="single"
                        collapsible
                        className="-mx-2 sm:mx-0"
                    >
                        {faqItems.map((item) => (
                            <div className="group" key={item.id}>
                                <AccordionItem
                                    value={item.id}
                                    className="data-[state=open]:bg-gray-800 peer rounded-xl border-none px-5 py-1 md:px-7"
                                >
                                    <AccordionTrigger>
                                        {item.question}
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        {item.answer}
                                    </AccordionContent>
                                </AccordionItem>
                                <hr className="mx-5 -mb-px group-last:hidden peer-data-[state=open]:opacity-0 md:mx-7 border-gray-700" />
                            </div>
                        ))}
                    </Accordion>

                    {/* Footer */}
                    <p className="text-gray-400 text-center">
                        Need more help? Contact our{" "}
                        <Link
                            className="text-blue-400 font-medium hover:underline"
                            to={"/contactUs"}
                        >
                            customer support team
                        </Link>
                    </p>
                </div>
            </div>

            {/* SEO JSON-LD SCRIPT */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
        </section>
    );
};

export default Faq;
