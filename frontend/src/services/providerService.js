/**
 * Provider Service — fetches provider catalog and fallback chains.
 */

import api from './api'

export const providerService = {
  async getProviders() {
    const { data } = await api.get('/providers')
    return data
  },

  async getFallbacks() {
    const { data } = await api.get('/providers/fallbacks')
    return data
  },
}
