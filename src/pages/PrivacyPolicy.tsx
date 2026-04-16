import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import { ConversionCTA } from "@/components/ConversionCTA";

const PrivacyPolicy = () => {
    return (
        <Layout>
            <SEOHead
                path="/privacy"
                customTitle="Privacy Policy — Industrial Intelligence™"
                customDescription="Industrial Intelligence™ privacy policy. How we collect, use, and protect your data with enterprise-grade security."
            />

            <PageHeader
                badge="Legal"
                title="Privacy"
                titleAccent="Policy"
                subtitle="Your Data, Our Responsibility"
                description="Last updated: January 2026"
            />

            <RoboticsLayer variant="blueprint" />
            <CinematicLight variant="ambient" />

            <section className="py-20 relative">
                <div className="container px-4 md:px-6 max-w-4xl mx-auto">
                    <ScrollReveal>
                        <GlassCard className="p-8 md:p-12 space-y-8">
                            {/* Introduction */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">1. Introduction</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    Industrial Intelligence Private Limited ("we", "our", "us", "Industrial Intelligence™") is committed to protecting the privacy and security of your personal and business information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, use our platform, or engage with our services.
                                </p>
                            </div>

                            {/* Information We Collect */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">2. Information We Collect</h2>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">2.1 Information You Provide</h3>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Contact information (name, email, phone, company name)</li>
                                    <li>Business information (industry, revenue band, role)</li>
                                    <li>Account credentials (username, password)</li>
                                    <li>Communications (support tickets, feedback)</li>
                                    <li>Payment information (processed securely via third-party providers)</li>
                                </ul>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">2.2 Information Collected Automatically</h3>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Device information (browser type, operating system, device identifiers)</li>
                                    <li>Log data (IP address, access times, pages viewed)</li>
                                    <li>Usage data (features accessed, interactions with the platform)</li>
                                    <li>Cookies and similar technologies</li>
                                </ul>

                                <h3 className="text-lg font-semibold text-neural-gold mt-6 mb-3">2.3 Manufacturing Data</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    When you use our platform, we process operational data from your manufacturing facilities including machine performance metrics, production data, quality measurements, and other KPIs. This data remains your property and is processed solely to provide our services.
                                </p>
                            </div>

                            {/* How We Use Information */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">3. How We Use Your Information</h2>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Provide, operate, and maintain our platform and services</li>
                                    <li>Process and complete transactions</li>
                                    <li>Send administrative information and service updates</li>
                                    <li>Respond to inquiries and provide customer support</li>
                                    <li>Analyze platform usage to improve our services</li>
                                    <li>Develop new features and functionality</li>
                                    <li>Generate anonymized, aggregated industry benchmarks</li>
                                    <li>Comply with legal obligations</li>
                                </ul>
                            </div>

                            {/* Data Sharing */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">4. Data Sharing and Disclosure</h2>
                                <p className="text-muted-foreground leading-relaxed mb-4">
                                    We do not sell your personal or manufacturing data. We may share information with:
                                </p>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li><strong>Service Providers:</strong> Cloud infrastructure, analytics, payment processing partners who help us operate our services</li>
                                    <li><strong>Professional Advisors:</strong> Lawyers, accountants, auditors as required</li>
                                    <li><strong>Legal Compliance:</strong> When required by law, court order, or government request</li>
                                    <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
                                </ul>
                            </div>

                            {/* Data Security */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">5. Data Security</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    We implement enterprise-grade security measures including:
                                </p>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4 mt-4">
                                    <li>End-to-end encryption (TLS 1.3 in transit, AES-256 at rest)</li>
                                    <li>Multi-factor authentication (MFA)</li>
                                    <li>Role-based access control (RBAC)</li>
                                    <li>Regular security audits and penetration testing</li>
                                    <li>SOC 2 Type II compliance (in progress)</li>
                                    <li>ISO 27001 aligned practices</li>
                                </ul>
                            </div>

                            {/* Data Retention */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">6. Data Retention</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    We retain your data for as long as your account is active or as needed to provide services. Manufacturing data is retained according to your subscription terms. You may request deletion of your data at any time, subject to our legal retention requirements.
                                </p>
                            </div>

                            {/* Your Rights */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">7. Your Rights</h2>
                                <p className="text-muted-foreground leading-relaxed mb-4">
                                    Depending on your jurisdiction, you may have the right to:
                                </p>
                                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                                    <li>Access and receive a copy of your personal data</li>
                                    <li>Correct inaccurate or incomplete data</li>
                                    <li>Delete your personal data</li>
                                    <li>Object to or restrict processing</li>
                                    <li>Data portability (export your data)</li>
                                    <li>Withdraw consent at any time</li>
                                </ul>
                                <p className="text-muted-foreground leading-relaxed mt-4">
                                    To exercise these rights, contact us at <span className="text-neural-gold">privacy@industrialintelligence.com</span>
                                </p>
                            </div>

                            {/* International Transfers */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">8. International Data Transfers</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    Your data may be processed in servers located in India. For customers requiring data residency within India, we offer dedicated infrastructure options. We implement appropriate safeguards for any international data transfers where required.
                                </p>
                            </div>

                            {/* Cookies */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">9. Cookies and Tracking</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    We use cookies and similar technologies to enhance your experience, analyze traffic, and for marketing purposes. You can control cookies through your browser settings. Essential cookies required for platform operation cannot be disabled.
                                </p>
                            </div>

                            {/* Children */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">10. Children's Privacy</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    Our services are intended for business use and are not directed at individuals under 18 years of age. We do not knowingly collect personal information from children.
                                </p>
                            </div>

                            {/* Changes */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">11. Changes to This Policy</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last updated" date. Your continued use of our services after changes become effective constitutes acceptance.
                                </p>
                            </div>

                            {/* Contact */}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground mb-4">12. Contact Us</h2>
                                <p className="text-muted-foreground leading-relaxed">
                                    If you have questions about this Privacy Policy or our data practices, contact us at:
                                </p>
                                <div className="mt-4 p-4 bg-arc-black/30 rounded-lg border border-neural-gold/20">
                                    <p className="text-foreground font-semibold">Industrial Intelligence Private Limited</p>
                                    <p className="text-muted-foreground">Email: privacy@industrialintelligence.com</p>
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

export default PrivacyPolicy;
