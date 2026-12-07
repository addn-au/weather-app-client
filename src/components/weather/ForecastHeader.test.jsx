import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ForecastHeader from './ForecastHeader';

describe('ForecastHeader', () => {
  const defaultProps = {
    location: 'Melbourne, VIC',
    searchQuery: '',
    onSearchChange: vi.fn(),
    onSearchSubmit: vi.fn((e) => e.preventDefault()),
    searchError: null,
    isLoading: false,
    unit: 'C',
    onUnitChange: vi.fn(),
  };

  it('renders title and location badge', () => {
    render(<ForecastHeader {...defaultProps} />);
    expect(screen.getByText('7-Day Forecast')).toBeInTheDocument();
    expect(screen.getByText('Melbourne, VIC')).toBeInTheDocument();
  });

  it('calls onSearchChange when typing and onSearchSubmit on submit', async () => {
    const onSearchChange = vi.fn();
    const onSearchSubmit = vi.fn((e) => e.preventDefault());

    render(
      <ForecastHeader
        {...defaultProps}
        searchQuery="Sydney"
        onSearchChange={onSearchChange}
        onSearchSubmit={onSearchSubmit}
      />
    );

    const input = screen.getByLabelText('Search location');
    await userEvent.type(input, '!');
    expect(onSearchChange).toHaveBeenCalledWith('Sydney!');

    const submitBtn = screen.getByRole('button', { name: 'Search' });
    await userEvent.click(submitBtn);
    expect(onSearchSubmit).toHaveBeenCalledTimes(1);
  });

  it('displays validation error alert when searchError is provided', () => {
    render(
      <ForecastHeader
        {...defaultProps}
        searchError="Please enter a city name."
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Please enter a city name.');
  });

  it('toggles between C and F units', async () => {
    const onUnitChange = vi.fn();
    render(
      <ForecastHeader
        {...defaultProps}
        unit="C"
        onUnitChange={onUnitChange}
      />
    );

    const btnC = screen.getByRole('button', { name: '°C' });
    const btnF = screen.getByRole('button', { name: '°F' });

    expect(btnC).toHaveAttribute('aria-pressed', 'true');
    expect(btnF).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(btnF);
    expect(onUnitChange).toHaveBeenCalledWith('F');
  });

  it('disables input and shows Loading... when isLoading is true', () => {
    render(<ForecastHeader {...defaultProps} isLoading={true} />);

    expect(screen.getByLabelText('Search location')).toBeDisabled();
    expect(screen.getByRole('button', { name: /Loading/i })).toBeDisabled();
  });
});