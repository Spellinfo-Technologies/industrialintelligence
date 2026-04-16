import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Award, Handshake } from "lucide-react";
import { Link } from "react-router-dom";

const Clients = () => {
  return (
    <Layout>
      <Helmet>
        <title>Who We Work With — Industrial Intelligence™</title>
        <meta name="description" content="Industrial Intelligence™ partners with manufacturing leaders across corrugation, polybag, and automotive industries worldwide." />
      </Helmet>

      <PageHeader badge="Partnerships" title="Who We" titleAccent="Work With" subtitle="Trusted by manufacturing leaders" description="We partner with organizations committed to operational excellence and strategic transformation." />

      <section className="py-20 md:py-28 bg-arc-black">
        <div className="container px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <SectionCard><Building2 className="w-8 h-8 text-neural-gold mb-4" /><h3 className="text-lg font-semibold text-foreground mb-2">Enterprise Manufacturers</h3><p className="text-sm text-muted-foreground">Multi-facility operations seeking unified intelligence and operational clarity.</p></SectionCard>
            <SectionCard><Award className="w-8 h-8 text-neural-gold mb-4" /><h3 className="text-lg font-semibold text-foreground mb-2">Industry Leaders</h3><p className="text-sm text-muted-foreground">Market leaders committed to maintaining competitive advantage through intelligence.</p></SectionCard>
            <SectionCard><Handshake className="w-8 h-8 text-neural-gold mb-4" /><h3 className="text-lg font-semibold text-foreground mb-2">Strategic Partners</h3><p className="text-sm text-muted-foreground">Organizations viewing technology as a strategic enabler, not just a tool.</p></SectionCard>
          </div>
          <div className="text-center mt-12"><Link to="/contact"><Button variant="hero" size="lg">Become A Partner <ArrowRight className="ml-2 h-4 w-4" /></Button></Link></div>
        </div>
      </section>
    </Layout>
  );
};

export default Clients;
