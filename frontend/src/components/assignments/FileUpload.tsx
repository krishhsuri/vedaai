'use client';

import { useCallback, useState } from 'react';
import { Upload, X, CloudUpload } from 'lucide-react';

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
  file: File | null;
}

export default function FileUpload({ onFileChange, file }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFileChange(dropped);
    },
    [onFileChange]
  );

  return (
    <div
      id="file-upload-zone"
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${isDragging ? 'var(--brand-orange)' : '#D4D4D8'}`,
        borderRadius: 'var(--radius-md)',
        padding: '32px 24px',
        textAlign: 'center',
        background: isDragging ? '#FFF7ED' : '#FAFAFA',
        transition: 'all 0.2s',
        cursor: 'pointer',
      }}
      onClick={() => document.getElementById('file-input')?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".pdf,.txt,.doc,.docx,.jpg,.jpeg,.png"
        style={{ display: 'none' }}
        onChange={(e) => onFileChange(e.target.files?.[0] || null)}
      />

      {file ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              background: '#FEF9C3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#CA8A04',
            }}
          >
            <Upload size={18} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{file.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {(file.size / 1024).toFixed(1)} KB
            </div>
          </div>
          <button
            id="btn-remove-file"
            onClick={(e) => { e.stopPropagation(); onFileChange(null); }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: 4,
              borderRadius: 4,
            }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            <CloudUpload size={32} color="var(--text-secondary)" />
          </div>
          <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
            Choose a file or drag & drop it here
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
            JPEG, PNG, upto 10MB
          </p>
          <button
            type="button"
            style={{
              padding: '7px 18px',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Browse Files
          </button>
        </>
      )}
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
        Upload images of your preferred document/image
      </p>
    </div>
  );
}
