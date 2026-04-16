import { Building2, Heart, Layers, Handshake } from "lucide-react";

const TrustSection = () => {
  const trustPillars = [
    {
      icon: <Building2 className="w-6 h-6" />,
      title: "Enterprise-Grade Platform",
      description: "Built for scale. Bank-level security. 99.9% uptime. The infrastructure that Fortune 500 companies trust.",
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Human-First Technology",
      description: "Technology that respects human judgment. We augment your team's intelligence, never replace their expertise.",
    },
    {
      icon: <Layers className="w-6 h-6" />,
      title: "Deep Industry Understanding",
      description: "Decades of combined manufacturing experience. We speak your language and understand your challenges.",
    },
    {
      icon: <Handshake className="w-6 h-6" />,
      title: "Premium Partnership Model",
      description: "Not just a vendor, a strategic partner. Dedicated success teams committed to your operational excellence.",
    },
  ];

  return (
    <section id="about" className="py-28 md:py-36 bg-arc-black relative overflow-hidden">
      {/* Subtle HUD grid */}
      <div 
        className="absolute inset-0 opacity-[0.01]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} 
      />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 border border-neural-gold/20 rounded-sm bg-neural-gold/5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Why Industrial Intelligence
            </span>
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
            Trust Built on Excellence
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            The foundation of our platform is not just technology — it's a commitment to manufacturing leadership everywhere.
          </p>
        </div>

        {/* Trust pillars grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {trustPillars.map((pillar, index) => (
            <div
              key={index}
              className="group flex gap-6 p-8 bg-carbon-dark/50 border border-border/30 hover:border-neural-gold/20 transition-all duration-500"
            >
              {/* Icon with frame */}
              <div className="flex-shrink-0">
                <div className="relative inline-flex items-center justify-center w-14 h-14 border border-border/50 bg-arc-black text-neural-gold group-hover:border-neural-gold/30 transition-colors duration-300">
                  {/* Corner dots */}
                  <div className="absolute -top-0.5 -left-0.5 w-1 h-1 bg-neural-gold/40" />
                  <div className="absolute -top-0.5 -right-0.5 w-1 h-1 bg-neural-gold/40" />
                  <div className="absolute -bottom-0.5 -left-0.5 w-1 h-1 bg-neural-gold/40" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-1 h-1 bg-neural-gold/40" />
                  {pillar.icon}
                </div>
              </div>
              
              {/* Content */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-foreground">
                  {pillar.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;