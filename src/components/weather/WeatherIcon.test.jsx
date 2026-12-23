import { render } from '@testing-library/react';
import WeatherIcon from './WeatherIcon';

describe('WeatherIcon', () => {
    test('renders the sunny icon (amber) when condition is "sunny"', () => {
        const { container } = render(<WeatherIcon condition="sunny" />);
        const svg = container.querySelector('svg');

        expect(svg).toBeInTheDocument();
        expect(svg).toHaveClass('w-7', 'h-7', 'text-amber-500');
        expect(svg).toHaveAttribute('stroke-width', '1.75');
    });

    test('renders the partly-cloudy icon (slate-600) when condition is "partly-cloudy"', () => {
        const { container } = render(<WeatherIcon condition="partly-cloudy" />);
        const svg = container.querySelector('svg');

        expect(svg).toBeInTheDocument();
        expect(svg).toHaveClass('w-7', 'h-7', 'text-slate-600');
    });

    test('renders the cloudy icon (slate-500) when condition is "cloudy"', () => {
        const { container } = render(<WeatherIcon condition="cloudy" />);
        const svg = container.querySelector('svg');

        expect(svg).toBeInTheDocument();
        expect(svg).toHaveClass('w-7', 'h-7', 'text-slate-500');
    });

    test('renders the rain icon (blue-500) when condition is "rain"', () => {
        const { container } = render(<WeatherIcon condition="rain" />);
        const svg = container.querySelector('svg');

        expect(svg).toBeInTheDocument();
        expect(svg).toHaveClass('w-7', 'h-7', 'text-blue-500');
    });

    test('falls back to the default sunny icon when condition is unknown or omitted', () => {
        const { container, rerender } = render(<WeatherIcon condition="windy" />);
        expect(container.querySelector('svg')).toHaveClass('text-amber-500');

        rerender(<WeatherIcon />);
        expect(container.querySelector('svg')).toHaveClass('text-amber-500');
    });

    test('applies custom className when provided instead of default "w-7 h-7"', () => {
        const { container } = render(
            <WeatherIcon condition="rain" className="w-10 h-10" />
        );
        const svg = container.querySelector('svg');

        expect(svg).toHaveClass('w-10', 'h-10', 'text-blue-500');
        expect(svg).not.toHaveClass('w-7', 'h-7');
    });
});