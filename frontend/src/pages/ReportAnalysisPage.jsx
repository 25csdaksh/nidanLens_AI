import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, Badge, LoadingState, ErrorState } from '../components/ui';

export function ReportAnalysisPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [editableParams, setEditableParams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchDetails = async () => {
    try {
      const repRes = await api.get(`/reports/${id}`);
      const rep = repRes.data?.report;
      setReport(rep);
      setEditableParams(rep?.extractedParameters || []);

      if (rep && ['completed', 'needs_review'].includes(rep.processingStatus)) {
        const anaRes = await api.get(`/reports/${id}/analysis`).catch(() => null);
        setAnalysis(anaRes?.data?.analysis || null);
      } else {
        setAnalysis(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (!report || !['queued', 'processing'].includes(report.processingStatus)) return;
    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > 40) {
        clearInterval(timer);
        return;
      }
      api
        .get(`/reports/${id}/status`)
        .then((res) => {
          if (!['queued', 'processing'].includes(res.data?.status)) {
            clearInterval(timer);
            fetchDetails();
          }
        })
        .catch(() => {});
    }, 2500);
    const totalCount = editableParams.length;
  const withinCount = editableParams.filter((p) => p.status === 'Within stated range').length;
  const aboveCount = editableParams.filter((p) => p.status === 'Above stated range').length;
  const belowCount = editableParams.filter((p) => p.status === 'Below stated range').length;
  const unassessableCount = totalCount - withinCount - aboveCount - belowCount;

  return () => clearInterval(timer);
  }, [report?.processingStatus, id]);

  const handleParamChange = (idx, field, val) => {
    setEditableParams((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: val, verificationStatus: 'corrected' } : p))
    );
  };

  const handleVerifySubmit = async () => {
    setSaving(true);
    try {
      const res = await api.post(`/reports/${id}/verify-extraction`, { parameters: editableParams });
      setReport(res.data.report);
      setEditableParams(res.data.report.extractedParameters || []);
    } finally {
      setSaving(false);
    }
  };

  const handleRetryAnalysis = async () => {
    setError('');
    try {
      await api.post(`/reports/${id}/retry`, {});
      fetchDetails();
    } catch (err) {
      setError(err.message || 'Unable to retry analysis');
    }
  };

  if (loading) return <LoadingState message="Loading report analysis..." />;
  if (error) return <ErrorState message={error} />;
  if (!report) return <ErrorState message="Report not found." />;

  const getStatusVariant = (status) => {
    if (status === 'Within stated range') return 'success';
    if (status === 'Below stated range' || status === 'Above stated range') return 'warning';
    return 'neutral';
  };

  const totalCount = editableParams.length;
  const withinCount = editableParams.filter((p) => p.status === 'Within stated range').length;
  const aboveCount = editableParams.filter((p) => p.status === 'Above stated range').length;
  const belowCount = editableParams.filter((p) => p.status === 'Below stated range').length;
  const unassessableCount = totalCount - withinCount - aboveCount - belowCount;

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
          <Badge variant={report.processingStatus === 'completed' ? 'success' : report.processingStatus === 'failed' ? 'danger' : 'warning'}>
            {report.processingStatus}
          </Badge>
        </div>
      </div>

      {totalCount > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
          <Card><div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Total Extracted</div><div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{totalCount}</div></Card>
          <Card><div style={{ fontSize: '0.8rem', color: 'var(--color-success)' }}>Within Range</div><div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-success)' }}>{withinCount}</div></Card>
          <Card><div style={{ fontSize: '0.8rem', color: 'var(--color-warning)' }}>Above Range</div><div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-warning)' }}>{aboveCount}</div></Card>
          <Card><div style={{ fontSize: '0.8rem', color: 'var(--color-warning)' }}>Below Range</div><div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-warning)' }}>{belowCount}</div></Card>
          <Card><div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Not Assessable</div><div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{unassessableCount}</div></Card>
        </div>
      )}

      {['queued', 'processing'].includes(report.processingStatus) && (
        <Card>
          <LoadingState message="Extracting and validating parameters..." />
        </Card>
      )}

      {report.extractionWarnings?.length > 0 && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.875rem', color: report.processingStatus === 'failed' ? 'var(--color-danger)' : 'var(--color-warning)' }}>
              {report.extractionWarnings.map((w, i) => (
                <div key={i}>{w}</div>
              ))}
            </div>
            {report.processingStatus === 'failed' && (
              <Button variant="secondary" size="sm" onClick={handleRetryAnalysis}>
                <RotateCcw size={14} /> Retry Analysis
              </Button>
            )}
          </div>
        </Card>
      )}

      <Card
        title="Extracted Parameters"
        action={
          editableParams.length > 0 && (
            <Button size="sm" onClick={handleVerifySubmit} disabled={saving}>
              <CheckCircle2 size={16} />
              {saving ? 'Saving...' : 'Verify Extraction'}
            </Button>
          )
        }
      >
        {!editableParams.length ? (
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
                {editableParams.map((param, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>
                      <input
                        aria-label="Parameter name"
                        value={param.canonicalName ?? param.name ?? ''}
                        onChange={(e) => handleParamChange(idx, 'canonicalName', e.target.value)}
                        style={{
                          width: '100%',
                          minWidth: 140,
                          padding: '0.25rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                          fontWeight: 500,
                        }}
                      />
                      {param.sourceText && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontWeight: 400, marginTop: '0.2rem' }}>
                          {param.sourceText}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <input
                        aria-label="Parameter value"
                        value={param.value ?? param.originalValue ?? ''}
                        onChange={(e) => handleParamChange(idx, 'value', e.target.value)}
                        style={{
                          width: 85,
                          padding: '0.25rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                        }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <input
                        aria-label="Parameter unit"
                        value={param.unit ?? ''}
                        onChange={(e) => handleParamChange(idx, 'unit', e.target.value)}
                        style={{
                          width: 85,
                          padding: '0.25rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                        }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      <input
                        aria-label="Reference range"
                        value={param.referenceRange ?? ''}
                        placeholder="Not stated"
                        onChange={(e) => handleParamChange(idx, 'referenceRange', e.target.value)}
                        style={{
                          width: 115,
                          padding: '0.25rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                        }}
                      />
                    </td>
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
