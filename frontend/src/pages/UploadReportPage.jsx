import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

export function UploadReportPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const xhrRef = useRef(null);

  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const validateAndSetFile = (selected) => {
    setError('');
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Unsupported file format. Please upload a PDF, JPG, or PNG file.');
      return;
    }
    if (selected.size > MAX_SIZE_BYTES) {
      setError('File exceeds the 15 MB size limit.');
      return;
    }
    setFile(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setError('');

    const formData = new FormData();
    formData.append('report', file);

    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;

    xhr.open('POST', `${apiBase}/reports/upload`, true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        navigate(`/reports/${res.data.report._id}`);
      } else {
        const err = JSON.parse(xhr.responseText || '{}');
        setError(err.message || 'Upload failed.');
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setError('Network error during upload.');
    };

    xhr.send(formData);
  };

  const handleCancel = () => {
    if (xhrRef.current && uploading) {
      xhrRef.current.abort();
      setUploading(false);
      setProgress(0);
    } else {
      setFile(null);
      setError('');
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem' }}>Upload Medical Report</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>
          Your document is stored privately and never exposed via public URLs.
        </p>
      </div>

      <Card>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            cursor: uploading ? 'default' : 'pointer',
            backgroundColor: 'var(--color-bg)',
          }}
        >
          <UploadCloud size={36} color="var(--color-primary)" style={{ marginBottom: '0.75rem' }} />
          <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            Drag & drop your medical report here, or click to browse
          </p>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-text-secondary)' }}>
            Supports PDF, JPG, PNG up to 15 MB
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            style={{ display: 'none' }}
            onChange={(e) => validateAndSetFile(e.target.files?.[0])}
          />
        </div>

        {error && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {file && (
          <div style={{ marginTop: '1.25rem', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <FileText size={20} color="var(--color-primary)" />
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{file.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              </div>
              <button onClick={handleCancel} style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)' }} aria-label="Remove file">
                <X size={18} />
              </button>
            </div>

            {uploading && (
              <div>
                <div style={{ height: 6, backgroundColor: 'var(--color-surface-subtle)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '100%', backgroundColor: 'var(--color-primary)', transition: 'width 0.2s ease' }} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '0.35rem' }}>
                  Uploading & analyzing... {progress}%
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="secondary" onClick={handleCancel}>
                {uploading ? 'Cancel Upload' : 'Clear'}
              </Button>
              <Button onClick={handleUpload} disabled={uploading}>
                <CheckCircle2 size={16} />
                {uploading ? 'Processing...' : 'Upload & Analyze'}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
