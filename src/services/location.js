// Phone GPS gateway service (dummy coordinates matching Anna Nagar, Chennai wire flow)

export const locationService = {
  async getCurrentPosition() {
    return {
      lat: 13.085,
      lng: 80.2101,
      area: 'Anna Nagar',
      zone: 'Safe zone',
      accuracyMeters: 8,
    };
  },
};
