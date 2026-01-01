/**
 * Utility to generate mock seat maps for different theater types.
 */

export const generateMegaPalace = () => {
    // 1500 Seats: Balcony (500) + Stalls (1000)
    // Structure: { sections: [...] }

    const sections = [];

    // Section 1: Balcony (20 rows x 25 seats)
    const balconyRows = [];
    for (let r = 0; r < 20; r++) {
        const rowSeats = [];
        const rowLabel = `B${r + 1}`;
        for (let s = 1; s <= 25; s++) {
            rowSeats.push({ number: s, status: 'available', price: 500, type: 'Balcony' });
        }
        balconyRows.push({ rowNumber: rowLabel, seats: rowSeats });
    }
    sections.push({ name: 'Balcony', type: 'standard', rows: balconyRows });

    // Section 2: Stalls (30 rows x 35 seats approx)
    const stallRows = [];
    for (let r = 0; r < 30; r++) {
        const rowSeats = [];
        const rowLabel = `S${r + 1}`;
        for (let s = 1; s <= 34; s++) { // 34 * 30 ~ 1000
            // Randomly block some seats
            const status = Math.random() > 0.95 ? 'blocked' : Math.random() > 0.8 ? 'booked' : 'available';
            rowSeats.push({ number: s, status, price: 300, type: 'Stalls' });
        }
        stallRows.push({ rowNumber: rowLabel, seats: rowSeats });
    }
    sections.push({ name: 'Stalls', type: 'standard', rows: stallRows });

    return { sections };
};

export const generatePremiumMultiplex = () => {
    // <500 Seats: Platinum, Gold, Silver
    const sections = [];

    // Platinum (2 Rows)
    const platRows = [];
    for (let r = 0; r < 2; r++) {
        const seats = [];
        for (let s = 1; s <= 10; s++) seats.push({ number: s, status: 'available', price: 1500, type: 'Platinum' });
        platRows.push({ rowNumber: `P${r + 1}`, seats });
    }
    sections.push({ name: 'Platinum', type: 'standard', rows: platRows });

    // Gold (5 Rows)
    const goldRows = [];
    for (let r = 0; r < 5; r++) {
        const seats = [];
        for (let s = 1; s <= 15; s++) seats.push({ number: s, status: 'available', price: 1000, type: 'Gold' });
        goldRows.push({ rowNumber: `G${r + 1}`, seats });
    }
    sections.push({ name: 'Gold', type: 'standard', rows: goldRows });

    // Silver (10 Rows)
    const silverRows = [];
    for (let r = 0; r < 10; r++) {
        const seats = [];
        for (let s = 1; s <= 20; s++) seats.push({ number: s, status: 'available', price: 800, type: 'Silver' });
        silverRows.push({ rowNumber: `S${r + 1}`, seats });
    }
    sections.push({ name: 'Silver', type: 'standard', rows: silverRows });

    return { sections };
};

export const generateIMAX = () => {
    // Fan-shaped rows. We simply denote type="curved" and the frontend handles the visual curve.
    // Single large section
    const rows = [];
    // 15 rows, increasing size
    for (let r = 0; r < 15; r++) {
        const seats = [];
        const seatCount = 20 + r * 2; // Rows get wider
        for (let s = 1; s <= seatCount; s++) {
            seats.push({ number: s, status: 'available', price: 1200, type: 'IMAX' });
        }
        rows.push({ rowNumber: `R${r + 1}`, seats });
    }

    return { sections: [{ name: 'IMAX Hall', type: 'curved', rows }] };
};

export const generateVillage = () => {
    // Simple 20x15 grid
    const rows = [];
    for (let r = 0; r < 20; r++) {
        const seats = [];
        for (let s = 1; s <= 15; s++) {
            // ODC style
            seats.push({ number: s, status: 'available', price: 150, type: 'ODC' });
        }
        rows.push({ rowNumber: `${r + 1}`, seats });
    }
    return { sections: [{ name: 'Main Hall', type: 'standard', rows }] };
};

export const getMockSeatMapByScreenName = (screenName) => {
    const lower = screenName.toLowerCase();
    if (lower.includes('mega') || lower.includes('palace')) return generateMegaPalace();
    if (lower.includes('imax')) return generateIMAX();
    if (lower.includes('village') || lower.includes('small')) return generateVillage();
    // Default to Multiplex
    return generatePremiumMultiplex();
};
