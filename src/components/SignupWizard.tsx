import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth, SignUpData } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
    ArrowRight, ArrowLeft, Loader2, Mail, Lock, User,
    Building2, MapPin, Check,
    Package, Printer, UtensilsCrossed, Pill, HeartPulse,
    FlaskConical, Shirt, Car, Cpu, Factory, Cog, Wrench,
    Truck, Building, Recycle, Leaf
} from "lucide-react";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { INDUSTRY_GROUPS, Industry } from "@/lib/industry-data";
import { cn } from "@/lib/utils";

// Step 1: Account Schema
const accountSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().trim().email("Invalid email address").max(255),
    password: z.string().min(6, "Password must be at least 6 characters").max(100),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

// Step 3: Company Schema
const companySchema = z.object({
    companyName: z.string().trim().min(2, "Company name required").max(100),
    companyCode: z.string().trim().max(20).toUpperCase()
        .optional()
        .transform(val => val === "" ? undefined : val),
    branchName: z.string().trim().max(100).optional(),
});

type AccountData = z.infer<typeof accountSchema>;
type CompanyData = z.infer<typeof companySchema>;

interface SignupWizardProps {
    onBack: () => void;
}

// Icon mapping for industries
const ICON_MAP: Record<string, React.ComponentType<any>> = {
    Package, Printer, UtensilsCrossed, Pill, HeartPulse,
    FlaskConical, Shirt, Car, Cpu, Factory, Cog, Wrench,
    Truck, Building2: Building, Recycle, Leaf,
};

