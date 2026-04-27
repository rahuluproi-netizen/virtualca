import Link from 'next/link';
import { Shield, Zap, BarChart3, MessageSquare, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Virtual CA</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">Features</a>
          <a href="#pricing" className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">Pricing</a>
          <Link href="/dashboard" className="px-5 py-2 bg-blue-600 text-white rounded-full text-sm font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            Open Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 py-24 md:py-32 flex flex-col items-center text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold mb-6">
          <Zap className="w-3 h-3" />
          <span>AI-Powered Accounting for Modern India</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
          Your Virtual CA that <br />
          <span className="text-blue-600">works 24/7.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mb-12 leading-relaxed">
          Automate bookkeeping, GST filing, and tax planning with our AI-driven platform. 
          Built for freelancers, startups, and SMEs in India.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/dashboard" className="flex items-center justify-center px-8 py-4 bg-blue-600 text-white rounded-xl text-lg font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 group">
            Get Started Free
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl text-lg font-bold hover:bg-gray-50 transition-all">
            Book a Demo
          </button>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="px-8 py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything you need for compliance</h2>
            <p className="text-gray-500">From raw bank statements to audit-ready reports in minutes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BarChart3 className="w-6 h-6 text-blue-600" />}
              title="Smart Bookkeeping"
              description="Upload bank statements and let AI auto-categorize every transaction with 99% accuracy."
            />
            <FeatureCard 
              icon={<Shield className="w-6 h-6 text-green-600" />}
              title="GST Module"
              description="Auto-generate GSTR-1 and 3B reports. Track input tax credit and get filing alerts."
            />
            <FeatureCard 
              icon={<MessageSquare className="w-6 h-6 text-purple-600" />}
              title="AI CA Advisor"
              description="Chat with our AI to get instant answers on tax saving, deductibility, and compliance."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-12 border-t border-gray-100 text-center text-gray-400 text-sm">
        <p>© 2026 Virtual CA. Built for India with ❤️</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}
