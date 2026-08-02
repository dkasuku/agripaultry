import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = { title: "Terms & Conditions — DopeDuka" };

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f5] px-5 py-12">
      <div className="mx-auto max-w-3xl mb-6">
        <Link href="/" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#166534] hover:text-[#14532d]">← Back to home</Link>
      </div>
      <article className="mx-auto max-w-3xl rounded-2xl border border-[#e2ece4] bg-white p-6 md:p-10">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#166534]">Legal</p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-[#0f172a] md:text-4xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-[#64748b]">Last updated: July 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-[#0f172a]/80">
          <section>
            <h2 className="font-bold text-[#0f172a]">1. Acceptance of Terms</h2>
            <p className="mt-2">By accessing or purchasing from the DopeDuka website, you agree to be bound by these Terms &amp; Conditions. If you do not agree, please do not use our website or services.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">2. Products &amp; Pricing</h2>
            <p className="mt-2">Live animals and fresh stock are subject to daily availability and hatch schedules. We reserve the right to modify prices, descriptions, and availability without notice. Product illustrations are drawings, not photographs of the individual animal you will receive. Size, colour and markings vary from batch to batch, and we confirm the live weight or head count at collection.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">3. Orders &amp; Batch Pre-orders</h2>
            <p className="mt-2">When you place an order, you will receive an order confirmation. Chicks, poults, hatching eggs, wholesale lots, breeding goats and sheep, and dressed carcasses are sold as pre-orders: we confirm the hatch, selection or slaughter date after your deposit, and dates may shift by a few days where a hatch is delayed. Breeding stock may be viewed before you commit. We reserve the right to refuse or cancel any order at our discretion, including due to product unavailability, pricing errors, or suspected fraudulent activity.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">4. Payment</h2>
            <p className="mt-2">Payments are processed through secure third-party payment gateways. We accept mobile money and card payments. Your order will only be confirmed after successful payment verification.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">5. Delivery</h2>
            <p className="mt-2">Delivery is charged from the location you pin at checkout, measured from Juja Square: KSh 100 within Juja town (up to 3 km), KSh 400 within Nairobi County up to 12 km, KSh 600 outside Juja town (12 – 25 km) and KSh 700 beyond 25 km, both payable on order. Delivery never costs less than KSh 100 or more than KSh 700. If you are well outside our usual range we will contact you to confirm the exact delivery fee before dispatch. Collection from the shop is free. Estimated delivery times are provided at checkout but are not guaranteed. We are not liable for delays caused by third-party delivery providers.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">6. Returns &amp; Refunds</h2>
            <p className="mt-2">Live animals must be counted and inspected at handover, and eggs and dressed carcasses checked for breakage or spoilage before the rider leaves. Report any shortfall or damage at handover, or to customer care the same day, and we will replace or refund it. Live animals cannot be returned once they have been off our premises for more than 24 hours, because we cannot verify how they were housed or fed. Unopened feeds and farm equipment may be returned within 7 days. Refunds are processed to the original payment method within 5–10 business days.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">7. Live Stock Guarantee</h2>
            <p className="mt-2">Chicks, poults and ducklings are vaccinated and counted in your presence at collection or handover. We replace any dead-on-arrival birds reported with a photograph within 24 hours of delivery. Goats, sheep and rabbits leave with a health record showing vaccinations and deworming to date. Beyond the first 24 hours, survival depends on your housing, feeding, quarantine and biosecurity, which we cannot control, so no further guarantee applies. We make no guarantee of production levels, milk yield, growth rate or breeding success, all of which depend on your management. Feeds and farm equipment carry the manufacturer&apos;s warranty where one is offered.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">8. AI Assistant</h2>
            <p className="mt-2">Our AI shopping assistant provides general product information and recommendations. The assistant&apos;s responses are generated by AI and may not always be accurate. For specific product details, pricing, or stock availability, please contact our customer care team.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">9. Limitation of Liability</h2>
            <p className="mt-2">DopeDuka shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website or products. Our total liability shall not exceed the value of your purchase.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">10. Changes to Terms</h2>
            <p className="mt-2">We may update these Terms &amp; Conditions at any time. Continued use of our website after changes constitutes acceptance of the updated terms.</p>
          </section>

          <section>
            <h2 className="font-bold text-[#0f172a]">11. Contact Us</h2>
            <p className="mt-2">If you have any questions about these Terms &amp; Conditions, please contact us:</p>
            <ul className="mt-2 list-disc pl-5">
              <li>Phone / WhatsApp: +254 724 126 009</li>
              <li>Email: hello@dopeduka.co.ke</li>
              <li>Location: Juja town, Kenya</li>
            </ul>
          </section>
        </div>
      </article>
    </main>
  );
}
