interface PageHeaderProps {
  badge?: string;
  badgeColor?: "gold" | "red";
  title: string;
  titleAccent?: string;
  subtitle?: string;
  description?: string;
}

const PageHeader = ({ badge, badgeColor = "gold", title, titleAccent, subtitle, description }: PageHeaderProps) => {
  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-28 bg-arc-black relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-hero-pattern" />
      
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-power-red/5 blur-[150px]" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {badge && (
            <div className={`inline-flex items-center gap-2 px-3 py-1 mb-8 border rounded-sm ${
              badgeColor === "gold" 
                ? "border-neural-gold/20 bg-neural-gold/5" 
                : "border-power-red/20 bg-power-red/5"
            }`}>
              <span className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
                badgeColor === "gold" ? "text-neural-gold" : "text-signal-red"
              }`}>
                {badge}
              </span>
            </div>
          )}

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="text-foreground">{title}</span>
            {titleAccent && (
              <>
                <br />
                <span className="text-gradient-gold">{titleAccent}</span>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="text-xl md:text-2xl font-light text-muted-foreground mb-6">
              {subtitle}
            </p>
          )}

          {description && (
            <p className="text-base text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      
      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </section>
  );
};

export default PageHeader;
