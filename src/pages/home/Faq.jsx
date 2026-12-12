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
            question: "What products does Latsons Originals offer?",
            answer: "Latsons Originals offers a dedicated range of mobile accessories, including fast charging adapters, USB-A to Type-C cables, Type-C to Type-C cables, fast charging cables, and everyday mobile accessories.",
        },
        {
            id: "item-2",
            question:
                "Are Latsons Originals products compatible with different smartphones?",
            answer: "Yes. Our charging adapters and cables are designed for compatibility with a wide range of smartphones and USB-powered devices. Check individual product specifications or contact our support team to confirm compatibility with your specific device.",
        },
        {
            id: "item-3",
            question: "What types of charging adapters are available?",
            answer: "We offer charging adapters built for everyday and fast-charging requirements. Visit the Charging Adapters category on our Products page to view currently available models and specifications.",
        },
        {
            id: "item-4",
            question:
                "What is the difference between USB-A to Type-C and Type-C to Type-C cables?",
            answer: "A USB-A to Type-C cable connects a standard rectangular USB-A port—commonly found on traditional adapters, power banks, and laptops—to a USB Type-C device. A Type-C to Type-C cable features USB-C connectors on both ends and is used with Type-C adapters and compatible modern devices.",
        },
        {
            id: "item-5",
            question: "Do Latsons Originals cables support fast charging?",
            answer: "We offer fast charging cables designed to support rapid power delivery when paired with a compatible fast charging adapter and smartphone. Specific charging capabilities are detailed on each product listing.",
        },
        {
            id: "item-6",
            question: "How can I choose the right charging adapter?",
            answer: "Check the connector type and charging requirements recommended by your device manufacturer, then match them with a compatible adapter and cable. If you need assistance, share your device model with our support team and we will help guide you.",
        },
        {
            id: "item-7",
            question: "Do you offer bulk and wholesale orders?",
            answer: "Yes, we welcome bulk orders and dealer enquiries for Latsons Originals products. Contact our sales team via phone, WhatsApp, or email at sales@latsons.com for bulk order enquiries.",
        },
        {
            id: "item-8",
            question: "How can I contact customer support?",
            answer: "You can reach our customer support team Monday to Saturday, 10 AM – 7 PM, by calling +91 8592 958005, +91 75920 13024, or +91 75580 05779, messaging us on WhatsApp, or emailing support@latsons.com or latsonsoriginal@gmail.com.",
        },
        {
            id: "item-9",
            question: "What warranty or replacement options are available?",
            answer: "Warranty and replacement options depend on the specific product and purchase terms. Please review the product details or contact our customer support team for confirmation on coverage and replacement assistance.",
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
