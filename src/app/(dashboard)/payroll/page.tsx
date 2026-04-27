'use client';

import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Users, 
  TrendingUp, 
  Download, 
  Plus,
  Loader2,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { getPayslips, getEmployees, generatePayslip, markPayslipAsPaid } from '@/server/actions/payroll';

export default function PayrollPage() {
  const [payslips, setPayslips] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [pData, eData] = await Promise.all([getPayslips(), getEmployees()]);
      setPayslips(pData);
      setEmployees(eData);
    } catch (error) {
      console.error('Failed to fetch payroll data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleGeneratePayroll() {
    setGenerating(true);
    const month = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    try {
      for (const emp of employees) {
        // Only generate if not already exists for this month (simplified check)
        const alreadyExists = payslips.find(p => p.employeeId === emp.id && p.month === month);
        if (!alreadyExists) {
          await generatePayslip(emp.id, month);
        }
      }
      await fetchData();
    } catch (error) {
      console.error('Failed to generate payroll:', error);
    } finally {
      setGenerating(false);
    }
  }

  async function handleMarkPaid(id: string) {
    try {
      await markPayslipAsPaid(id);
      await fetchData();
    } catch (error) {
      console.error('Failed to mark as paid:', error);
    }
  }

  const totalPayroll = payslips.reduce((sum, p) => sum + p.netSalary, 0);
  const totalEmployees = employees.length;
  const pendingPayments = payslips.filter(p => p.status === 'DRAFT').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payroll Overview</h1>
          <p className="text-gray-500">Manage monthly salaries and statutory compliance</p>
        </div>
        <div className="flex space-x-3">
          <Link 
            href="/payroll/employees"
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center"
          >
            <Users className="w-4 h-4 mr-2" />
            Manage Employees
          </Link>
          <button 
            onClick={handleGeneratePayroll}
            disabled={generating || employees.length === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
            Run Payroll
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Payroll Cost" 
          value={`₹${totalPayroll.toLocaleString()}`} 
          subtext="Current Month Total"
          icon={<CreditCard className="w-6 h-6 text-blue-600" />}
        />
        <StatCard 
          title="Headcount" 
          value={totalEmployees.toString()} 
          subtext="Active Employees"
          icon={<Users className="w-6 h-6 text-green-600" />}
        />
        <StatCard 
          title="Pending Payments" 
          value={pendingPayments.toString()} 
          subtext="Requires Action"
          icon={<Clock className="w-6 h-6 text-orange-600" />}
        />
      </div>

      {/* Recent Payslips */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Recent Payslips</h2>
        </div>
        
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Month</th>
                <th className="px-6 py-4">Net Salary</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payslips.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{p.employee.name}</div>
                    <div className="text-xs text-gray-500">{p.employee.designation}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.month}</td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">₹{p.netSalary.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {p.status === 'PAID' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                      {p.status === 'DRAFT' && (
                        <button 
                          onClick={() => handleMarkPaid(p.id)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {payslips.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No payslips generated yet. Click "Run Payroll" to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, subtext, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
        <p className="text-xs text-gray-400 mt-1">{subtext}</p>
      </div>
    </div>
  );
}
