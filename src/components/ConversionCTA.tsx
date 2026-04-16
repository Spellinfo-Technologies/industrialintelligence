import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    Calendar,
    Eye,
    Download,
    X,
    Building2,
    DollarSign,
    AlertTriangle,
    Clock,
    User,
    Mail,
    Phone,
    CheckCircle2,
    Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import GlassCard from '@/components/animations/GlassCard';

// ============================================
// TYPES
// ============================================

interface ConversionCTAProps {
    variant?: 'hero' | 'section' | 'inline' | 'footer';
    showSecondary?: boolean;
    showTertiary?: boolean;
    className?: string;
}

interface QualificationFormProps {
    isOpen: boolean;
    onClose: () => void;
    source?: string;
}

// ============================================
// INDUSTRY OPTIONS
// ============================================

const INDUSTRIES = [
    { value: 'corrugation', label: 'Corrugated Packaging' },
    { value: 'plastics', label: 'Plastic Bags & Woven Sacks' },
    { value: 'food_beverage', label: 'Food & Beverage' },
    { value: 'pharma', label: 'Pharmaceuticals' },
    { value: 'medical_devices', label: 'Medical Devices' },
    { value: 'chemicals', label: 'Chemicals & Coatings' },
    { value: 'textiles', label: 'Textiles & Garments' },
    { value: 'automotive', label: 'Automotive & Components' },
    { value: 'electronics', label: 'Electronics & Electrical' },
    { value: 'fmcg', label: 'FMCG Manufacturing' },
    { value: 'heavy_industrial', label: 'Heavy Industrial' },
    { value: 'cnc_engineering', label: 'CNC / Engineering' },
    { value: 'fabrication', label: 'Metal Fabrication' },
    { value: 'logistics', label: 'Logistics & Warehousing' },
    { value: 'oem_contract', label: 'OEM / Contract Manufacturing' },
    { value: 'recycling', label: 'Recycling & Green Manufacturing' },
    { value: 'general', label: 'General Manufacturing' },
];

const REVENUE_BANDS = [
    { value: '1-10cr', label: '₹1 - 10 Crore' },
    { value: '10-50cr', label: '₹10 - 50 Crore' },
    { value: '50-100cr', label: '₹50 - 100 Crore' },
    { value: '100cr+', label: '₹100 Crore+' },
];

const PAIN_PRIORITIES = [
    { value: 'oee', label: 'OEE / Machine Efficiency', icon: <AlertTriangle className="w-4 h-4" /> },
    { value: 'waste', label: 'Waste / Scrap Reduction', icon: <DollarSign className="w-4 h-4" /> },
    { value: 'quality', label: 'Quality Consistency', icon: <CheckCircle2 className="w-4 h-4" /> },
    { value: 'visibility', label: 'Real-time Visibility', icon: <Eye className="w-4 h-4" /> },
    { value: 'planning', label: 'Production Planning', icon: <Calendar className="w-4 h-4" /> },
];

const URGENCY_OPTIONS = [
    { value: 'evaluating', label: 'Just Evaluating' },
    { value: '1month', label: 'Within 1 Month' },
    { value: '3months', label: 'Within 3 Months' },
    { value: '6months', label: '6+ Months' },
];

const ROLE_OPTIONS = [
    { value: 'owner', label: 'Factory Owner / Promoter' },
    { value: 'ceo', label: 'CEO / MD' },
    { value: 'coo', label: 'COO / Operations Director' },
    { value: 'plant_head', label: 'Plant Head / GM' },
    { value: 'it', label: 'IT / Digital Lead' },
    { value: 'other', label: 'Other' },
];

// ============================================
// QUALIFICATION FORM COMPONENT
// ============================================

