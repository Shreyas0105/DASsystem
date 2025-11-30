const GisService = {
    /**
     * Calculates an optimized route between two points, simulating traffic avoidance.
     * @param {Object} origin - { lat, lng }
     * @param {Object} destination - { lat, lng }
     * @returns {Object} - { path: [{lat, lng}], metadata: { distance, duration, trafficDelay } }
     */
    async calculateRoute(origin, destination) {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const path = this.generateMockPath(origin, destination);

        // Mock metadata
        const distanceKm = this.calculateDistance(origin, destination);
        const baseTimeMins = distanceKm * 2; // Assume 30km/h avg speed
        const trafficDelay = Math.floor(Math.random() * 15); // 0-15 mins delay avoided

        return {
            path,
            metadata: {
                distance: `${distanceKm.toFixed(1)} km`,
                duration: `${Math.round(baseTimeMins)} mins`,
                trafficDelayAvoided: `${trafficDelay} mins`,
                congestionLevel: trafficDelay > 10 ? 'High' : 'Moderate'
            }
        };
    },

    // Generates a slightly curved path to simulate following roads instead of a straight line
    generateMockPath(start, end) {
        const points = [start];
        const steps = 10;

        for (let i = 1; i < steps; i++) {
            const ratio = i / steps;
            // Linear interpolation
            let lat = start.lat + (end.lat - start.lat) * ratio;
            let lng = start.lng + (end.lng - start.lng) * ratio;

            // Add "noise" to simulate road turns, dependent on position to be deterministic-ish
            const noiseFactor = 0.02;
            lat += Math.sin(ratio * Math.PI) * noiseFactor * (Math.random() > 0.5 ? 1 : -1);
            lng += Math.cos(ratio * Math.PI) * noiseFactor * (Math.random() > 0.5 ? 1 : -1);

            points.push({ lat, lng });
        }

        points.push(end);
        return points;
    },

    calculateDistance(p1, p2) {
        // Haversine formula approximation
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(p2.lat - p1.lat);
        const dLon = this.deg2rad(p2.lng - p1.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(p1.lat)) * Math.cos(this.deg2rad(p2.lat)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    },

    deg2rad(deg) {
        return deg * (Math.PI / 180);
    }
};

module.exports = GisService;
