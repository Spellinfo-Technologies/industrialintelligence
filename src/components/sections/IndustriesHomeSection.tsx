import { Box, Package, Car, Factory, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";
import WireframeCube from "@/components/animations/WireframeCube";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import GoldHalo from "@/components/animations/GoldHalo";
import industrialRoboticsFloor from "@/assets/industrial-robotics-floor.jpg";

const IndustriesHomeSection = () => {
  const industries = [
    {
      icon: <Box className="w-8 h-8" />,
      title: "Corrugation Manufacturing",
      reality: "High-speed, order-driven operations requiring precision scheduling and waste minimization.",
      challenges: "Corrugator efficiency, converting coordination, trim optimization",
      benefit: "Complete visibility and control across your corrugation operations.",
    },
    {
      icon: <Package className="w-8 h-8" />,
      title: "Polybag & Flexible Packaging",
      reality: "Multi-stage processes from extrusion to conversion with complex quality requirements.",
      challenges: "Process coordination, material variance, specification compliance",
      benefit: "End-to-end intelligence unifying your entire production chain.",
    },
    {
      icon: <Car className="w-8 h-8" />,
      title: "Automotive Components",
      reality: "Demanding OEM requirements for quality, delivery and traceability.",
      challenges: "JIT delivery, PPAP compliance, supply chain visibility",
      benefit: "Precision scheduling and quality tracking for OEM excellence.",
    },
    {
      icon: <Factory className="w-8 h-8" />,
      title: "Industrial & Process Manufacturing",
      reality: "Diverse product portfolios with complex resource allocation requirements.",
      challenges: "Multi-product complexity, capacity planning, operational variance",
      benefit: "Scalable intelligence that adapts to your operational complexity.",
    },
  ];

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Premium AI-generated industrial robotics floor imagery */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${industrialRoboticsFloor})` }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.18 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background)/0.85)_50%,hsl(var(--background))_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      </div>
      
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-carbon-dark/60 to-background/80" />
      
      {/* Robotics layer */}
      <RoboticsLayer variant="joints" />
      
      {/* Red ambient background glow */}
      <CinematicLight variant="red-ambient" intensity="medium" className="inset-0" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-20 relative">
          <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card-red border-power-red/20"
            whileHover={{ borderColor: 'hsl(var(--power-red) / 0.4)' }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-signal-red">
              Industries
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-5 text-foreground">
            Industry-Built. Leadership-Focused.
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Deep domain expertise translating into solutions that understand your operational reality.
          </p>
        </ScrollReveal>

        {/* Industries grid - Glass cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
          {industries.map((industry, index) => (
            <ScrollReveal key={index} delay={index * 0.1}>
              <motion.div 
                className="group relative h-full"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ perspective: '1000px' }}
              >
                <GlassCard 
                  variant={hoveredIndex === index ? "gold" : "default"} 
                  className="p-8 h-full transition-all duration-500"
                  hoverEffect={true}
                >
                  {/* Wireframe cube effect on hover */}
                  <WireframeCube isHovered={hoveredIndex === index} />

                  {/* Corner accents with glow animation */}
                  <motion.div 
                    className="absolute top-0 left-0 w-6 h-6 border-l border-t transition-all duration-500"
                    style={{
                      borderColor: hoveredIndex === index ? 'hsl(var(--neural-gold) / 0.5)' : 'transparent',
                      boxShadow: hoveredIndex === index ? '-2px -2px 10px hsl(47 98% 50% / 0.15)' : 'none'
                    }}
                  />
                  <motion.div 
                    className="absolute bottom-0 right-0 w-6 h-6 border-r border-b transition-all duration-500"
                    style={{
                      borderColor: hoveredIndex === index ? 'hsl(var(--neural-gold) / 0.5)' : 'transparent',
                      boxShadow: hoveredIndex === index ? '2px 2px 10px hsl(47 98% 50% / 0.15)' : 'none'
                    }}
                  />

                  {/* Icon with glow on hover */}
                  <motion.div 
                    className="inline-flex items-center justify-center w-14 h-14 mb-6 rounded-xl glass-card text-neural-gold transition-all duration-400"
                    style={{
                      borderColor: hoveredIndex === index ? 'hsl(var(--neural-gold) / 0.5)' : 'hsl(var(--border) / 0.3)',
                      boxShadow: hoveredIndex === index 
                        ? '0 0 25px hsl(47 98% 50% / 0.2), inset 0 0 15px hsl(47 98% 50% / 0.05)' 
                        : 'none',
                    }}
                  >
                    {industry.icon}
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold mb-5 text-foreground">
                    {industry.title}
                  </h3>

                  {/* Reality */}
                  <div className="mb-4">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-1.5">Operational Reality</span>
                    <p className="text-sm text-muted-foreground">{industry.reality}</p>
                  </div>

                  {/* Challenges */}
                  <div className="mb-4">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-1.5">Key Challenges</span>
                    <p className="text-sm text-muted-foreground">{industry.challenges}</p>
                  </div>

                  {/* Benefit - with glowing separator */}
                  <div className="pt-5 border-t border-neural-gold/10">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-neural-gold block mb-1.5">Leadership Benefit</span>
                    <p className="text-sm text-foreground">{industry.benefit}</p>
                  </div>
                </GlassCard>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        {/* View all link */}
        <ScrollReveal className="text-center" delay={0.4}>
          <Link 
            to="/industries" 
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg glass-card border-neural-gold/20 text-sm font-medium text-neural-gold hover:border-neural-gold/40 transition-all duration-300 uppercase tracking-wider"
          >
            Explore All Industries
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.div>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default IndustriesHomeSection;