export const QualificationForm: React.FC<QualificationFormProps> = ({
    isOpen,
    onClose,
    source = 'website'
}) => {
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        industry: '',
        revenueband: '',
        pain: '',
        urgency: '',
        role: '',
        name: '',
        email: '',
        phone: '',
        company: '',
    });

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const canProceed = () => {
        switch (step) {
            case 1: return formData.industry && formData.revenueband;
            case 2: return formData.pain && formData.urgency;
            case 3: return formData.name && formData.email && formData.company && formData.role;
            default: return false;
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            // Submit to backend
            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, source }),
            });

            if (response.ok) {
                setIsSuccess(true);
                // Reset after 3 seconds
                setTimeout(() => {
                    onClose();
                    setStep(1);
                    setIsSuccess(false);
                    setFormData({
                        industry: '',
                        revenueband: '',
                        pain: '',
                        urgency: '',
                        role: '',
                        name: '',
                        email: '',
                        phone: '',
                        company: '',
                    });
                }, 3000);
            }
        } catch (error) {
            console.error('Failed to submit lead:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-3">
                                <Building2 className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Your Industry
                            </label>
                            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
                                {INDUSTRIES.map(ind => (
                                    <button
                                        key={ind.value}
                                        onClick={() => updateField('industry', ind.value)}
                                        className={`p-3 text-left text-sm rounded-lg border transition-all ${formData.industry === ind.value
                                                ? 'border-neural-gold bg-neural-gold/10 text-neural-gold'
                                                : 'border-border/30 hover:border-neural-gold/50 text-muted-foreground'
                                            }`}
                                    >
                                        {ind.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-3">
                                <DollarSign className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Annual Revenue
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {REVENUE_BANDS.map(band => (
                                    <button
                                        key={band.value}
                                        onClick={() => updateField('revenueband', band.value)}
                                        className={`p-3 text-center text-sm rounded-lg border transition-all ${formData.revenueband === band.value
                                                ? 'border-neural-gold bg-neural-gold/10 text-neural-gold'
                                                : 'border-border/30 hover:border-neural-gold/50 text-muted-foreground'
                                            }`}
                                    >
                                        {band.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-3">
                                <AlertTriangle className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Primary Pain Point
                            </label>
                            <div className="space-y-2">
                                {PAIN_PRIORITIES.map(pain => (
                                    <button
                                        key={pain.value}
                                        onClick={() => updateField('pain', pain.value)}
                                        className={`w-full p-4 text-left flex items-center gap-3 rounded-lg border transition-all ${formData.pain === pain.value
                                                ? 'border-neural-gold bg-neural-gold/10 text-neural-gold'
                                                : 'border-border/30 hover:border-neural-gold/50 text-muted-foreground'
                                            }`}
                                    >
                                        <span className={formData.pain === pain.value ? 'text-neural-gold' : 'text-muted-foreground'}>
                                            {pain.icon}
                                        </span>
                                        {pain.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-3">
                                <Clock className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Decision Timeline
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {URGENCY_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => updateField('urgency', opt.value)}
                                        className={`p-3 text-center text-sm rounded-lg border transition-all ${formData.urgency === opt.value
                                                ? 'border-neural-gold bg-neural-gold/10 text-neural-gold'
                                                : 'border-border/30 hover:border-neural-gold/50 text-muted-foreground'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                <User className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Your Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => updateField('name', e.target.value)}
                                placeholder="Full Name"
                                className="w-full p-3 bg-arc-black/50 border border-border/30 rounded-lg focus:border-neural-gold/50 focus:outline-none text-foreground"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                <Building2 className="w-4 h-4 inline mr-2 text-neural-gold" />
                                Company Name
                            </label>
                            <input
                                type="text"
                                value={formData.company}
                                onChange={(e) => updateField('company', e.target.value)}
                                placeholder="Company / Factory Name"
                                className="w-full p-3 bg-arc-black/50 border border-border/30 rounded-lg focus:border-neural-gold/50 focus:outline-none text-foreground"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    <Mail className="w-4 h-4 inline mr-2 text-neural-gold" />
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => updateField('email', e.target.value)}
                                    placeholder="work@company.com"
                                    className="w-full p-3 bg-arc-black/50 border border-border/30 rounded-lg focus:border-neural-gold/50 focus:outline-none text-foreground"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    <Phone className="w-4 h-4 inline mr-2 text-neural-gold" />
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => updateField('phone', e.target.value)}
                                    placeholder="+91 98765 43210"
                                    className="w-full p-3 bg-arc-black/50 border border-border/30 rounded-lg focus:border-neural-gold/50 focus:outline-none text-foreground"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                Your Role
                            </label>
                            <select
                                value={formData.role}
                                onChange={(e) => updateField('role', e.target.value)}
                                className="w-full p-3 bg-arc-black/50 border border-border/30 rounded-lg focus:border-neural-gold/50 focus:outline-none text-foreground"
                            >
                                <option value="">Select your role</option>
                                {ROLE_OPTIONS.map(role => (
                                    <option key={role.value} value={role.value}>{role.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-arc-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-lg"
                >
                    <GlassCard variant="gold" className="p-6 md:p-8 relative">
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {isSuccess ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-8"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', delay: 0.2 }}
                                    className="w-16 h-16 mx-auto mb-4 rounded-full bg-neural-gold/20 flex items-center justify-center"
                                >
                                    <CheckCircle2 className="w-8 h-8 text-neural-gold" />
                                </motion.div>
                                <h3 className="text-xl font-bold text-foreground mb-2">Request Received</h3>
                                <p className="text-muted-foreground">
                                    Our team will reach out within 24 hours to schedule your Strategy Call.
                                </p>
                            </motion.div>
                        ) : (
                            <>
                                {/* Header */}
                                <div className="mb-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles className="w-5 h-5 text-neural-gold" />
                                        <span className="text-xs uppercase tracking-widest text-neural-gold">Strategy Call</span>
                                    </div>
                                    <h2 className="text-xl font-bold text-foreground">
                                        {step === 1 && 'Tell Us About Your Factory'}
                                        {step === 2 && 'What Are Your Priorities?'}
                                        {step === 3 && 'Almost There'}
                                    </h2>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Step {step} of 3
                                    </p>
                                </div>

                                {/* Progress bar */}
                                <div className="flex gap-2 mb-6">
                                    {[1, 2, 3].map((s) => (
                                        <div
                                            key={s}
                                            className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? 'bg-neural-gold' : 'bg-border/30'
                                                }`}
                                        />
                                    ))}
                                </div>

                                {/* Form content */}
                                {renderStep()}

                                {/* Navigation */}
                                <div className="flex justify-between mt-8">
                                    {step > 1 ? (
                                        <Button
                                            variant="ghost"
                                            onClick={() => setStep(step - 1)}
                                        >
                                            Back
                                        </Button>
                                    ) : (
                                        <div />
                                    )}

                                    {step < 3 ? (
                                        <Button
                                            variant="hero"
                                            onClick={() => setStep(step + 1)}
                                            disabled={!canProceed()}
                                        >
                                            Continue
                                            <ArrowRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="hero"
                                            onClick={handleSubmit}
                                            disabled={!canProceed() || isSubmitting}
                                        >
                                            {isSubmitting ? 'Submitting...' : 'Request Strategy Call'}
                                            <Calendar className="ml-2 w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                            </>
                        )}
                    </GlassCard>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// ============================================
// CONVERSION CTA COMPONENT
// ============================================

export const ConversionCTA: React.FC<ConversionCTAProps> = ({
    variant = 'section',
    showSecondary = true,
    showTertiary = true,
    className = '',
}) => {
    const [isFormOpen, setIsFormOpen] = useState(false);

    const variants = {
        hero: 'py-0',
        section: 'py-8',
        inline: 'py-4',
        footer: 'py-6',
    };

    return (
        <>
            <div className={`${variants[variant]} ${className}`}>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    {/* Primary CTA */}
                    <Button
                        variant="hero"
                        size="lg"
                        onClick={() => setIsFormOpen(true)}
                        className="min-w-[200px]"
                    >
                        <Calendar className="mr-2 w-4 h-4" />
                        Request Strategy Call
                    </Button>

                    {/* Secondary CTA */}
                    {showSecondary && (
                        <Link to="/platform">
                            <Button variant="glass" size="lg" className="min-w-[180px]">
                                <Eye className="mr-2 w-4 h-4" />
                                See The Platform
                            </Button>
                        </Link>
                    )}

                    {/* Tertiary CTA */}
                    {showTertiary && (
                        <Link to="/resources">
                            <Button variant="goldOutline" size="lg" className="min-w-[180px]">
                                <Download className="mr-2 w-4 h-4" />
                                Value Guide
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            <QualificationForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                source="conversion_cta"
            />
        </>
    );
};

// ============================================
// STICKY CTA COMPONENT
// ============================================

export const StickyCTA: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);

    React.useEffect(() => {
        const handleScroll = () => {
            // Show after scrolling 500px
            setIsVisible(window.scrollY > 500);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-0 left-0 right-0 z-40 bg-carbon-dark/95 backdrop-blur-md border-t border-neural-gold/20"
                    >
                        <div className="container px-4 py-3">
                            <div className="flex items-center justify-between gap-4">
                                <div className="hidden md:block">
                                    <p className="text-sm text-foreground font-medium">
                                        Ready to improve factory profit by 3-12%?
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Join 127+ manufacturing leaders using Industrial Intelligence
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 ml-auto">
                                    <Button
                                        variant="hero"
                                        size="sm"
                                        onClick={() => setIsFormOpen(true)}
                                    >
                                        <Calendar className="mr-2 w-4 h-4" />
                                        Request Strategy Call
                                    </Button>

                                    <Link to="/roi" className="hidden sm:block">
                                        <Button variant="goldOutline" size="sm">
                                            Calculate ROI
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <QualificationForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                source="sticky_cta"
            />
        </>
    );
};

export default ConversionCTA;
