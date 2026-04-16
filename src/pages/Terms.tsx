import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import { ConversionCTA } from "@/components/ConversionCTA";

const Terms = () => {
    return (
        <Layout>
            <SEOHead
                path="/terms"
                customTitle="Terms of Service — Industrial Intelligence™"
                customDescription="Industrial Intelligence™ terms of service. Platform usage terms, SLA commitments, and service agreements for enterprise manufacturing clients."
            />

            <PageHeader
                badge="Legal"
                title="Terms of"
                titleAccent="Service"
                subtitle="Platform Usage Agreement"
                description="Effective: January 2026"
            />

            <RoboticsLayer variant="blueprint" />
            <CinematicLight variant="ambient" />

            <section className="py-20 relative">
                <div className="container px-4 md:px-6 max-w-4xl mx-auto">
                    <ScrollReveal>
                        <GlassCard className="p-8 md:p-12 space-y-8">
                            {/* Introduction */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">1. Agreement to Terms</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    These Terms of Service ("Terms") constitute a legally binding agreement between you ("Customer", "you") and Industrial Intelligence Private Limited ("Company", "we", "Industrial Intelligence™") governing your access to and use of the Industrial Intelligence™ platform, website, and related services (collectively, the "Services").
                                </p>
                                <p className="text-muted-foreground leading-relaxed mt-4">
                                    By accessing or using our Services, you agree to be bound by these Terms. If you disagree with any part of these Terms, you may not access the Services.
                                </p>
                            </div>

                            {/* Services */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">2. Description of Services</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    Industrial Intelligence™ provides a decision intelligence platform for manufacturing operations, including but not limited to:
                                </p>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4 mt-4">
                                    <li>Real-time operational dashboards and analytics</li>
                                    <li>KPI tracking and performance monitoring</li>
                                    <li>Quality control and variance analysis</li>
                                    <li>Profit optimization and loss mapping</li>
                                    <li>Industry-specific intelligence modules</li>
                                    <li>Data integration and reporting tools</li>
                                </ul>
                            </div>

                            {/* Account Terms */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">3. Account Terms</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">3.1 Account Registration</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You must provide accurate, complete information when creating an account. You are responsible for maintaining the security of your account credentials and for all activities under your account.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">3.2 Account Administrators</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    The individual who first registers the Customer account is designated as the primary administrator. Administrators may grant access to additional users subject to your subscription terms.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">3.3 Authorized Users</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You may only permit your employees, contractors, and authorized third parties to access the Services on your behalf. You are responsible for their compliance with these Terms.
                                </p>
                            </div>

                            {/* Subscription & Payment */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">4. Subscription and Payment</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">4.1 Subscription Plans</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Access to the Services requires a paid subscription. Subscription terms, pricing, and features are specified in your Order Form or the pricing page at the time of subscription.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">4.2 Payment Terms</h3>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Fees are billed in advance on a monthly or annual basis</li>
                                    <li>All fees are non-refundable except as expressly stated</li>
                                    <li>Prices are exclusive of applicable taxes</li>
                                    <li>Late payments may incur interest at 1.5% per month</li>
                                </ul>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">4.3 Subscription Changes</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You may upgrade your subscription at any time. Downgrades take effect at the end of the current billing period. We reserve the right to modify pricing with 30 days' notice.
                                </p>
                            </div>

                            {/* Data & Privacy */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">5. Data Ownership and Privacy</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">5.1 Your Data</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You retain all rights to the data you input into the platform ("Customer Data"). We claim no ownership rights over your manufacturing data, operational metrics, or business information.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">5.2 License Grant</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You grant us a limited, non-exclusive license to process, store, and display your Customer Data solely for the purpose of providing the Services and as described in our Privacy Policy.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">5.3 Aggregated Data</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    We may create anonymized, aggregated data derived from your use of the Services for benchmarking and research purposes. Such data will not identify you or your business.
                                </p>
                            </div>

                            {/* Intellectual Property */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">6. Intellectual Property</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    The Services, including all software, algorithms, designs, documentation, and content (excluding Customer Data), are owned by Industrial Intelligence™ and protected by intellectual property laws. You receive only a limited, non-exclusive, non-transferable license to use the Services during your subscription.
                                </p>
                            </div>

                            {/* Acceptable Use */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">7. Acceptable Use</h2>
                                <p className="text-muted-foreground leading-relaxed mb-4">
                                    You agree not to:
                                </p>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Use the Services for any illegal purpose</li>
                                    <li>Attempt to gain unauthorized access to any systems</li>
                                    <li>Reverse engineer, decompile, or disassemble the Services</li>
                                    <li>Share login credentials or transfer your account</li>
                                    <li>Interfere with or disrupt the integrity of the Services</li>
                                    <li>Use the Services to compete with Industrial Intelligence™</li>
                                </ul>
                            </div>

                            {/* Service Level */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">8. Service Level Agreement</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">8.1 Uptime Commitment</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    We target 99.9% uptime for the Services, excluding scheduled maintenance. Scheduled maintenance will be communicated at least 48 hours in advance when possible.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">8.2 Support</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Support is available via email and our customer portal. Response times vary by subscription tier. Enterprise customers receive dedicated support with priority response.
                                </p>
                            </div>

                            {/* Warranty Disclaimer */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">9. Warranty Disclaimer</h2>
                                <p className="text-muted-foreground leading-relaxed uppercase text-sm">
                                    THE SERVICES ARE PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND. WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.
                                </p>
                            </div>

                            {/* Limitation of Liability */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">10. Limitation of Liability</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    IN NO EVENT SHALL INDUSTRIAL INTELLIGENCE™ BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR USE, WHETHER IN CONTRACT, TORT, OR OTHERWISE.
                                </p>
                                <p className="text-muted-foreground leading-relaxed mt-4">
                                    OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNTS PAID BY YOU FOR THE SERVICES IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.
                                </p>
                            </div>

                            {/* Indemnification */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">11. Indemnification</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    You agree to indemnify and hold harmless Industrial Intelligence™ from any claims, damages, or expenses arising from your use of the Services, violation of these Terms, or infringement of any rights.
                                </p>
                            </div>

                            {/* Termination */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">12. Termination</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">12.1 By Customer</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    You may cancel your subscription at any time. Cancellation takes effect at the end of the current billing period. No refunds for partial periods.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">12.2 By Us</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    We may suspend or terminate your access for violation of these Terms, non-payment, or for any reason with 30 days' notice. In cases of material breach, termination may be immediate.
                                </p>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">12.3 Effect of Termination</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Upon termination, you will have 30 days to export your Customer Data. After this period, we may delete your data in accordance with our data retention policy.
                                </p>
                            </div>

                            {/* Governing Law */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">13. Governing Law</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in [City], India. The parties agree to attempt good-faith mediation before pursuing litigation.
                                </p>
                            </div>

                            {/* Miscellaneous */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">14. Miscellaneous</h2>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li><strong>Entire Agreement:</strong> These Terms constitute the entire agreement between parties</li>
                                    <li><strong>Amendments:</strong> We may modify these Terms with notice. Continued use constitutes acceptance</li>
                                    <li><strong>Severability:</strong> Invalid provisions will not affect the validity of remaining provisions</li>
                                    <li><strong>Waiver:</strong> No waiver of any term implies waiver of any other term</li>
                                    <li><strong>Assignment:</strong> You may not assign these Terms without our consent</li>
                                </ul>
                            </div>

                            {/* Contact */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">15. Contact Information</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    For questions about these Terms, contact us at:
                                </p>
                                <div className="mt-4 p-4 bg-arc-black/30 rounded-lg border border-neural-gold/20">
                                    <p className="text-foreground font-semibold">Industrial Intelligence Private Limited</p>
                                    <p className="text-muted-foreground">Email: legal@industrialintelligence.com</p>
                                    <p className="text-muted-foreground">Registered Office: [Address]</p>
                                </div>
                            </div>
                        </GlassCard>
                    </ScrollReveal>
                </div>
            </section>

            <ConversionCTA variant="footer" showTertiary={false} />
        </Layout>
    );
};

export default Terms;
