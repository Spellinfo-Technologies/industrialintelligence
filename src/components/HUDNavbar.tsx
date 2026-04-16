import { Button } from "@/components/ui/button";
import { Menu, X, User, LogOut, Settings, FolderOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const HUDNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut, loading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 50);
      
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(scrollY / Math.max(docHeight, 1), 1);
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getUserInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  const platformLinks = [
    { label: "Platform Overview", href: "/platform", description: "Enterprise intelligence architecture" },
    { label: "Modules & Capabilities", href: "/modules", description: "Complete capability suite" },
    { label: "Tools & Calculators", href: "/tools", description: "Free professional tools" },
    { label: "ROI Calculator", href: "/roi", description: "Calculate your savings" },
    { label: "Architecture", href: "/architecture", description: "Intelligence engine design" },
    { label: "Security & Trust", href: "/security", description: "Enterprise-grade compliance" },
  ];

  const industryLinks = [
    { label: "Industries Overview", href: "/industries", description: "Sector-specific solutions" },
    { label: "Pharma & Life Sciences", href: "/industries/pharma", description: "FDA-ready manufacturing intelligence" },
    { label: "Food & Beverage", href: "/industries/food-beverage", description: "Safety & traceability command" },
    { label: "Electronics / EMS", href: "/industries/electronics", description: "Precision yield optimization" },
    { label: "Heavy Industrial", href: "/industries/heavy-industrial", description: "Capital equipment excellence" },
    { label: "Printing & Paper", href: "/industries/printing", description: "Converting optimization" },
    { label: "Who We Work With", href: "/clients", description: "Enterprise partnerships" },
    { label: "Case Studies", href: "/case-studies", description: "Proven outcomes" },
  ];

  const companyLinks = [
    { label: "About Leadership", href: "/about", description: "Executive team" },
    { label: "Careers", href: "/careers", description: "Join our mission" },
    { label: "Resources", href: "/resources", description: "Insights & research" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <motion.nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled
          ? "bg-arc-black/90 backdrop-blur-xl border-b border-neural-gold/20"
          : "bg-arc-black/80 backdrop-blur-lg border-b border-border/10"
      )}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* HUD Progress Bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-neural-gold via-warm-gold to-neural-gold"
        style={{ width: `${scrollProgress * 100}%` }}
        transition={{ duration: 0.1 }}
      />

      {/* HUD Corner Accents */}
      <AnimatePresence>
        {scrolled && (
          <>
            <motion.div
              className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-neural-gold/40"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            />
            <motion.div
              className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-neural-gold/40"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Gold glow effect when scrolled */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neural-gold/5 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 md:h-20">
          {/* Logo with reactor glow */}
          <Link to="/" className="flex items-center gap-2 group relative">
            <motion.div
              className="absolute -inset-4 rounded-full bg-neural-gold/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
            <motion.div
              className="relative flex items-center gap-1"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              {/* Mini arc reactor logo */}
              <motion.div
                className="w-8 h-8 rounded-full mr-2 relative hidden sm:block"
                style={{
                  background: "radial-gradient(circle, hsl(0 95% 34% / 0.6) 0%, hsl(1 82% 16% / 0.3) 60%, transparent 100%)",
                  boxShadow: "0 0 20px hsl(0 95% 34% / 0.4)",
                }}
                animate={{
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0 0 20px hsl(0 95% 34% / 0.4)",
                    "0 0 30px hsl(0 95% 34% / 0.6)",
                    "0 0 20px hsl(0 95% 34% / 0.4)",
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <motion.div
                  className="absolute inset-2 rounded-full"
                  style={{
                    background: "radial-gradient(circle, hsl(47 98% 50% / 0.8) 0%, hsl(43 76% 52% / 0.4) 100%)",
                    boxShadow: "0 0 10px hsl(47 98% 50% / 0.6)",
                  }}
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
              <span className="text-base md:text-lg font-semibold text-foreground tracking-tight">
                Industrial Intelligence
              </span>
              <motion.span
                className="text-base md:text-lg font-semibold text-neural-gold"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ™
              </motion.span>
            </motion.div>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <NavigationMenu>
              <NavigationMenuList>
                {/* Platform Dropdown */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-foreground data-[state=open]:text-neural-gold text-sm font-medium uppercase tracking-wider h-10 px-4 transition-colors duration-300">
                    Platform
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <motion.ul
                      className="grid w-[400px] gap-1 p-4 bg-arc-black/95 backdrop-blur-xl border border-neural-gold/20"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {platformLinks.map((link) => (
                        <li key={link.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              to={link.href}
                              className={cn(
                                "block select-none space-y-1 p-3 leading-none no-underline outline-none transition-all hover:bg-neural-gold/10 group rounded-md",
                                isActive(link.href) && "bg-neural-gold/10"
                              )}
                            >
                              <div className="text-sm font-medium text-foreground group-hover:text-neural-gold transition-colors">
                                {link.label}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {link.description}
                              </p>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </motion.ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Industries Dropdown */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-foreground data-[state=open]:text-neural-gold text-sm font-medium uppercase tracking-wider h-10 px-4 transition-colors duration-300">
                    Industries
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <motion.ul
                      className="grid w-[350px] gap-1 p-4 bg-arc-black/95 backdrop-blur-xl border border-neural-gold/20"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {industryLinks.map((link) => (
                        <li key={link.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              to={link.href}
                              className={cn(
                                "block select-none space-y-1 p-3 leading-none no-underline outline-none transition-all hover:bg-neural-gold/10 group rounded-md",
                                isActive(link.href) && "bg-neural-gold/10"
                              )}
                            >
                              <div className="text-sm font-medium text-foreground group-hover:text-neural-gold transition-colors">
                                {link.label}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {link.description}
                              </p>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </motion.ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Company Dropdown */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-foreground data-[state=open]:text-neural-gold text-sm font-medium uppercase tracking-wider h-10 px-4 transition-colors duration-300">
                    Company
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <motion.ul
                      className="grid w-[300px] gap-1 p-4 bg-arc-black/95 backdrop-blur-xl border border-neural-gold/20"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {companyLinks.map((link) => (
                        <li key={link.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              to={link.href}
                              className={cn(
                                "block select-none space-y-1 p-3 leading-none no-underline outline-none transition-all hover:bg-neural-gold/10 group rounded-md",
                                isActive(link.href) && "bg-neural-gold/10"
                              )}
                            >
                              <div className="text-sm font-medium text-foreground group-hover:text-neural-gold transition-colors">
                                {link.label}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {link.description}
                              </p>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </motion.ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Direct Links */}
                <NavigationMenuItem>
                  <Link
                    to="/pricing"
                    className={cn(
                      "text-sm font-medium uppercase tracking-wider px-4 py-2 transition-colors duration-300",
                      isActive("/pricing") ? "text-neural-gold" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Pricing
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Desktop CTA & User Menu */}
          <div className="hidden lg:flex items-center gap-3">
            {!loading && (
              <>
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        className="relative h-10 w-10 rounded-full border border-neural-gold/30 hover:border-neural-gold/60 p-0"
                      >
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-neural-gold/20 text-neural-gold font-semibold">
                            {getUserInitials()}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      className="w-56 bg-arc-black/95 backdrop-blur-xl border border-neural-gold/20" 
                      align="end"
                    >
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium text-foreground">Account</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-border/50" />
                      <DropdownMenuItem asChild>
                        <Link to="/tools" className="flex items-center cursor-pointer">
                          <FolderOpen className="mr-2 h-4 w-4" />
                          <span>My Calculations</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/contact" className="flex items-center cursor-pointer">
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Settings</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-border/50" />
                      <DropdownMenuItem 
                        onClick={handleSignOut}
                        className="text-signal-red focus:text-signal-red cursor-pointer"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Sign Out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link to="/auth">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-neural-gold border border-border/50 hover:border-neural-gold/50"
                    >
                      <User className="w-4 h-4 mr-2" />
                      Sign In
                    </Button>
                  </Link>
                )}
              </>
            )}
            
            <Link to="/contact">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <Button
                  variant="gold"
                  size="sm"
                  className="relative overflow-hidden group"
                >
                  <span className="relative z-10">Request Strategy Call</span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-neural-gold/20 via-warm-gold/30 to-neural-gold/20"
                    animate={{
                      x: ["-100%", "100%"],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                </Button>
              </motion.div>
            </Link>
          </div>

          {/* Mobile menu button */}
          <motion.button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-foreground hover:text-neural-gold transition-colors relative"
            aria-label="Toggle menu"
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="w-5 h-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile navigation with glass effect */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="lg:hidden py-6 border-t border-neural-gold/20 max-h-[80vh] overflow-y-auto bg-arc-black/95 backdrop-blur-xl"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="flex flex-col gap-1">
                {/* User section for mobile */}
                {!loading && (
                  <div className="py-2 mb-2">
                    {user ? (
                      <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-neural-gold/20 text-neural-gold text-sm font-semibold">
                              {getUserInitials()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm text-foreground truncate max-w-[180px]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleSignOut}
                          className="text-signal-red hover:text-signal-red"
                        >
                          <LogOut className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Link
                        to="/auth"
                        className="flex items-center gap-2 px-2 py-2 text-neural-gold"
                        onClick={() => setIsOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span className="text-sm font-medium">Sign In / Sign Up</span>
                      </Link>
                    )}
                  </div>
                )}

                {/* Platform Section */}
                <div className="py-2 border-t border-neural-gold/10">
                  <p className="text-xs font-semibold uppercase tracking-widest text-neural-gold mb-2 px-2">Platform</p>
                  {platformLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        to={link.href}
                        className="text-sm text-muted-foreground hover:text-neural-gold transition-colors py-2 px-2 block"
                        onClick={() => setIsOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Industries Section */}
                <div className="py-2 border-t border-neural-gold/10">
                  <p className="text-xs font-semibold uppercase tracking-widest text-neural-gold mb-2 px-2 pt-2">Industries</p>
                  {industryLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                    >
                      <Link
                        to={link.href}
                        className="text-sm text-muted-foreground hover:text-neural-gold transition-colors py-2 px-2 block"
                        onClick={() => setIsOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Company Section */}
                <div className="py-2 border-t border-neural-gold/10">
                  <p className="text-xs font-semibold uppercase tracking-widest text-neural-gold mb-2 px-2 pt-2">Company</p>
                  {companyLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + i * 0.05 }}
                    >
                      <Link
                        to={link.href}
                        className="text-sm text-muted-foreground hover:text-neural-gold transition-colors py-2 px-2 block"
                        onClick={() => setIsOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Pricing */}
                <motion.div
                  className="py-2 border-t border-neural-gold/10"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Link
                    to="/pricing"
                    className="text-sm text-muted-foreground hover:text-neural-gold transition-colors py-2 px-2 block pt-4"
                    onClick={() => setIsOpen(false)}
                  >
                    Pricing
                  </Link>
                </motion.div>

                {/* CTA */}
                <motion.div
                  className="pt-4 mt-2 border-t border-neural-gold/20 px-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <Link to="/contact" onClick={() => setIsOpen(false)}>
                    <Button variant="gold" size="sm" className="w-full">
                      Request Strategy Call
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default HUDNavbar;
