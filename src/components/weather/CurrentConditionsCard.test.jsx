import { render, screen } from '@testing-library/react';
import CurrentConditionsCard, {
    CurrentConditionsSkeleton,
} from './CurrentConditionsCard';

// Mock WeatherIcon so tests focus strictly on CurrentConditionsCard behavior
vi.mock('./WeatherIcon', () => ({
    default: ({ condition, className }) => (
        <div data-testid="weather-icon" data-condition={condition} className={className} />
    ),
}));

const mockCurrentConditions = {
    tempC: 21.6,
    feelsLikeC: 19.4,
    conditionsText: 'Partly Cloudy',
    condition: 'partly-cloudy',
    humidity: 48,
    windKmh: 16,
    uvIndex: 5,
};

describe('CurrentConditionsCard', () => {
    test('renders nothing when current prop is null or undefined', () => {
        const { container } = render(
            <CurrentConditionsCard current={null} unit="C" dataSource="cache" />
        );
        expect(container.firstChild).toBeNull();
    });

    test('renders temperature, wind, humidity, and UV index in Celsius (C)', () => {
        render(
            <CurrentConditionsCard
                current={mockCurrentConditions}
                unit="C"
                dataSource={null}
            />
        );

        expect(
            screen.getByLabelText("Today's Current Conditions")
        ).toBeInTheDocument();

        // 21.6 rounds to 22°C, 19.4 rounds to 19°C
        expect(screen.getByText('22°C')).toBeInTheDocument();
        expect(screen.getByText('Feels like 19°C')).toBeInTheDocument();
        expect(screen.getByText('Partly Cloudy')).toBeInTheDocument();

        // Metrics
        expect(screen.getByText('16 km/h')).toBeInTheDocument();
        expect(screen.getByText('48%')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();

        // Icon condition passed down properly
        const icon = screen.getByTestId('weather-icon');
        expect(icon).toHaveAttribute('data-condition', 'partly-cloudy');
    });

    test('converts temperature to Fahrenheit and wind speed to mph when unit is F', () => {
        render(
            <CurrentConditionsCard
                current={mockCurrentConditions}
                unit="F"
                dataSource={null}
            />
        );

        // 21.6°C -> 70.88°F -> 71°F; 19.4°C -> 66.92°F -> 67°F
        expect(screen.getByText('71°F')).toBeInTheDocument();
        expect(screen.getByText('Feels like 67°F')).toBeInTheDocument();

        // 16 km/h * 0.621371 = 9.9419 -> rounded to 1 decimal place = 9.9 mph
        expect(screen.getByText('9.9 mph')).toBeInTheDocument();
    });

    test('renders dataSource badge only when dataSource is provided', () => {
        const { rerender } = render(
            <CurrentConditionsCard
                current={mockCurrentConditions}
                unit="C"
                dataSource={null}
            />
        );
        expect(screen.queryByText(/cache/i)).not.toBeInTheDocument();

        rerender(
            <CurrentConditionsCard
                current={mockCurrentConditions}
                unit="C"
                dataSource="cache"
            />
        );
        expect(screen.getByText('cache')).toBeInTheDocument();
    });
});

describe('CurrentConditionsSkeleton', () => {
    test('renders accessible skeleton placeholder with aria-hidden', () => {
        const { container } = render(<CurrentConditionsSkeleton />);
        expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    });
});
