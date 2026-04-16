import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import FloatingParticles from "@/components/animations/FloatingParticles";

const CustomerStoriesSection = () => {
  const testimonials = [
    {
      quote: "Industrial Intelligence™ helped us move beyond dashboards — into true decision clarity. For the first time, our leadership team operates from a single source of truth.",
      author: "Managing Director",
      company: "Global Packaging Group",
      region: "Europe",
    },
    {
      quote: "This is what modern manufacturing leadership should feel like — calm, informed and strategic. The noise is gone. Only clarity remains.",
      author: "Chief Operating Officer",
      company: "Automotive Supplier",
      region: "North America",
    },
    {
      quote: "We finally have the intelligence layer our operations demanded. The platform doesn't just show data — it guides decisions.",
      author: "Plant Director",
      company: "Flexible Packaging Manufacturer",
      region: "Asia Pacific",
    },
  ];

  return (
    <section className="py-24 md:py-32 bg-carbon-dark relative overflow-hidden">
      {/* Floating particles and bokeh */}
      <FloatingParticles />

      {/* Abstract robotic silhouette - wireframe lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        {/* Geometric robotic arm lines */}
        <motion.div
          className="absolute top-1/4 left-10 w-40 h-px bg-gradient-to-r from-neural-gold to-transparent"
          style={{ transform: 'rotate(-30deg)' }}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <motion.div
          className="absolute top-1/3 left-20 w-32 h-px bg-gradient-to-r from-neural-gold to-transparent"
          style={{ transform: 'rotate(45deg)' }}
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1 }}
        />
        <motion.div
          className="absolute bottom-1/3 right-10 w-48 h-px bg-gradient-to-l from-neural-gold to-transparent"
          style={{ transform: 'rotate(20deg)' }}
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 9, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 2 }}
        />
        <motion.div
          className="absolute bottom-1/4 right-24 w-24 h-px bg-gradient-to-l from-neural-gold to-transparent"
          style={{ transform: 'rotate(-60deg)' }}
          animate={{ opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 11, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 3 }}
        />
        {/* Joint circles */}
        <motion.div
          className="absolute top-1/4 left-10 w-3 h-3 rounded-full border border-neural-gold/30"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <motion.div
          className="absolute bottom-1/3 right-10 w-4 h-4 rounded-full border border-neural-gold/30"
          animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 7, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1.5 }}
        />
      </div>

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div 
            className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-neural-gold/20 rounded-sm bg-neural-gold/5"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Customer Voices
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            What Industry Leaders Say
          </h2>
        </ScrollReveal>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <ScrollReveal key={index} delay={index * 0.15}>
              <motion.div 
                className="relative p-8 bg-arc-black border border-border/30 h-full"
                whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.2)' }}
                transition={{ duration: 0.4 }}
              >
                {/* Quote mark with glow */}
                <motion.div 
                  className="absolute top-6 right-6 text-4xl font-serif text-neural-gold/20"
                  animate={{ opacity: [0.15, 0.3, 0.15] }}
                  transition={{ duration: 5, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: index }}
                >
                  "
                </motion.div>

                {/* Quote */}
                <blockquote className="text-base text-foreground leading-relaxed mb-8 relative z-10">
                  "{testimonial.quote}"
                </blockquote>

                {/* Author */}
                <div className="pt-6 border-t border-border/30">
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {testimonial.author}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.company}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mt-1">
                    {testimonial.region}
                  </p>
                </div>

                {/* Subtle corner glow on hover */}
                <motion.div 
                  className="absolute bottom-0 right-0 w-20 h-20 rounded-full bg-neural-gold/0 blur-[40px]"
                  whileHover={{ backgroundColor: 'hsl(var(--neural-gold) / 0.05)' }}
                  transition={{ duration: 0.5 }}
                />
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerStoriesSection;
