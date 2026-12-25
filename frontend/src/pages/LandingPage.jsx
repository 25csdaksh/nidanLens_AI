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
import { ThemeToggle } from '../components/ui/ThemeToggle';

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
            <ThemeToggle />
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
        <section
          style={{
            padding: '5rem 0 4.5rem',
            background:
              'radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.09), transparent 65%), var(--color-surface)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div className="container" style={{ maxWidth: 920, textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.9rem', borderRadius: '9999px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem' }}>
              <ShieldCheck size={16} />
              <span>Private, Educational Medical Report Intelligence</span>
            </div>

            <h1 style={{ fontSize: 'clamp(2.25rem, 5vw, 3.35rem)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: '1.25rem' }}>
              Understand Your Reports. <br />
              <span style={{ color: 'var(--color-primary)' }}>See Your Health Clearly.</span>
            </h1>

            <p style={{ fontSize: '1.125rem', color: 'var(--color-text-secondary)', maxWidth: 640, margin: '0 auto 2.25rem' }}>
              Upload your lab reports in PDF, JPG, or PNG. nidanLens_AI extracts parameters, highlights values outside your lab&apos;s stated reference range, and provides clear educational explanations.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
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

            {/* Product Preview Card */}
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                padding: '1.25rem 1.5rem',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Complete Blood Count &amp; Metabolic Panel</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
                  SAMPLE PREVIEW
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Hemoglobin</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.2rem 0' }}>14.2 <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>g/dL</span></div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-success)' }}>Within stated range (13.5–17.5)</span>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Fasting Glucose</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.2rem 0' }}>104 <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>mg/dL</span></div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-warning)' }}>Above stated range (70–99)</span>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>TSH</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.2rem 0' }}>2.1 <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>mIU/L</span></div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-success)' }}>Within stated range (0.4–4.0)</span>
                </div>
              </div>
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
