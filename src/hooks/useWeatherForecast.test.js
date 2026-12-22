import { renderHook, act, waitFor } from '@testing-library/react';
import {
    mapCondition,
    useWeatherForecast,
    parseCoordinates,
    resolveLocationLabel,
} from './useWeatherForecast';

// Sample mock response matching your backend's normalized payload
const mockWeatherApiResponse = {
    source: 'provider',
    data: {
        city: 'melbourne',
        temperature: 22,
        conditions: 'Partly Cloudy',
        humidity: 54.6,
        windSpeed: 18,
        uvIndex: 6.2,
        forecast: [
            {
                datetime: '2026-12-22',
                conditions: 'Sunny',
                precipProb: 10,
                tempMin: 14,
                tempMax: 24,
                windSpeed: 15,
                humidity: 50,
                uvIndex: 8,
            },
            {
                datetime: '2026-12-23',
                conditions: 'Rain Showers',
                precipProb: 80,
                tempMin: 12,
                tempMax: 18,
                windSpeed: 22,
                humidity: 78,
                uvIndex: 3,
            },
        ],
    },
};

describe('mapCondition', () => {
    test('maps rain, shower, and storm keywords to "rain"', () => {
        expect(mapCondition('Light Rain')).toBe('rain');
        expect(mapCondition('Afternoon Showers')).toBe('rain');
        expect(mapCondition('Thunderstorm')).toBe('rain');
    });

    test('maps partly/partially keywords before general cloud keywords', () => {
        expect(mapCondition('Partly Cloudy')).toBe('partly-cloudy');
        expect(mapCondition('Partially Sunny')).toBe('partly-cloudy');
    });

    test('maps cloud, overcast, and fog keywords to "cloudy"', () => {
        expect(mapCondition('Cloudy')).toBe('cloudy');
        expect(mapCondition('Overcast')).toBe('cloudy');
        expect(mapCondition('Morning Fog')).toBe('cloudy');
    });

    test('defaults to "sunny" for clear skies or empty/unknown inputs', () => {
        expect(mapCondition('Clear')).toBe('sunny');
        expect(mapCondition('')).toBe('sunny');
        expect(mapCondition()).toBe('sunny');
    });
});

describe('parseCoordinates', () => {
    test('parses valid "lat, lon" strings', () => {
        expect(parseCoordinates('-37.7136, 145.1489')).toEqual({
            lat: -37.7136,
            lon: 145.1489,
        });
        expect(parseCoordinates('10.7626,106.6602')).toEqual({
            lat: 10.7626,
            lon: 106.6602,
        });
    });

    test('returns null for city names, invalid ranges, or malformed inputs', () => {
        expect(parseCoordinates('Melbourne')).toBeNull();
        expect(parseCoordinates('')).toBeNull();
        expect(parseCoordinates('   ')).toBeNull();
        expect(parseCoordinates(null)).toBeNull();
        expect(parseCoordinates('95, 145')).toBeNull(); // lat > 90
        expect(parseCoordinates('-37, 190')).toBeNull(); // lon > 180
        expect(parseCoordinates('-37, ')).toBeNull();
    });
});

describe('resolveLocationLabel', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    test('returns trimmed city name immediately without fetching', async () => {
        const fetchSpy = vi.spyOn(globalThis, 'fetch');
        const result = await resolveLocationLabel('  Melbourne  ');

        expect(result).toBe('Melbourne');
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    test('reverse geocodes coordinates via BigDataCloud', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
            ok: true,
            json: async () => ({ city: 'San Jose', locality: 'Mountain View' }),
        });

        const result = await resolveLocationLabel('37.42, -122.09');
        expect(result).toBe('San Jose');
    });

    test('falls back to locality if city is empty, or null if request fails', async () => {
        vi.spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ city: '', locality: 'Eltham' }),
            })
            .mockResolvedValueOnce({ ok: false });

        expect(await resolveLocationLabel('-37.71, 145.14')).toBe('Eltham');
        expect(await resolveLocationLabel('-37.71, 145.14')).toBeNull();
    });
});

