import { render, screen, fireEvent } from '@testing-library/react';
import ForecastDayCard, { ForecastCardSkeleton } from './ForecastDayCard';

// Mock WeatherIcon so tests focus strictly on ForecastDayCard behavior
vi.mock('./WeatherIcon', () => ({
    default: ({ condition }) => (
        <div data-testid="weather-icon" data-condition={condition} />
    ),
}));

const mockDayItem = {
    id: '2',
    day: 'Thu',
    date: 'Dec 24',
    condition: 'rain',
    precipChance: 65,
    lowC: 14,
    highC: 22,
};

describe('ForecastDayCard', () => {
    test('renders day, date, weather icon, and Celsius temperatures', () => {
        render(
            <ForecastDayCard
                item={mockDayItem}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={vi.fn()}
            />
        );

        expect(screen.getByText('Thu')).toBeInTheDocument();
        expect(screen.getByText('Dec 24')).toBeInTheDocument();
        expect(screen.getByText('14°')).toBeInTheDocument();
        expect(screen.getByText('22°')).toBeInTheDocument();
        expect(screen.getByText('65%')).toBeInTheDocument();

        const icon = screen.getByTestId('weather-icon');
        expect(icon).toHaveAttribute('data-condition', 'rain');
    });

    test('converts low and high temperatures to Fahrenheit when unit is F', () => {
        render(
            <ForecastDayCard
                item={mockDayItem}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="F"
                onSelect={vi.fn()}
            />
        );

        // 14°C -> 57.2°F -> 57°; 22°C -> 71.6°F -> 72°
        expect(screen.getByText('57°')).toBeInTheDocument();
        expect(screen.getByText('72°')).toBeInTheDocument();
    });

    test('shows precipitation percentage only when precipChance is 20 or higher', () => {
        const { rerender } = render(
            <ForecastDayCard
                item={{ ...mockDayItem, precipChance: 19 }}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={vi.fn()}
            />
        );
        expect(screen.queryByText('19%')).not.toBeInTheDocument();

        rerender(
            <ForecastDayCard
                item={{ ...mockDayItem, precipChance: 20 }}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={vi.fn()}
            />
        );
        expect(screen.getByText('20%')).toBeInTheDocument();
    });

    test('reflects selection state via aria-pressed and calls onSelect with item.id when clicked', () => {
        const handleSelect = vi.fn();
        const { rerender } = render(
            <ForecastDayCard
                item={mockDayItem}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={handleSelect}
            />
        );

        const button = screen.getByRole('button');
        expect(button).toHaveAttribute('aria-pressed', 'false');

        fireEvent.click(button);
        expect(handleSelect).toHaveBeenCalledTimes(1);
        expect(handleSelect).toHaveBeenCalledWith('2');

        rerender(
            <ForecastDayCard
                item={mockDayItem}
                isSelected={true}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={handleSelect}
            />
        );
        expect(button).toHaveAttribute('aria-pressed', 'true');
    });

    test('calculates range bar positioning and enforces minimum 8% width', () => {
        // left = ((14 - 10) / 20) * 100 = 20%
        // width = ((22 - 14) / 20) * 100 = 40%
        const { container, rerender } = render(
            <ForecastDayCard
                item={mockDayItem}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={vi.fn()}
            />
        );

        const rangeFill = container.querySelector('.bg-slate-800');
        expect(rangeFill).toHaveStyle({ left: '20%', width: '40%' });

        // When highC === lowC (width = 0%), Math.max(widthPercent, 8) enforces 8%
        rerender(
            <ForecastDayCard
                item={{ ...mockDayItem, lowC: 15, highC: 15 }}
                isSelected={false}
                weeklyMin={10}
                totalSpread={20}
                unit="C"
                onSelect={vi.fn()}
            />
        );
        expect(rangeFill).toHaveStyle({ left: '25%', width: '8%' });
    });
});

describe('ForecastCardSkeleton', () => {
    test('renders accessible skeleton placeholder with aria-hidden', () => {
        const { container } = render(<ForecastCardSkeleton />);
        expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    });
});