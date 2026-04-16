import { useState, useEffect } from "react";
import SignupWizard from "@/components/SignupWizard";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import CinematicLight from "@/components/animations/CinematicLight";
import ArcReactorCore from "@/components/animations/ArcReactorCore";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, Building2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const loginSchema = z.object({
  companyCode: z.string().trim().min(2, { message: "Company code is required" }).max(20),
  email: z.string().trim().email({ message: "Invalid email address" }).max(255),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }).max(100),
});

type LoginFormData = z.infer<typeof loginSchema>;

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { companyCode: "", email: "", password: "" },
  });

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleLogin = async (data: LoginFormData) => {
    setIsLoading(true);
    const { error } = await signIn(data.email, data.password, data.companyCode);
    setIsLoading(false);

    if (error) {
      if (error.message.includes("Invalid login")) {
        toast.error("Invalid email or password");
      } else if (error.message.includes("Email not confirmed")) {
        toast.error("Please verify your email before logging in");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Welcome back to Industrial Intelligence™");
      navigate("/dashboard");
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In | Industrial Intelligence™</title>
        <meta name="description" content="Access your Industrial Intelligence™ dashboard. Enterprise manufacturing intelligence platform." />
      </Helmet>

      <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center">
        {/* Cinematic background */}
        <CinematicLight variant="gold-radial" intensity="medium" />
        <HUDOverlay variant="circles" />

        {/* Vignette */}
        <div className="absolute inset-0 bg-vignette pointer-events-none" />

        <div className="container max-w-md mx-auto px-4 py-12 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Logo / Reactor */}
            <div className="flex justify-center mb-8">
              <ArcReactorCore size="md" />
            </div>

            {/* Title */}
            <motion.div
              className="text-center mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-2">
                Industrial Intelligence<span className="text-neural-gold">™</span>
              </h1>
              <p className="text-muted-foreground text-sm">
                {isLogin ? "Access your command center" : "Join the intelligence network"}
              </p>
            </motion.div>

            {/* Auth Card */}
            <GlassCard variant="gold" className="p-6 md:p-8">
              {/* Tab Toggle */}
              <div className="flex mb-6 p-1 bg-muted/50 rounded-lg">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all duration-300 ${isLogin
                    ? "bg-neural-gold text-arc-black"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all duration-300 ${!isLogin
                    ? "bg-neural-gold text-arc-black"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  Sign Up
                </button>
              </div>

              <AnimatePresence mode="wait">
                {isLogin ? (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Form {...loginForm}>
                      <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                        <FormField
                          control={loginForm.control}
                          name="companyCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground">Company Code</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input
                                    {...field}
                                    placeholder="TESTCO"
                                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                    className="pl-10 bg-muted/50 border-border/50 focus:border-neural-gold"
                                  />
                                </div>
                              </FormControl>
                              <FormMessage className="text-signal-red text-xs" />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={loginForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground">Email</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input
                                    {...field}
                                    type="email"
                                    placeholder="admin@test.com"
                                    className="pl-10 bg-muted/50 border-border/50 focus:border-neural-gold"
                                  />
                                </div>
                              </FormControl>
                              <FormMessage className="text-signal-red text-xs" />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={loginForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground">Password</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input
                                    {...field}
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className="pl-10 pr-10 bg-muted/50 border-border/50 focus:border-neural-gold"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                  >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage className="text-signal-red text-xs" />
                            </FormItem>
                          )}
                        />

                        <Button
                          type="submit"
                          variant="gold"
                          className="w-full mt-6"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              Access Command Center
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </form>
                    </Form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signup"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <SignupWizard onBack={() => setIsLogin(true)} />
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Terms text */}

              {/* Info text */}
              <p className="text-xs text-muted-foreground text-center mt-6">
                By continuing, you agree to Industrial Intelligence™ Terms of Service and Privacy Policy.
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Auth;
