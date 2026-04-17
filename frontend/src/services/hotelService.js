// src/services/hotelService.js
import api from './api';

class HotelService {
  async getAllHotels(params = {}) {
    const res = await api.get('/api/admin/hotels', { params });
    if (res.data?.success) return res.data.data || [];
    return res.data || [];
  }

  async getHotelById(id) {
    const res = await api.get(`/api/admin/hotels/${id}`);
    if (res.data?.success) return res.data.data || null;
    return res.data || null;
  }

  async createHotel(payload) {
    const res = await api.post('/api/admin/hotels', payload);
    if (res.data?.success) return res.data.data;
    throw new Error(res.data?.error || 'Erreur création');
  }

  async updateHotel(id, payload) {
    const res = await api.put(`/api/admin/hotels/${id}`, payload);
    if (res.data?.success) return res.data.data;
    throw new Error(res.data?.error || 'Erreur update');
  }

  async deleteHotel(id) {
    const res = await api.delete(`/api/admin/hotels/${id}`);
    return res.data;
  }

  async getStats(id) {
    const res = await api.get(`/api/admin/hotels/${id}/stats`);
    if (res.data?.success) return res.data.data;
    return {};
  }
}

export default new HotelService();
