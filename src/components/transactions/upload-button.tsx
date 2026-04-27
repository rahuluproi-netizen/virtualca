'use client';

import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { uploadTransactions } from '@/server/actions/transactions';

interface UploadButtonProps {
  organizationId: string;
}

export function UploadButton({ organizationId }: UploadButtonProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await uploadTransactions(organizationId, formData);
      alert(`Successfully uploaded ${result.count} transactions!`);
    } catch (error) {
      console.error(error);
      alert('Upload failed. Please check the console.');
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  return (
    <div className="relative">
      <input
        type="file"
        id="statement-upload"
        className="hidden"
        accept=".csv"
        onChange={handleUpload}
        disabled={isUploading}
      />
      <label
        htmlFor="statement-upload"
        className={`flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors ${
          isUploading ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {isUploading ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Upload className="w-4 h-4 mr-2" />
        )}
        {isUploading ? 'Processing...' : 'Upload Statement'}
      </label>
    </div>
  );
}
