import { Linkedin, Twitter, Mail, Shield, Award, Lock, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import RoboticsLayer from "@/components/animations/RoboticsLayer";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative py-24 bg-arc-black overflow-hidden">
      {/* Top glowing separator */}
      <div className="absolute top-0 left-0 right-0 glow-separator" />

      {/* Robotics layer */}
      <RoboticsLayer variant="arc" className="opacity-20" />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.01]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 md:gap-8 mb-20">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-1 mb-8">
              <span className="text-xl font-semibold text-foreground tracking-tight">
                Industrial Intelligence
              </span>
              <motion.span
                className="text-xl text-neural-gold"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                ™
              </motion.span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm mb-8 leading-relaxed">
              The brain of modern manufacturing. Industrial 5.0 decision intelligence delivering clarity, command and measurable performance for forward-thinking leaders.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md glass-card border-neural-gold/20 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 text-neural-gold" />
                <span>SOC 2 Type II</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md glass-card border-neural-gold/20 text-xs text-muted-foreground">
                <Award className="w-3.5 h-3.5 text-neural-gold" />
                <span>ISO 27001</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md glass-card border-neural-gold/20 text-xs text-muted-foreground">
                <Lock className="w-3.5 h-3.5 text-neural-gold" />
                <span>GDPR</span>
              </div>
            </div>

            {/* Social links - glass style */}
            <div className="flex items-center gap-3">
              {[
                { icon: <Linkedin className="w-4 h-4" />, label: "LinkedIn", href: "https://linkedin.com" },
                { icon: <Twitter className="w-4 h-4" />, label: "Twitter", href: "https://twitter.com" },
                { icon: <Mail className="w-4 h-4" />, label: "Email", href: "mailto:contact@industrialintelligence.com" },
              ].map((social, i) => (
                <motion.a
                  key={i}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-card text-muted-foreground hover:text-neural-gold hover:border-neural-gold/30 transition-all duration-300"
                  aria-label={social.label}
                  whileHover={{ y: -2 }}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-foreground mb-6 pb-2 border-b border-neural-gold/10">Platform</h4>
            <ul className="space-y-4">
              {[
                { label: 'Platform Overview', href: '/platform' },
                { label: 'Modules', href: '/modules' },
                { label: 'Architecture', href: '/architecture' },
                { label: 'Security', href: '/security' },
                { label: 'ROI Calculator', href: '/roi' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-muted-foreground hover:text-neural-gold transition-colors duration-300 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-neural-gold/0 group-hover:bg-neural-gold/50 transition-all duration-300" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Industries links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-foreground mb-6 pb-2 border-b border-neural-gold/10">Industries</h4>
            <ul className="space-y-4">
              {[
                { label: 'All Industries', href: '/industries' },
                { label: 'Case Studies', href: '/case-studies' },
                { label: 'Clients', href: '/clients' },
                { label: 'Resources', href: '/resources' },
                { label: 'Tools', href: '/tools' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-muted-foreground hover:text-neural-gold transition-colors duration-300 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-neural-gold/0 group-hover:bg-neural-gold/50 transition-all duration-300" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-foreground mb-6 pb-2 border-b border-neural-gold/10">Company</h4>
            <ul className="space-y-4">
              {[
                { label: 'About', href: '/about' },
                { label: 'Careers', href: '/careers' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Contact', href: '/contact' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-muted-foreground hover:text-neural-gold transition-colors duration-300 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-neural-gold/0 group-hover:bg-neural-gold/50 transition-all duration-300" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Enterprise Credentials Bar */}
        <div className="mb-12 py-6 border-y border-neural-gold/10">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neural-gold" />
              <span>99.9% Uptime SLA</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neural-gold" />
              <span>End-to-End Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neural-gold" />
              <span>India Data Residency</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neural-gold" />
              <span>24/7 Enterprise Support</span>
            </div>
          </div>
        </div>

        {/* Bottom bar - glass panel */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-xs text-muted-foreground">
            © {currentYear} Industrial Intelligence™ Private Limited. All rights reserved.
          </p>
          <div className="flex items-center gap-8 text-xs text-muted-foreground">
            <Link to="/privacy" className="hover:text-neural-gold transition-colors duration-300">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-neural-gold transition-colors duration-300">
              Terms of Service
            </Link>
            <Link to="/security" className="hover:text-neural-gold transition-colors duration-300">
              Security
            </Link>
          </div>
        </div>

        {/* Global tagline with glow */}
        <motion.div
          className="mt-16 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <p className="text-[10px] text-neural-gold/30 uppercase tracking-[0.4em]">
            Powering Industrial Intelligence Worldwide
          </p>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;