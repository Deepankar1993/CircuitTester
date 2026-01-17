import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

describe('App', () => {
  it('renders the application title', () => {
    render(<App />);
    expect(screen.getByText('Circuit Checker')).toBeInTheDocument();
  });

  it('renders the welcome message', () => {
    render(<App />);
    expect(screen.getByText(/Welcome to the Circuit Checker application/i)).toBeInTheDocument();
  });

  it('renders a button with count', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /Count is 0/i })).toBeInTheDocument();
  });
});
