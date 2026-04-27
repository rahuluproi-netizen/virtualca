import React from 'react';
import { 
  TrendingUp, 
  Wallet, 
  Receipt,
  FileSearch,
  MessageSquare,
  ArrowDownRight,
  Plus,
  ArrowUpRight
} from 'lucide-react';
import Link from 'next/link';
import { UploadButton } from '@/components/transactions/upload-button';
import { getDashboardStats } from '@/server/actions/stats';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const data = await getDashboardStats();

  const stats = [
    { 
      label: 'Total Revenue', 
      value: `₹${data.revenue.toLocaleString('en-IN')}`, 
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    { 
      label: 'Total Expenses', 
      value: `₹${data.expenses.toLocaleString('en-IN')}`, 
      icon: ArrowDownRight,
      color: 'text-red-600',
      bg: 'bg-red-100'
    },
    { 
      label: 'Net Profit', 
      value: `₹${data.profit.toLocaleString('en-IN')}`, 
      icon: Wallet,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    { 
      label: 'Estimated GST', 
      value: `₹${Math.abs(data.gst).toLocaleString('en-IN')}`, 
      icon: FileSearch,
      color: 'text-orange-600',
      bg: 'bg-orange-100'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Financial Overview</h3>
          <p className="text-gray-500">Welcome back! Here's what's happening with your business today.</p>
        </div>
        <div className="flex space-x-3">
          <UploadButton organizationId={data.orgId} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Secondary Stats & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center">
          <div className="p-3 bg-indigo-50 rounded-full mr-4 text-indigo-600">
             <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Outstanding Invoices</p>
            <p className="text-xl font-bold text-gray-900">₹{data.outstandingIncome.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center">
          <div className="p-3 bg-rose-50 rounded-full mr-4 text-rose-600">
             <ArrowDownRight className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Pending Payroll</p>
            <p className="text-xl font-bold text-gray-900">₹{data.pendingPayroll.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="bg-gray-900 p-6 rounded-xl shadow-lg flex items-center justify-between text-white">
          <div>
            <p className="text-sm text-gray-400 font-medium">Quick Actions</p>
            <div className="flex space-x-4 mt-2">
              <Link href="/invoices/new" className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors flex items-center">
                <Plus className="w-3 h-3 mr-1" /> New Invoice
              </Link>
              <Link href="/payroll" className="text-xs font-bold bg-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                <Receipt className="w-3 h-3 mr-1" /> Run Payroll
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h4 className="font-bold text-gray-900">Recent Transactions</h4>
            <button className="text-blue-600 text-sm font-medium hover:underline">View All</button>
          </div>
          <div className="divide-y divide-gray-100">
            {data.recentTransactions.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No transactions yet. Upload a statement to get started!
              </div>
            ) : (
              data.recentTransactions.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mr-4">
                      <Receipt className="w-5 h-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{t.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(t.date).toLocaleDateString('en-IN')} • {(t.metadata as any)?.aiCategory || 'Uncategorized'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'INCOME' ? '+' : '-'} ₹{t.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-green-600 font-medium">Categorized by AI</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="bg-blue-600 rounded-xl p-6 text-white shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center mb-4">
              <div className="p-2 bg-white/20 rounded-lg mr-3">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold">Virtual CA Advisor</h4>
            </div>
            <p className="text-blue-100 mb-6">
              "Based on your recent uploads, I've categorized your transactions and estimated your GST liability. You can now chat with me to get deeper insights."
            </p>
            <div className="space-y-3">
              <button className="w-full py-2 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors">
                View Tax Strategy
              </button>
              <button className="w-full py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-400 transition-colors border border-blue-400">
                Chat with Assistant
              </button>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-blue-500 flex items-center justify-between text-xs text-blue-200">
            <span>Audit-ready status</span>
            <span className="flex items-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              Verified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
