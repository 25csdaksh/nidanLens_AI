import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, FileSearch, TrendingUp, MessageSquareText, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button, Card } from '../components/ui';

export function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      {/* Header */}
      <header style={{ backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container" style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-primary)' }}>
            <Activity size={26} />
            <span>nidanLens_AI</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{ padding: '5rem 0 4rem', backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container" style={{ maxWidth: 860, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.9rem', borderRadius: '9999px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            <ShieldCheck size={16} />
            <span>Private, Educational Medical Report Intelligence</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.25rem, 5vw, 3.25rem)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
            Understand Your Reports. <br />
            <span style={{ color: 'var(--color-primary)' }}>See Your Health Clearly.</span>
          </h1>

          <p style={{ fontSize: '1.125rem', color: 'var(--color-text-secondary)', maxWidth: 640, margin: '0 auto 2.25rem' }}>
            Upload your lab reports in PDF, JPG, or PNG. nidanLens_AI extracts parameters, highlights values outside your lab&apos;s stated reference range, and provides clear educational explanations.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register">
              <Button size="lg">
                Start Analyzing Reports <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Sign In to Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '4.5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>Designed for Clarity and Privacy</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Structured medical intelligence without diagnostic overreach.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            <Card>
              <FileSearch size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Accurate OCR Extraction</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                Extracts test names, values, units, and laboratory-specific reference ranges with confidence scoring.
              </p>
            </Card>
            <Card>
              <CheckCircle2 size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Range-Aware Validation</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                Compares results against the lab&apos;s stated range and flags uncertain extractions for your review.
              </p>
            </Card>
            <Card>
              <TrendingUp size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Longitudinal Trends</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                Track how key biomarkers change across historical reports over time.
              </p>
            </Card>
            <Card>
              <MessageSquareText size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Educational AI Assistant</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                Ask questions about medical terminology and prepare thoughtful questions for your doctor.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer / Disclaimer */}
      <footer style={{ borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', padding: '2rem 0' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          <p>
            <strong>Medical Disclaimer:</strong> nidanLens_AI provides educational information only. It does not diagnose diseases, prescribe medication, or replace professional medical advice.
          </p>
          <p>&copy; {new Date().getFullYear()} nidanLens_AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
