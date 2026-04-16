import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScannerLine from "@/components/animations/ScannerLine";

const TrustedBySection = () => {
  const logos = [
    { name: "Global Packaging Groups", category: "Corrugation" },
    { name: "Automotive Tier-1 Suppliers", category: "Automotive" },
    { name: "Life Sciences Leaders", category: "Pharma" },
    { name: "Food & Beverage Giants", category: "F&B" },
    { name: "Electronics Manufacturers", category: "EMS" },
  ];

  return (
    <section className="relative py-20 bg-arc-black border-y border-neural-gold/10 overflow-hidden">
      {/* Scanner line effect */}
      <ScannerLine />
      
      {/* Subtle grid background */}
      <div 
        className="absolute inset-0 opacity-[0.015]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} 
      />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <motion.p 
          className="text-center text-xs font-medium text-muted-foreground uppercase tracking-[0.25em] mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          Trusted by forward-thinking manufacturing CEOs
        </motion.p>
        
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8">
          {logos.map((logo, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              <GlassCard 
                variant="default" 
                hoverEffect={true}
                className="px-6 py-4 group"
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-semibold text-neural-gold/60 uppercase tracking-widest">
                    {logo.category}
                  </span>
                  <span className="text-xs font-medium text-foreground/50 group-hover:text-foreground/70 uppercase tracking-wider whitespace-nowrap transition-colors duration-300">
                    {logo.name}
                  </span>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Glow separator */}
        <div className="glow-separator w-1/3 mx-auto mt-16" />
      </div>
    </section>
  );
};

export default TrustedBySection;