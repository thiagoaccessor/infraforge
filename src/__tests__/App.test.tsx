import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

function goTo(path: string) {
  window.history.pushState(null, '', path);
}

describe('InfraForge App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    goTo('/');
  });

  afterEach(() => {
    cleanup();
  });

  it('opens on the dashboard and lists all six tools as links', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Infrastructure toolkit');
    const main = screen.getByRole('main');
    const links = within(main).getAllByRole('link', { name: /Open tool/ });
    expect(links).toHaveLength(6);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/tools/ipv4-subnet',
      '/tools/cidr-overlap',
      '/tools/cloud-subnet',
      '/tools/base64',
      '/tools/json-yaml',
      '/tools/cron',
    ]);
    expect(document.title).toContain('InfraForge');
  });

  it('switches languages between EN and PT-BR and persists only language and theme', () => {
    goTo('/tools/ipv4-subnet');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'PT-BR' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Calculadora de Sub-rede IPv4');
    expect(window.localStorage.getItem('infraforge.lang')).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('IPv4 Subnet Calculator');
    expect(window.localStorage.getItem('infraforge.lang')).toBe('en');

    fireEvent.click(screen.getByRole('button', { name: /switch to dark theme/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('infraforge.theme')).toBe('dark');

    // Type something: inputs must never be persisted.
    fireEvent.change(screen.getByLabelText('IPv4 CIDR Notation'), { target: { value: '10.9.8.7/16' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(Object.keys(window.localStorage).sort()).toEqual(['infraforge.lang', 'infraforge.theme']);
    expect(window.location.href).not.toContain('10.9.8.7');
  });

  it('filters sidebar tools and navigates with client-side routing', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    const nav = screen.getByRole('navigation', { name: 'Tools' });
    const search = screen.getByPlaceholderText('Search tools...');
    fireEvent.change(search, { target: { value: 'cron' } });

    fireEvent.click(within(nav).getByRole('link', { name: 'Cron UTC' }));
    expect(window.location.pathname).toBe('/tools/cron');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Unix Cron Generator (UTC)');
    expect(within(nav).getByRole('link', { name: 'Cron UTC' })).toHaveAttribute('aria-current', 'page');
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));

    fireEvent.change(search, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByText('No tools match your search.')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Clear search' })[0]);
    fireEvent.click(within(nav).getByRole('link', { name: 'JSON / YAML' }));
    expect(window.location.pathname).toBe('/tools/json-yaml');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Secure JSON / YAML Converter');

    fireEvent.click(within(nav).getByRole('link', { name: 'Dashboard' }));
    expect(window.location.pathname).toBe('/');
  });

  it('supports browser back navigation (popstate)', () => {
    goTo('/tools/base64');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Tools' })).getByRole('link', { name: 'Cron UTC' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Unix Cron Generator (UTC)');

    // Emulate the browser Back button: URL changes, then popstate fires.
    goTo('/tools/base64');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Base64 UTF-8 Encoder / Decoder');
  });

  it('renders a not-found page for unknown paths', () => {
    goTo('/tools/does-not-exist');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
    fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }));
    expect(window.location.pathname).toBe('/');
  });

  it('validates and clears IPv4 Subnet Calculator form', () => {
    goTo('/tools/ipv4-subnet');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    const input = screen.getByLabelText('IPv4 CIDR Notation');
    fireEvent.change(input, { target: { value: '999.0.0.1/24' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a validation error instead of crashing on deeply nested JSON', () => {
    goTo('/tools/json-yaml');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    fireEvent.click(screen.getByRole('button', { name: 'JSON → YAML' }));
    fireEvent.change(screen.getByLabelText('Input'), {
      target: { value: '['.repeat(50000) + ']'.repeat(50000) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }));
    expect(screen.getByRole('alert')).toHaveTextContent('100-level safety limit');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Secure JSON / YAML Converter');
  });

  it('tells users Base64 is not encryption', () => {
    goTo('/tools/base64');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'PT-BR' }));
    expect(screen.getByRole('note')).toHaveTextContent('não criptografia');
  });
});
