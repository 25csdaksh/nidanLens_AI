import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, LoadingState, ErrorState } from '../components/ui';

export function ReportAnalysisPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/reports/${id}`), api.get(`/reports/${id}/analysis`).catch(() => null)])
      .then(([repRes, anaRes]) => {
        setReport(repRes.data?.report);
        setAnalysis(anaRes?.data?.analysis || null);
      })
      .catch((err) => setError(err.message || 'Failed to load report'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading report analysis..." />;
  if (error) return <ErrorState message={error} />;
  if (!report) return <ErrorState message="Report not found." />;

  const getStatusVariant = (status) => {
    if (status === 'Within stated range') return 'success';
    if (status === 'Below stated range' || status === 'Above stated range') return 'warning';
    return 'neutral';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Link to="/reports" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back to Reports
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>{report.originalFilename}</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Uploaded {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {analysis?.isMock && <Badge variant="info">MOCK ANALYSIS (DEV)</Badge>}
          <Badge variant={report.processingStatus === 'completed' ? 'success' : 'warning'}>
            {report.processingStatus}
          </Badge>
        </div>
      </div>

      <Card title="Extracted Parameters">
        {!report.extractedParameters?.length ? (
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>No parameters extracted yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Parameter</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Value</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Unit</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Lab Reference Range</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {report.extractedParameters.map((param, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>{param.name}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{param.originalValue}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{param.unit || '—'}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>{param.referenceRange || 'Not stated'}</td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <Badge variant={getStatusVariant(param.status)}>{param.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {analysis?.explanations?.length > 0 && (
        <Card title="Educational Explanations" subtitle="For informational purposes only — discuss with your healthcare provider">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {analysis.explanations.map((exp, idx) => (
              <div key={idx} style={{ padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <h4 style={{ marginBottom: '0.35rem' }}>{exp.parameter}</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>{exp.whatItMeasures}</p>
                <p style={{ fontSize: '0.9rem' }}>{exp.generalMeaning}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--color-text-secondary)' }}>
        <AlertCircle size={16} />
        <span>nidanLens_AI does not diagnose diseases or prescribe treatment. Always consult a qualified clinician.</span>
      </div>
    </div>
  );
}