const SignupWizard = ({ onBack }: SignupWizardProps) => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [accountData, setAccountData] = useState<AccountData | null>(null);
    const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(null);
    const { signUp } = useAuth();
    const navigate = useNavigate();

    const accountForm = useForm<AccountData>({
        resolver: zodResolver(accountSchema),
        defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    });

    const companyForm = useForm<CompanyData>({
        resolver: zodResolver(companySchema),
        defaultValues: { companyName: "", companyCode: "", branchName: "Head Office" },
    });

    // Step 1: Account details
    const handleAccountSubmit = (data: AccountData) => {
        setAccountData(data);
        setStep(2);
    };

    // Step 2: Industry selection
    const handleIndustrySelect = (industry: Industry) => {
        setSelectedIndustry(industry);
        setStep(3);
    };

    // Step 3: Company details & final submit
    const handleCompanySubmit = async (data: CompanyData) => {
        if (!accountData || !selectedIndustry) return;

        setIsLoading(true);
        const signUpData: SignUpData = {
            email: accountData.email,
            password: accountData.password,
            name: accountData.name,
            industryCode: selectedIndustry.code,
            companyName: data.companyName,
            companyCode: data.companyCode || undefined,
            branchName: data.branchName || "Head Office",
        };

        const { error } = await signUp(signUpData);
        setIsLoading(false);

        if (error) {
            toast.error(error.message);
        } else {
            toast.success(`Welcome to Industrial Intelligence™! Your ${selectedIndustry.name} workspace is ready.`);
            navigate("/dashboard");
        }
    };

    const goBack = () => {
        if (step === 1) {
            onBack();
        } else {
            setStep(step - 1);
        }
    };

    return (
        <div className="space-y-6">
            {/* Progress indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center">
                        <div
                            className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                                step >= s
                                    ? "bg-neural-gold text-arc-black"
                                    : "bg-muted/50 text-muted-foreground"
                            )}
                        >
                            {step > s ? <Check className="w-4 h-4" /> : s}
                        </div>
                        {s < 3 && (
                            <div
                                className={cn(
                                    "w-8 h-0.5 mx-1.5",
                                    step > s ? "bg-neural-gold" : "bg-muted/30"
                                )}
                            />
                        )}
                    </div>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {/* Step 1: Account */}
                {step === 1 && (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h3 className="text-lg font-semibold text-foreground mb-4">Create Your Account</h3>
                        <Form {...accountForm}>
                            <form onSubmit={accountForm.handleSubmit(handleAccountSubmit)} className="space-y-4">
                                <FormField
                                    control={accountForm.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} placeholder="John Smith" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={accountForm.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} type="email" placeholder="you@company.com" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={accountForm.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Password</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} type="password" placeholder="••••••••" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={accountForm.control}
                                    name="confirmPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Confirm Password</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} type="password" placeholder="••••••••" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex gap-3 pt-4">
                                    <Button type="button" variant="outline" onClick={goBack} className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button type="submit" variant="gold" className="flex-1">
                                        Continue
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </motion.div>
                )}

                {/* Step 2: Industry Selection */}
                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h3 className="text-lg font-semibold text-foreground mb-2">Select Your Industry</h3>
                        <p className="text-sm text-muted-foreground mb-4">Choose the industry that best describes your business</p>

                        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                            {INDUSTRY_GROUPS.map((group) => (
                                <div key={group.category}>
                                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                                        {group.label}
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {group.industries.map((industry) => {
                                            const IconComponent = ICON_MAP[industry.icon] || Factory;
                                            return (
                                                <button
                                                    key={industry.code}
                                                    type="button"
                                                    onClick={() => handleIndustrySelect(industry)}
                                                    className={cn(
                                                        "flex items-center gap-2 p-3 rounded-lg border text-left transition-all",
                                                        "hover:border-neural-gold hover:bg-neural-gold/10",
                                                        selectedIndustry?.code === industry.code
                                                            ? "border-neural-gold bg-neural-gold/20"
                                                            : "border-border/50 bg-muted/30"
                                                    )}
                                                >
                                                    <div
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                                                        style={{ backgroundColor: `${industry.color}20` }}
                                                    >
                                                        <IconComponent className="w-4 h-4" style={{ color: industry.color }} />
                                                    </div>
                                                    <span className="text-xs font-medium text-foreground leading-tight">
                                                        {industry.name}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button type="button" variant="outline" onClick={goBack} className="w-full mt-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Account
                        </Button>
                    </motion.div>
                )}

                {/* Step 3: Company Setup */}
                {step === 3 && (
                    <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            {selectedIndustry && (
                                <div
                                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                                    style={{ backgroundColor: `${selectedIndustry.color}20` }}
                                >
                                    {(() => {
                                        const IconComponent = ICON_MAP[selectedIndustry.icon] || Factory;
                                        return <IconComponent className="w-5 h-5" style={{ color: selectedIndustry.color }} />;
                                    })()}
                                </div>
                            )}
                            <div>
                                <h3 className="text-lg font-semibold text-foreground">Setup Your Company</h3>
                                <p className="text-xs text-muted-foreground">{selectedIndustry?.name}</p>
                            </div>
                        </div>

                        <Form {...companyForm}>
                            <form onSubmit={companyForm.handleSubmit(handleCompanySubmit)} className="space-y-4">
                                <FormField
                                    control={companyForm.control}
                                    name="companyName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Company Name</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} placeholder="ACME Corporation" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={companyForm.control}
                                    name="companyCode"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Company Code <span className="text-muted-foreground text-xs">(optional)</span></FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="ACME"
                                                    className="bg-muted/50 border-border/50 uppercase"
                                                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                                />
                                            </FormControl>
                                            <p className="text-xs text-muted-foreground">Used for login. Auto-generated if empty.</p>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={companyForm.control}
                                    name="branchName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>First Branch / Location</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input {...field} placeholder="Head Office" className="pl-10 bg-muted/50 border-border/50" />
                                                </div>
                                            </FormControl>
                                            <FormMessage className="text-signal-red text-xs" />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex gap-3 pt-4">
                                    <Button type="button" variant="outline" onClick={goBack} className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button type="submit" variant="gold" className="flex-1" disabled={isLoading}>
                                        {isLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <>
                                                Create Workspace
                                                <ArrowRight className="w-4 h-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SignupWizard;
