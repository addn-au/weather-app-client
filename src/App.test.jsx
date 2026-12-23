import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { useWeatherForecast } from './hooks/useWeatherForecast';

vi.mock('./hooks/useWeatherForecast', () => ({
  useWeatherForecast: vi.fn(),
}));

const mockForecastData = [
  {
    id: '1',
    day: 'Today',
    date: 'Dec 23',
    condition: 'sunny',
    precipChance: 10,
    lowC: 14,
    highC: 24,
    windKmh: 16,
    humidity: 48,
    uvIndex: 7,
  },
  {
    id: '2',
    day: 'Thu',
    date: 'Dec 24',
    condition: 'rain',
    precipChance: 75,
    lowC: 12,
    highC: 19,
    windKmh: 24,
    humidity: 80,
    uvIndex: 3,
  },
];

const createMockHookState = (overrides = {}) => ({
  forecastData: mockForecastData,
  currentConditions: {
    tempC: 22,
    feelsLikeC: 21,
    conditionsText: 'Sunny',
    condition: 'sunny',
    humidity: 45,
    windKmh: 15,
    uvIndex: 7,
  },
  selectedDay: mockForecastData[0],
  selectedId: '1',
  setSelectedId: vi.fn(),
  location: 'Melbourne',
  dataSource: 'cache',
  searchQuery: '',
  searchError: null,
  isLoading: false,
  unit: 'C',
  setUnit: vi.fn(),
  weeklyMin: 12,
  totalSpread: 12,
  handleSearchChange: vi.fn(),
  handleSearchSubmit: vi.fn((e) => e.preventDefault()),
  ...overrides,
});

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('passes default and custom props to useWeatherForecast', () => {
    useWeatherForecast.mockReturnValue(createMockHookState());

    const { rerender } = render(<App />);
    expect(useWeatherForecast).toHaveBeenCalledWith({
      fallbackCity: 'Melbourne',
      apiBaseUrl: '',
    });

    rerender(<App fallbackCity="Sydney" apiBaseUrl="http://localhost:3000" />);
    expect(useWeatherForecast).toHaveBeenCalledWith({
      fallbackCity: 'Sydney',
      apiBaseUrl: 'http://localhost:3000',
    });
  });

  test('renders loading skeletons when isLoading is true', () => {
    useWeatherForecast.mockReturnValue(
      createMockHookState({ isLoading: true, forecastData: [] })
    );

    const { container } = render(<App />);

    expect(
      screen.getByRole('region', { name: '7-Day Weather Forecast' })
    ).toBeInTheDocument();

    // 7-day grid should have aria-busy="true"
    const busyGrid = container.querySelector('[aria-busy="true"]');
    expect(busyGrid).toBeInTheDocument();

    // 1 CurrentConditionsSkeleton + 7 ForecastCardSkeletons + 1 DetailBar skeleton = 9 aria-hidden blocks
    const skeletons = container.querySelectorAll('div[aria-hidden="true"]');
    expect(skeletons).toHaveLength(9);
  });

  test('renders header, current conditions, 7-day cards, and detail bar when loaded', () => {
    useWeatherForecast.mockReturnValue(createMockHookState());

    render(<App />);

    // Header
    expect(screen.getByText('Melbourne')).toBeInTheDocument();

    // CurrentConditionsCard
    expect(
      screen.getByLabelText("Today's Current Conditions")
    ).toBeInTheDocument();
    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.getByText('cache')).toBeInTheDocument();

    // ForecastDayCards
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Thu')).toBeInTheDocument();

    // ForecastDetailBar
    expect(screen.getByText('Today (Dec 23) Details:')).toBeInTheDocument();
  });

  test('wires user interactions to hook handlers (day selection, unit toggle, search)', () => {
    const mockState = createMockHookState({ searchQuery: 'Eltham' });
    useWeatherForecast.mockReturnValue(mockState);

    render(<App />);

    // 1. Click second day card ("Thu") -> calls setSelectedId('2')
    fireEvent.click(screen.getByRole('button', { name: /Thu/i }));
    expect(mockState.setSelectedId).toHaveBeenCalledWith('2');

    // 2. Click "°F" toggle -> calls setUnit('F')
    fireEvent.click(screen.getByRole('button', { name: '°F' }));
    expect(mockState.setUnit).toHaveBeenCalledWith('F');

    // 3. Type into search input and submit form
    const input = screen.getByLabelText('Search location');
    fireEvent.change(input, { target: { value: 'Perth' } });
    expect(mockState.handleSearchChange).toHaveBeenCalledWith('Perth');

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(mockState.handleSearchSubmit).toHaveBeenCalledTimes(1);
  });

  test('displays searchError banner when present in hook state', () => {
    useWeatherForecast.mockReturnValue(
      createMockHookState({ searchError: 'Location not found. Try another city.' })
    );

    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Location not found. Try another city.'
    );
  });
});