describe('useWeatherForecast', () => {
    const mockGetCurrentPosition = vi.fn();

    beforeEach(() => {
        vi.restoreAllMocks();
        mockGetCurrentPosition.mockReset();

        Object.defineProperty(globalThis.navigator, 'geolocation', {
            value: { getCurrentPosition: mockGetCurrentPosition },
            configurable: true,
        });
    });

    test('loads fallback city when geolocation permission is denied', async () => {
        // Simulate geolocation error callback
        mockGetCurrentPosition.mockImplementationOnce((_success, error) => {
            error(new Error('User denied geolocation'));
        });

        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
            ok: true,
            json: async () => mockWeatherApiResponse,
        });

        const { result } = renderHook(() =>
            useWeatherForecast({ fallbackCity: 'Melbourne', apiBaseUrl: 'http://localhost:3000' })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.location).toBe('Melbourne'); // capitalised from 'melbourne'
        expect(result.current.dataSource).toBe('provider');
        expect(result.current.currentConditions).toEqual({
            tempC: 22,
            feelsLikeC: 22,
            conditionsText: 'Partly Cloudy',
            condition: 'partly-cloudy',
            humidity: 55,
            windKmh: 18,
            uvIndex: 6,
        });
        expect(result.current.forecastData).toHaveLength(2);
        expect(result.current.forecastData[0].day).toBe('Today');
        expect(result.current.forecastData[1].condition).toBe('rain');
        expect(result.current.weeklyMin).toBe(12);
        expect(result.current.totalSpread).toBe(12); // 24 - 12
    });

    test('detects user location via geolocation and reverse geocodes it', async () => {
        mockGetCurrentPosition.mockImplementationOnce((success) => {
            success({ coords: { latitude: -37.8136, longitude: 144.9631 } });
        });

        vi.spyOn(globalThis, 'fetch')
            // 1st fetch: BigDataCloud geolocation lookup
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ city: 'Melbourne' }),
            })
            // 2nd fetch: Backend weather API
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockWeatherApiResponse,
            });

        const { result } = renderHook(() => useWeatherForecast());

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.location).toBe('Melbourne');
    });

    test('submits a search query, resolves coordinates, and clears search input', async () => {
        mockGetCurrentPosition.mockImplementationOnce((_s, err) => err());

        vi.spyOn(globalThis, 'fetch')
            // Initial fallback fetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockWeatherApiResponse,
            })
            // Search weather fetch for coordinates
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    ...mockWeatherApiResponse,
                    data: { ...mockWeatherApiResponse.data, city: '10.7626, 106.6602' },
                }),
            })
            // Reverse geocode fetch inside loadCityWeather
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ city: 'ho chi minh city' }),
            });

        const { result } = renderHook(() => useWeatherForecast());
        await waitFor(() => expect(result.current.isLoading).toBe(false));

        act(() => {
            result.current.handleSearchChange('10.7626, 106.6602');
        });
        expect(result.current.searchQuery).toBe('10.7626, 106.6602');

        await act(async () => {
            await result.current.handleSearchSubmit({ preventDefault: vi.fn() });
        });

        expect(result.current.location).toBe('Ho Chi Minh City');
        expect(result.current.searchQuery).toBe('');
        expect(result.current.searchError).toBeNull();
    });

    test('sets validation error when submitting an empty search query', async () => {
        mockGetCurrentPosition.mockImplementationOnce((_s, err) => err());
        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
            ok: true,
            json: async () => mockWeatherApiResponse,
        });

        const { result } = renderHook(() => useWeatherForecast());
        await waitFor(() => expect(result.current.isLoading).toBe(false));

        await act(async () => {
            await result.current.handleSearchSubmit({ preventDefault: vi.fn() });
        });

        expect(result.current.searchError).toBe('Please enter a city name.');
    });

    test('sets appropriate error messages on 404, 500, and network failures', async () => {
        mockGetCurrentPosition.mockImplementationOnce((_s, err) => err());

        vi.spyOn(globalThis, 'fetch')
            // Initial load: 404
            .mockResolvedValueOnce({ ok: false, status: 404 })
            // Next search: 500
            .mockResolvedValueOnce({ ok: false, status: 500 })
            // Next search: Network error
            .mockRejectedValueOnce(new Error('Failed to fetch'));

        const { result } = renderHook(() => useWeatherForecast());
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.searchError).toBe('Location not found. Try another city.');

        // Trigger 500 error
        act(() => result.current.handleSearchChange('Sydney'));
        await act(async () => {
            await result.current.handleSearchSubmit({ preventDefault: vi.fn() });
        });
        expect(result.current.searchError).toBe('Unable to load weather data. Try again.');

        // Trigger network error
        act(() => result.current.handleSearchChange('Perth'));
        await act(async () => {
            await result.current.handleSearchSubmit({ preventDefault: vi.fn() });
        });
        expect(result.current.searchError).toBe(
            'Cannot reach weather server. Make sure your API is running.'
        );
    });

    test('updates selectedDay and temperature unit', async () => {
        mockGetCurrentPosition.mockImplementationOnce((_s, err) => err());
        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
            ok: true,
            json: async () => mockWeatherApiResponse,
        });

        const { result } = renderHook(() => useWeatherForecast());
        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.selectedDay.id).toBe('1');

        act(() => {
            result.current.setSelectedId('2');
            result.current.setUnit('F');
        });

        expect(result.current.selectedDay.id).toBe('2');
        expect(result.current.unit).toBe('F');
    });
});
