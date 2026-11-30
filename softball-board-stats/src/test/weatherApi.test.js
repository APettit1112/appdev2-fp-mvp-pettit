import axios from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCurrentWeather } from '../utilities/weatherApi.js'

vi.mock('axios', () => ({
  default: { get: vi.fn() },
}))

describe('getCurrentWeather', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requests current conditions for the requested coordinates', async () => {
    const current = {
      temperature_2m: 22,
      relative_humidity_2m: 55,
      weather_code: 1,
    }
    vi.mocked(axios.get).mockResolvedValue({ data: { current } })

    await expect(getCurrentWeather(40.7128, -74.006)).resolves.toEqual(current)
    expect(axios.get).toHaveBeenCalledWith(
      'https://api.open-meteo.com/v1/forecast',
      {
        params: {
          latitude: 40.7128,
          longitude: -74.006,
          current:
            'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
          timezone: 'auto',
        },
      },
    )
  })

  it('reports an invalid response when current conditions are missing', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: {} })

    await expect(getCurrentWeather(0, 0)).rejects.toThrow(
      'Weather API response did not include current conditions.',
    )
  })

  it('propagates network and server errors to the caller', async () => {
    const error = new Error('Service unavailable')
    vi.mocked(axios.get).mockRejectedValue(error)

    await expect(getCurrentWeather(0, 0)).rejects.toBe(error)
  })
})
