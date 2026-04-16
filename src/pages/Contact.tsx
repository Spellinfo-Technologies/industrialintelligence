import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Mail, Phone, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";

const Contact = () => {
  return (
    <Layout>
      <SEOHead path="/contact" />

      <PageHeader
        badge="Get In Touch"
        title="Request Strategy"
        titleAccent="Call"
        subtitle="Speak with our advisory team"
        description="Every conversation begins with understanding your unique context. Share your requirements and we'll prepare accordingly."
      />

      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arm" className="opacity-25" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 max-w-6xl mx-auto">
            {/* Form */}
            <ScrollReveal>
              <GlassCard variant="gold" className="p-8 md:p-10">
                <h2 className="text-xl font-semibold mb-8 text-foreground">Request Information</h2>
                <form className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Name</label>
                      <Input
                        placeholder="Full Name"
                        className="bg-arc-black/50 border-border/30 focus:border-neural-gold/50 rounded-lg backdrop-blur-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Company</label>
                      <Input
                        placeholder="Company Name"
                        className="bg-arc-black/50 border-border/30 focus:border-neural-gold/50 rounded-lg backdrop-blur-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Email</label>
                    <Input
                      type="email"
                      placeholder="email@company.com"
                      className="bg-arc-black/50 border-border/30 focus:border-neural-gold/50 rounded-lg backdrop-blur-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Industry</label>
                    <Select>
                      <SelectTrigger className="bg-arc-black/50 border-border/30 rounded-lg backdrop-blur-sm">
                        <SelectValue placeholder="Select Industry" />
                      </SelectTrigger>
                      <SelectContent className="glass-card border-border/30">
                        <SelectItem value="corrugation">Corrugation</SelectItem>
                        <SelectItem value="polybag">Polybag & Flexible Packaging</SelectItem>
                        <SelectItem value="automotive">Automotive</SelectItem>
                        <SelectItem value="general">General Manufacturing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Message</label>
                    <Textarea
                      placeholder="Tell us about your requirements..."
                      className="bg-arc-black/50 border-border/30 focus:border-neural-gold/50 rounded-lg backdrop-blur-sm min-h-[140px]"
                    />
                  </div>
                  <Button variant="hero" size="lg" className="w-full">
                    Submit Request
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </GlassCard>
            </ScrollReveal>

            {/* Contact Info */}
            <div className="space-y-8">
              <ScrollReveal delay={0.1}>
                <div className="relative">
                  <GoldHalo size="sm" className="top-0 left-0" />
                  <h2 className="text-xl font-semibold mb-8 text-foreground">Direct Contact</h2>
                  <div className="space-y-5">
                    {[
                      { icon: <Mail className="w-5 h-5" />, text: "contact@industrialintelligence.com" },
                      { icon: <Phone className="w-5 h-5" />, text: "+1 (800) INTEL-5.0" },
                      { icon: <MapPin className="w-5 h-5" />, text: "Global Operations" },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        className="flex items-center gap-4"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                      >
                        <div className="w-10 h-10 rounded-lg glass-card border-neural-gold/30 flex items-center justify-center text-neural-gold">
                          {item.icon}
                        </div>
                        <span className="text-muted-foreground">{item.text}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.2}>
                <GlassCard variant="default" className="p-6">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Our team typically responds within one business day. For urgent matters, please indicate in your message.
                  </p>
                </GlassCard>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;