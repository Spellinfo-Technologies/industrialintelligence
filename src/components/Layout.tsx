import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <HUDNavbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
