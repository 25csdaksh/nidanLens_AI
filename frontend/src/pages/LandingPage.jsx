import { Link } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  FileSearch,
  TrendingUp,
  MessageSquareText,
  ArrowRight,
  CheckCircle2,
  UploadCloud,
  Lock,
} from 'lucide-react';
import { Button, Card } from '../components/ui';

const FAQS = [
  {
    q: 'Does nidanLens_AI diagnose diseases or replace my doctor?',
    a: 'No. nidanLens_AI is strictly an educational tool. It explains medical terminology and compares values against your laboratory’s stated reference ranges. Always consult a qualified healthcare professional for medical decisions.',
  },
  {
    q: 'What file formats are supported?',
    a: 'You can upload laboratory reports in PDF, JPG, JPEG, and PNG formats up to 15 MB.',
  },
  {
    q: 'How is my medical report privacy protected?',
    a: 'Uploaded reports are stored privately with strict user-ownership checks and are never exposed via public URLs. You can export or permanently delete your data at any time.',
  },
];

export function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <header style={{ backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container" style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-primary)' }}>
            <Activity size={26} />
            <span>nidanLens_AI</span>
          </div>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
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
        <section style={{ padding: '4rem 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>Designed for Clarity and Privacy</h2>
              <p style={{ color: 'var(--color-text-secondary)' }}>Structured medical intelligence without diagnostic overreach.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <Card>
                <FileSearch size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>OCR & PDF Extraction</h3>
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
                  Compare unit-consistent biomarkers across historical reports side by side.
                </p>
              </Card>
              <Card>
                <MessageSquareText size={24} color="var(--color-primary)" style={{ marginBottom: '0.85rem' }} />
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Multilingual AI Assistant</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                  Ask educational questions in English, Gujarati, or Hindi and prepare questions for your doctor.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section style={{ padding: '4rem 0', backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
          <div className="container">
            <h2 style={{ fontSize: '1.75rem', textAlign: 'center', marginBottom: '2.5rem' }}>How It Works</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
              <Card>
                <UploadCloud size={22} color="var(--color-primary)" style={{ marginBottom: '0.6rem' }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>1. Upload Privately</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Upload PDF, JPG, or PNG lab reports. Files are validated and stored privately.
                </p>
              </Card>
              <Card>
                <CheckCircle2 size={22} color="var(--color-primary)" style={{ marginBottom: '0.6rem' }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>2. Review & Verify</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Review extracted parameters and correct any uncertain OCR values before finalizing.
                </p>
              </Card>
              <Card>
                <Lock size={22} color="var(--color-primary)" style={{ marginBottom: '0.6rem' }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>3. Learn & Track</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Read educational explanations, ask follow-up questions, and compare past reports.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ padding: '4rem 0' }}>
          <div className="container" style={{ maxWidth: 800 }}>
            <h2 style={{ fontSize: '1.75rem', textAlign: 'center', marginBottom: '2rem' }}>Frequently Asked Questions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {FAQS.map((item) => (
                <Card key={item.q}>
                  <h3 style={{ fontSize: '1.025rem', marginBottom: '0.4rem' }}>{item.q}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>{item.a}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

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
