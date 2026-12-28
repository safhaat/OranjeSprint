// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { AppProvider } from './state/AppContext';

afterEach(() => cleanup());

function renderApp() {
  return render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

describe('App smoke (no provider keys)', () => {
  it('starts on the path and offers Day 1 without any key', async () => {
    localStorage.clear();
    renderApp();
    expect(screen.getByText(/Oranje/)).toBeTruthy();
    await waitFor(() => expect(screen.getByRole('button', { name: /Start Day 1/i })).toBeTruthy(), { timeout: 8000 });
  });

  it('opens arcade and settings in the offline mode', async () => {
    localStorage.clear();
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /Arcade/i }));
    await waitFor(() => expect(screen.getAllByText(/Phoneme Sniper/i).length).toBeGreaterThan(0), { timeout: 8000 });

    fireEvent.click(screen.getByRole('button', { name: /Settings/i }));
    await waitFor(() => expect(screen.getByText(/How keys are stored/i)).toBeTruthy(), { timeout: 8000 });
    expect(screen.getByText(/No key stored/i)).toBeTruthy();
  });
});
