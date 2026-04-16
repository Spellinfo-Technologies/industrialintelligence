import { Box, Package, Car, Factory } from "lucide-react";

const IndustriesSection = () => {
  const industries = [
    {
      icon: <Box className="w-8 h-8" />,
      title: "Corrugation",
      description: "Precision intelligence for corrugated packaging operations. Optimize production, reduce waste, and maximize throughput with real-time decision support.",
      stats: "Production Optimization",
    },
    {
      icon: <Package className="w-8 h-8" />,
      title: "Polybag & Flexible Packaging",
      description: "End-to-end visibility for flexible packaging manufacturing. From extrusion to conversion, gain complete command over your production chain.",
      stats: "Complete Visibility",
    },
    {
      icon: <Car className="w-8 h-8" />,
      title: "Automotive Suppliers",
      description: "Tier-1 and Tier-2 supplier intelligence. Meet OEM demands with precision scheduling, quality tracking, and supply chain orchestration.",
      stats: "Supply Chain Control",
    },
    {
      icon: <Factory className="w-8 h-8" />,
      title: "General Manufacturing",
      description: "Universal manufacturing intelligence for discrete and process industries. Scalable solutions that adapt to your operational complexity.",
      stats: "Scalable Intelligence",
    },
  ];

  return (
    <section id="industries" className="py-28 md:py-36 bg-carbon-dark relative">
      {/* Top border glow */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      
      <div className="container px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 border border-power-red/20 rounded-sm bg-power-red/5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-signal-red">
              Industries We Serve
            </span>
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
            Built for Manufacturing Excellence
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Deep domain expertise across industries that demand precision, efficiency, and intelligent decision-making.
          </p>
        </div>

        {/* Industry cards grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {industries.map((industry, index) => (
            <div
              key={index}
              className="group relative p-8 md:p-10 bg-arc-black border border-border/50 hover:border-neural-gold/30 transition-all duration-500"
            >
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-6 h-6 border-l border-t border-neural-gold/0 group-hover:border-neural-gold/30 transition-colors duration-500" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-r border-b border-neural-gold/0 group-hover:border-neural-gold/30 transition-colors duration-500" />
              
              {/* Number indicator */}
              <span className="absolute top-6 right-6 text-5xl font-bold text-border/30 group-hover:text-neural-gold/10 transition-colors duration-500">
                {String(index + 1).padStart(2, '0')}
              </span>
              
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-14 h-14 mb-6 border border-border/50 bg-graphite text-neural-gold group-hover:border-neural-gold/30 group-hover:bg-neural-gold/10 transition-all duration-300">
                {industry.icon}
              </div>
              
              {/* Content */}
              <div className="text-xs font-semibold uppercase tracking-widest text-neural-gold/70 mb-3">
                {industry.stats}
              </div>
              <h3 className="text-xl md:text-2xl font-semibold mb-4 text-foreground">
                {industry.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {industry.description}
              </p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </section>
  );
};

export default IndustriesSection;