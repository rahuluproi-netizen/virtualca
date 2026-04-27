'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  MoreVertical, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Filter
} from 'lucide-react';
import Link from 'next/link';
import { getInvoices, markInvoiceAsPaid, deleteInvoice } from '@/server/actions/invoices';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  async function fetchInvoices() {
    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkPaid(id: string) {
    try {
      await markInvoiceAsPaid(id);
      await fetchInvoices();
    } catch (error) {
      console.error('Failed to mark invoice as paid:', error);
    }
  }

  const totalOutstanding = invoices
    .filter(inv => inv.status !== 'PAID')
    .reduce((sum, inv) => sum + inv.total, 0);

  const paidInvoices = invoices.filter(inv => inv.status === 'PAID').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500">Create and track professional GST-compliant invoices</p>
        </div>
        <Link 
          href="/invoices/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Invoice
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Total Outstanding</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">₹{totalOutstanding.toLocaleString('en-IN')}</p>
          <div className="flex items-center mt-2 text-xs text-orange-600">
            <Clock className="w-3 h-3 mr-1" />
            Awaiting payment
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Invoices Paid</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{paidInvoices}</p>
          <div className="flex items-center mt-2 text-xs text-green-600">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            In current period
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Total Invoiced</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ₹{invoices.reduce((sum, inv) => sum + inv.total, 0).toLocaleString('en-IN')}
          </p>
          <div className="flex items-center mt-2 text-xs text-blue-600">
            <FileText className="w-3 h-3 mr-1" />
            All time
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
          </div>
          <button className="flex items-center text-sm text-gray-600 border border-gray-300 px-3 py-2 rounded-lg hover:bg-white transition-colors">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </button>
        </div>

        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <th className="px-6 py-4">Invoice #</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-blue-600 cursor-pointer hover:underline">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 text-gray-900">{inv.clientName}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(inv.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">
                      ₹{inv.total.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      {inv.status === 'PAID' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Paid
                        </span>
                      ) : inv.status === 'SENT' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                        {inv.status !== 'PAID' && (
                          <button 
                            onClick={() => handleMarkPaid(inv.id)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-800 px-2 py-1 border border-blue-600 rounded"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button className="p-2 text-gray-400 hover:text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No invoices found. Create your first invoice to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
