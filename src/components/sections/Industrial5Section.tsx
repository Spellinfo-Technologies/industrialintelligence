import { Brain, Users, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";
import neuralBrain from "@/assets/neural-intelligence-brain.jpg";

const Industrial5Section = () => {
  const pillars = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: "Decision Intelligence",
      description: "Transform raw data into strategic decisions. Synthesizing complex manufacturing insights into clear, actionable intelligence.",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Human-Centered",
      description: "Technology that amplifies human judgment. Empowering your leadership team with precision tools for clarity and control.",
    },
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: "Insight, Not Noise",
      description: "Cut through complexity. Delivering calm, strategic intelligence for confident decisions at the speed of industry.",
    },
  ];

  return (
    <section className="py-28 md:py-36 bg-arc-black relative overflow-hidden">
      {/* Premium AI-generated neural brain imagery */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${neuralBrain})` }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.2 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--arc-black)/0.8)_60%,hsl(var(--arc-black))_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-transparent to-arc-black" />
      </div>
      
      {/* Subtle ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-power-red/3 blur-[150px]" />
      
      {/* HUD grid overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} 
      />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 border border-neural-gold/20 rounded-sm bg-neural-gold/5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
                The Future of Industry
              </span>
            </div>
            
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              <span className="text-foreground">Welcome to Industrial 5.0</span>
            </h2>
            <p className="text-xl md:text-2xl font-light text-muted-foreground">
              Human + Machine Intelligence
            </p>
          </div>

          {/* Three pillars */}
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 mb-20">
            {pillars.map((pillar, index) => (
              <div key={index} className="group text-center">
                {/* Icon with HUD frame */}
                <div className="relative inline-flex items-center justify-center w-16 h-16 mb-8">
                  {/* Corner brackets */}
                  <div className="absolute top-0 left-0 w-3 h-3 border-l border-t border-neural-gold/30 group-hover:border-neural-gold/60 transition-colors duration-500" />
                  <div className="absolute top-0 right-0 w-3 h-3 border-r border-t border-neural-gold/30 group-hover:border-neural-gold/60 transition-colors duration-500" />
                  <div className="absolute bottom-0 left-0 w-3 h-3 border-l border-b border-neural-gold/30 group-hover:border-neural-gold/60 transition-colors duration-500" />
                  <div className="absolute bottom-0 right-0 w-3 h-3 border-r border-b border-neural-gold/30 group-hover:border-neural-gold/60 transition-colors duration-500" />
                  
                  <div className="text-neural-gold group-hover:text-crown-gold transition-colors duration-300">
                    {pillar.icon}
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold mb-4 text-foreground uppercase tracking-wide">
                  {pillar.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom statement with HUD styling */}
          <div className="relative pt-16 border-t border-border/30">
            {/* Center accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 bg-arc-black">
              <div className="w-2 h-2 rotate-45 border border-neural-gold/40" />
            </div>
            
            <p className="text-lg md:text-xl text-center text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Industrial Intelligence™ empowers leadership with 
              <span className="text-foreground font-medium"> insight, not noise</span> — 
              enabling strategic decisions at the pace of modern manufacturing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Industrial5Section;