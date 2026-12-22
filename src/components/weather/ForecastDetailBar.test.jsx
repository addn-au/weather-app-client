import { render, screen } from '@testing-library/react';
import ForecastDetailBar from './ForecastDetailBar';

const mockSelectedDay = {
  id: '1',
  day: 'Today',
  date: 'Dec 23',
  windKmh: 20,
  humidity: 62,
  uvIndex: 7,
};

describe('ForecastDetailBar', () => {
  test('renders loading skeleton when isLoading is true', () => {
    const { container } = render(
      <ForecastDetailBar
        selectedDay={mockSelectedDay}
        isLoading={true}
        unit="C"
      />
    );

    const skeleton = container.querySelector('[aria-hidden="true"]');
    expect(skeleton).toBeInTheDocument();
    expect(screen.queryByText(/Details:/i)).not.toBeInTheDocument();
  });

  test('renders nothing inside the bar when isLoading is false and selectedDay is null', () => {
    render(
      <ForecastDetailBar selectedDay={null} isLoading={false} unit="C" />
    );

    expect(screen.queryByText(/Details:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Wind:/i)).not.toBeInTheDocument();
  });

  test('renders day details, wind in km/h, humidity, and UV index when unit is C', () => {
    render(
      <ForecastDetailBar
        selectedDay={mockSelectedDay}
        isLoading={false}
        unit="C"
      />
    );

    expect(screen.getByText('Today (Dec 23) Details:')).toBeInTheDocument();
    expect(screen.getByText('20 km/h')).toBeInTheDocument();
    expect(screen.getByText('62%')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  test('converts wind speed to mph rounded to one decimal place when unit is F', () => {
    render(
      <ForecastDetailBar
        selectedDay={mockSelectedDay}
        isLoading={false}
        unit="F"
      />
    );

    // 20 km/h * 0.621371 = 12.42742 -> rounded to 1 decimal place = 12.4 mph
    expect(screen.getByText('12.4 mph')).toBeInTheDocument();
    expect(screen.queryByText(/km\/h/i)).not.toBeInTheDocument();
  });
});