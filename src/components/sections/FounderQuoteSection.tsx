const FounderQuoteSection = () => {
  return (
    <section className="py-28 md:py-36 bg-carbon-dark relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-neural-gold/3 blur-[150px]" />
      
      {/* Top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Quote marks */}
          <div className="inline-flex items-center justify-center mb-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-px bg-gradient-to-r from-transparent to-neural-gold/40" />
              <div className="w-3 h-3 rotate-45 border border-neural-gold/40" />
              <div className="w-12 h-px bg-gradient-to-l from-transparent to-neural-gold/40" />
            </div>
          </div>

          {/* Quote text */}
          <blockquote className="text-xl md:text-2xl lg:text-3xl font-light leading-relaxed mb-12 text-foreground">
            <span className="text-neural-gold">"</span>
            We don't just digitize factories — we build the nervous system of modern industry.
            <span className="text-neural-gold">"</span>
          </blockquote>

          {/* Author */}
          <div className="flex flex-col items-center">
            {/* Author avatar with HUD frame */}
            <div className="relative w-16 h-16 mb-6">
              {/* Frame corners */}
              <div className="absolute -top-1 -left-1 w-3 h-3 border-l border-t border-neural-gold/40" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-r border-t border-neural-gold/40" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-l border-b border-neural-gold/40" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-r border-b border-neural-gold/40" />
              
              <div className="w-full h-full bg-gradient-to-br from-power-red to-core-red flex items-center justify-center text-foreground font-bold text-lg">
                CJ
              </div>
            </div>
            
            <p className="text-base font-semibold text-foreground uppercase tracking-wide">
              CJ Mano Ranjith
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Founder & CEO
            </p>
          </div>
        </div>
      </div>
      
      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </section>
  );
};

export default FounderQuoteSection;