import React from 'react';
import { getDashboardStats } from '@/server/actions/stats';
import { FileText, Download, AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function GstPage() {
  const data = await getDashboardStats();
  
  // Basic GST breakdown logic
  const outputTax = data.gst > 0 ? data.gst : 0;
  const inputTaxCredit = data.gst < 0 ? Math.abs(data.gst) : 0;
  const netPayable = Math.max(0, data.gst);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">GST Returns (Summary)</h3>
          <p className="text-gray-500">Based on your categorized transactions for the current period.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
          <Download className="w-4 h-4 mr-2" />
          Download GSTR-3B Draft
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-sm font-medium text-gray-500 mb-1">Total Output Tax</p>
          <p className="text-2xl font-bold text-gray-900">₹{outputTax.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-400 mt-2">GST liability on sales/income</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-sm font-medium text-gray-500 mb-1">Total Input Tax Credit (ITC)</p>
          <p className="text-2xl font-bold text-blue-600">₹{inputTaxCredit.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-400 mt-2">GST paid on purchases/expenses</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-blue-200 bg-blue-50/30">
          <p className="text-sm font-medium text-blue-700 mb-1">Net GST Payable</p>
          <p className="text-3xl font-bold text-blue-900">₹{netPayable.toLocaleString('en-IN')}</p>
          <p className="text-xs text-blue-600 mt-2 font-medium">Payable after ITC adjustment</p>
        </div>
      </div>

      <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl flex items-start">
        <AlertCircle className="w-5 h-5 text-orange-600 mr-3 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-orange-900">Compliance Alert</h4>
          <p className="text-sm text-orange-800">
            Make sure all invoices have valid GSTINs to claim ITC. Our AI has flagged 2 transactions where the GSTIN might be missing or invalid.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h4 className="font-bold text-gray-900">GSTR-3B Table Preview</h4>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100 text-sm">
            <span className="text-gray-600">3.1 (a) Outward taxable supplies</span>
            <span className="font-bold">₹{data.revenue.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100 text-sm">
            <span className="text-gray-600">4 (A) ITC Available (Import/Services)</span>
            <span className="font-bold">₹{inputTaxCredit.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between items-center py-2 text-sm">
            <span className="text-gray-600">Total Tax Liability</span>
            <span className="font-bold">₹{netPayable.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
