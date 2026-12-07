import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';

describe('LandingPage', () => {
  it('renders brand name and tagline', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/nidanLens_AI/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Understand Your Reports/i)).toBeInTheDocument();
  });
});
