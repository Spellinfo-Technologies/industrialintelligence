import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Suspense, lazy } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { InternalAuthProvider } from "@/contexts/InternalAuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ConfirmDialogProvider } from "@/components/ui/confirm-dialog";
import DashboardLayout from "@/components/DashboardLayout";

// Core pages - loaded immediately
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

// Lazy loaded pages for better performance
const Platform = lazy(() => import("./pages/Platform"));
const Modules = lazy(() => import("./pages/Modules"));
const Industries = lazy(() => import("./pages/Industries"));
const CaseStudies = lazy(() => import("./pages/CaseStudies"));
const Security = lazy(() => import("./pages/Security"));
const Architecture = lazy(() => import("./pages/Architecture"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Careers = lazy(() => import("./pages/Careers"));
const Resources = lazy(() => import("./pages/Resources"));
const Contact = lazy(() => import("./pages/Contact"));
const Clients = lazy(() => import("./pages/Clients"));
const Tools = lazy(() => import("./pages/Tools"));
const ROI = lazy(() => import("./pages/ROI"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));

// Lazy loaded industry pages
const Pharma = lazy(() => import("./pages/industries/Pharma"));
const FoodBeverage = lazy(() => import("./pages/industries/FoodBeverage"));
const Electronics = lazy(() => import("./pages/industries/Electronics"));
const HeavyIndustrial = lazy(() => import("./pages/industries/HeavyIndustrial"));
const Printing = lazy(() => import("./pages/industries/Printing"));

// Lazy loaded tool calculators
const OEECalculator = lazy(() => import("./pages/tools/OEECalculator"));
const BCTCalculator = lazy(() => import("./pages/tools/BCTCalculator"));
const BoxCostingCalculator = lazy(() => import("./pages/tools/BoxCostingCalculator"));
const PaperOptimizer = lazy(() => import("./pages/tools/PaperOptimizer"));
const BCTECTConverter = lazy(() => import("./pages/tools/BCTECTConverter"));
const FilmOptimizer = lazy(() => import("./pages/tools/FilmOptimizer"));
const CycleAnalyzer = lazy(() => import("./pages/tools/CycleAnalyzer"));
const FMEACalculator = lazy(() => import("./pages/tools/FMEACalculator"));
const PPAPGenerator = lazy(() => import("./pages/tools/PPAPGenerator"));
const MaintenancePlanner = lazy(() => import("./pages/tools/MaintenancePlanner"));
const CapacityPlanner = lazy(() => import("./pages/tools/CapacityPlanner"));

// Lazy loaded dashboard pages - Daily habit-forming tools
const DailyDashboard = lazy(() => import("./pages/DailyDashboard"));
const OrderTracker = lazy(() => import("./pages/OrderTracker"));
const ShiftHandover = lazy(() => import("./pages/ShiftHandover"));

// Lazy loaded factory management pages - Based on Laravel Factory OS
const BatchTracker = lazy(() => import("./pages/BatchTracker"));
const BatchProcessing = lazy(() => import("./pages/BatchProcessing"));
const MaterialInventory = lazy(() => import("./pages/MaterialInventory"));
const PartManager = lazy(() => import("./pages/PartManager"));
const DispatchManager = lazy(() => import("./pages/DispatchManager"));
const MachineOEE = lazy(() => import("./pages/MachineOEE"));
const CustomerManager = lazy(() => import("./pages/CustomerManager"));
const SupplierManager = lazy(() => import("./pages/SupplierManager"));
const PurchaseOrders = lazy(() => import("./pages/PurchaseOrders"));
const ReelManager = lazy(() => import("./pages/ReelManager"));

// Additional factory modules - ported from Laravel
const QualityControl = lazy(() => import("./pages/QualityControl"));
const StaffManagement = lazy(() => import("./pages/StaffManagement"));
const CRM = lazy(() => import("./pages/CRM"));
const Finance = lazy(() => import("./pages/Finance"));
const ProformaInvoice = lazy(() => import("./pages/ProformaInvoice"));

// Admin/Intelligence modules
const AuditLogs = lazy(() => import("./pages/AuditLogs"));

// Internal OS Admin Pages (Revenue OS)
const InternalLogin = lazy(() => import("./pages/admin/InternalLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const ControlTower = lazy(() => import("./pages/admin/ControlTower"));
const LeadsDashboard = lazy(() => import("./pages/admin/LeadsDashboard"));
const DemoManagement = lazy(() => import("./pages/admin/DemoManagement"));
const ProposalsDashboard = lazy(() => import("./pages/admin/ProposalsDashboard"));
const RetentionDashboard = lazy(() => import("./pages/admin/RetentionDashboard"));
const FinanceDashboard = lazy(() => import("./pages/admin/FinanceDashboard"));
const CRMDashboard = lazy(() => import("./pages/admin/CRMDashboard"));
const AISalesWorkforce = lazy(() => import("./pages/admin/AISalesWorkforce"));
const ExpansionDashboard = lazy(() => import("./pages/admin/ExpansionDashboard"));
const SupportDashboard = lazy(() => import("./pages/admin/SupportDashboard"));
const BillingDashboard = lazy(() => import("./pages/admin/BillingDashboard"));
const ABMDashboard = lazy(() => import("./pages/admin/ABMDashboard"));

const queryClient = new QueryClient();

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center">
      <div
        className="w-12 h-12 rounded-full mx-auto mb-4 animate-pulse"
        style={{
          background: "radial-gradient(circle, hsl(0 95% 34% / 0.6) 0%, hsl(1 82% 16% / 0.3) 60%, transparent 100%)",
          boxShadow: "0 0 30px hsl(0 95% 34% / 0.4)",
        }}
      />
      <p className="text-muted-foreground text-sm">Loading...</p>
    </div>
  </div>
);

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <InternalAuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <ConfirmDialogProvider>
              <BrowserRouter>
                <ErrorBoundary>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/auth" element={<Auth />} />
                      <Route path="/platform" element={<Platform />} />
                      <Route path="/modules" element={<Modules />} />
                      <Route path="/industries" element={<Industries />} />
                      <Route path="/industries/pharma" element={<Pharma />} />
                      <Route path="/industries/food-beverage" element={<FoodBeverage />} />
                      <Route path="/industries/electronics" element={<Electronics />} />
                      <Route path="/industries/heavy-industrial" element={<HeavyIndustrial />} />
                      <Route path="/industries/printing" element={<Printing />} />
                      <Route path="/clients" element={<Clients />} />
                      <Route path="/case-studies" element={<CaseStudies />} />
                      <Route path="/security" element={<Security />} />
                      <Route path="/architecture" element={<Architecture />} />
                      <Route path="/pricing" element={<Pricing />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/careers" element={<Careers />} />
                      <Route path="/resources" element={<Resources />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/tools" element={<Tools />} />
                      <Route path="/roi" element={<ROI />} />
                      <Route path="/privacy" element={<PrivacyPolicy />} />
                      <Route path="/terms" element={<Terms />} />
                      <Route path="/tools/oee-calculator" element={<OEECalculator />} />
                      <Route path="/tools/bct-calculator" element={<BCTCalculator />} />
                      <Route path="/tools/box-costing" element={<BoxCostingCalculator />} />
                      <Route path="/tools/paper-optimizer" element={<PaperOptimizer />} />
                      <Route path="/tools/bct-ect-converter" element={<BCTECTConverter />} />
                      <Route path="/tools/film-optimizer" element={<FilmOptimizer />} />
                      <Route path="/tools/cycle-analyzer" element={<CycleAnalyzer />} />
                      <Route path="/tools/fmea-calculator" element={<FMEACalculator />} />
                      <Route path="/tools/ppap-generator" element={<PPAPGenerator />} />
                      <Route path="/tools/maintenance-planner" element={<MaintenancePlanner />} />
                      <Route path="/tools/capacity-planner" element={<CapacityPlanner />} />

                      {/* Dashboard routes - wrapped with DashboardLayout for sidebar navigation */}
                      <Route path="/dashboard" element={<DashboardLayout />}>
                        <Route index element={<DailyDashboard />} />
                        <Route path="orders" element={<OrderTracker />} />
                        <Route path="shift-handover" element={<ShiftHandover />} />
                        <Route path="batches" element={<BatchTracker />} />
                        <Route path="batch-processing" element={<BatchProcessing />} />
                        <Route path="materials" element={<MaterialInventory />} />
                        <Route path="parts" element={<PartManager />} />
                        <Route path="dispatch" element={<DispatchManager />} />
                        <Route path="machines" element={<MachineOEE />} />
                        <Route path="customers" element={<CustomerManager />} />
                        <Route path="suppliers" element={<SupplierManager />} />
                        <Route path="purchase-orders" element={<PurchaseOrders />} />
                        <Route path="reels" element={<ReelManager />} />
                        <Route path="quality-control" element={<QualityControl />} />
                        <Route path="staff" element={<StaffManagement />} />
                        <Route path="crm" element={<CRM />} />
                        <Route path="finance" element={<Finance />} />
                        <Route path="proforma" element={<ProformaInvoice />} />
                        <Route path="audit-logs" element={<AuditLogs />} />
                      </Route>

                      {/* Internal OS Admin Routes (Revenue OS) */}
                      <Route path="/internal/login" element={<InternalLogin />} />
                      <Route path="/internal" element={<AdminLayout />}>
                        <Route index element={<Navigate to="/internal/control-tower" replace />} />
                        <Route path="control-tower" element={<ControlTower />} />
                        <Route path="leads" element={<LeadsDashboard />} />
                        <Route path="demos" element={<DemoManagement />} />
                        <Route path="proposals" element={<ProposalsDashboard />} />
                        <Route path="retention" element={<RetentionDashboard />} />
                        <Route path="finance" element={<FinanceDashboard />} />
                        <Route path="crm" element={<CRMDashboard />} />
                        <Route path="ai-sales" element={<AISalesWorkforce />} />
                        <Route path="expansion" element={<ExpansionDashboard />} />
                        <Route path="support" element={<SupportDashboard />} />
                        <Route path="billing" element={<BillingDashboard />} />
                        <Route path="abm" element={<ABMDashboard />} />
                      </Route>

                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </ErrorBoundary>
              </BrowserRouter>
            </ConfirmDialogProvider>
          </TooltipProvider>
        </InternalAuthProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
