import React from "react";

const Terms = () => {
  return (
    <div className="max-w-[900px] mx-auto px-4 py-10 font-light tracking-tight leading-relaxed text-white">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Terms & Conditions
      </h1>

      <p>
        Welcome to <strong>Latsons</strong>. By accessing or using our website,
        mobile application, or purchasing any product from us, you agree to be
        bound by the following Terms & Conditions. If you do not agree, please
        do not use our services.
      </p>

      {/* 1 */}
      <h2 className="text-xl font-semibold mt-8">1. About Latsons</h2>
      <p className="mt-2">
        Latsons Originals is an online store that provides mobile charging
        accessories, adapters, cables, and related electronic accessories. All
        references to “we”, “us”, or “our” in these Terms refer to Latsons
        Originals.
      </p>

      {/* 2 */}
      <h2 className="text-xl font-semibold mt-8">2. Use of Our Website</h2>
      <p className="mt-2">
        You agree to use our website only for lawful purposes and in a way that
        does not infringe the rights of, restrict, or inhibit anyone else’s use
        and enjoyment of the website.
      </p>

      {/* 3 */}
      <h2 className="text-xl font-semibold mt-8">3. Product Information</h2>
      <p className="mt-2">
        We try our best to ensure that product descriptions, images, prices,
        and stock status are accurate. However, errors may occur and we reserve
        the right to correct any information without prior notice. Colors and
        appearance of products may vary slightly due to screen/display
        differences.
      </p>

      {/* 4 */}
      <h2 className="text-xl font-semibold mt-8">4. Pricing & Payments</h2>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>All prices shown are in Indian Rupees (INR) unless stated.</li>
        <li>We may change prices at any time without notice.</li>
        <li>Orders are confirmed only after successful payment verification.</li>
      </ul>

      {/* 5 */}
      <h2 className="text-xl font-semibold mt-8">5. Orders & Cancellations</h2>
      <p className="mt-2">
        Latsons may accept or reject any order at our discretion. Orders may be
        cancelled in cases like incorrect pricing, stock issues, suspected
        fraud, or payment failures. Any charged amount will be refunded as per
        our refund policy.
      </p>

      {/* 6 */}
      <h2 className="text-xl font-semibold mt-8">6. Shipping & Delivery</h2>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>Delivery times are estimates and may vary by location.</li>
        <li>Courier delays due to weather or restrictions are possible.</li>
        <li>
          Risk of loss passes to you upon delivery to your provided address.
        </li>
      </ul>

      {/* 7 */}
      <h2 className="text-xl font-semibold mt-8">7. Returns, Replacement & Refunds</h2>
      <p className="mt-2">
        Eligibility for return or replacement is based on our official Return &
        Refund Policy. In general:
      </p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>Items must be unused, unboxed, and in original condition.</li>
        <li>Physical or liquid damage is not covered.</li>
        <li>Approved refunds will be issued to the original payment method.</li>
      </ul>

      {/* 8 */}
      <h2 className="text-xl font-semibold mt-8">8. Warranty</h2>
      <p className="mt-2">
        Warranty is provided by the product manufacturer, where applicable.
        Latsons assists in the process but is not responsible for delays or
        manufacturer decisions.
      </p>

      {/* 9 */}
      <h2 className="text-xl font-semibold mt-8">9. User Account & Security</h2>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>You are responsible for protecting your login credentials.</li>
        <li>Notify us immediately if you suspect unauthorized access.</li>
        <li>Latsons is not responsible for misuse of your account.</li>
      </ul>

      {/* 10 */}
      <h2 className="text-xl font-semibold mt-8">10. Intellectual Property</h2>
      <p className="mt-2">
        All logos, images, text, and layouts on the Latsons website are
        protected. Copying or modifying content without permission is strictly
        prohibited.
      </p>

      {/* 11 */}
      <h2 className="text-xl font-semibold mt-8">11. Limitation of Liability</h2>
      <p className="mt-2">
        To the fullest extent permitted by law, Latsons is not liable for
        indirect, incidental, special, or consequential damages arising from the
        use of our products or services.
      </p>

      {/* 12 */}
      <h2 className="text-xl font-semibold mt-8">12. Changes to These Terms</h2>
      <p className="mt-2">
        We may revise these Terms & Conditions at any time. Continued use of our
        website means you accept the updated terms.
      </p>

      {/* 13 */}
      <h2 className="text-xl font-semibold mt-8">13. Contact Us</h2>
      <p className="mt-2">
        For questions regarding these Terms & Conditions, contact us:
      </p>

      <div className="mt-2 space-y-1">
        <p><strong>Email:</strong> support@latsons.com</p>
        <p><strong>Phone:</strong> +91-98765-43210</p>
        <p><strong>Address:</strong> Latsons, Kerala, India</p>
      </div>

      <p className="text-sm text-gray-400 mt-10">
        Last updated: {new Date().getFullYear()}
      </p>
    </div>
  );
};

export default Terms;
