import React from 'react';

// Hard Totals Grid (Player 8-17+ vs Dealer 2-A)
const Heatmap = () => {
    // Load local history
    const history = JSON.parse(localStorage.getItem('suite21_decisions') || '[]');

    // Aggregation
    // Key: "P{Total}:D{DealerVal}" -> { correct: 0, total: 0 }
    const grid = {};

    history.forEach(h => {
        // Filter: Hard totals only for simplicity of this view
        if (!h.s && h.p >= 8 && h.p <= 20) {
            const key = `${h.p}-${h.d}`;
            if (!grid[key]) grid[key] = { c: 0, t: 0 };
            grid[key].t++;
            if (h.correct) grid[key].c++;
        }
    });

    const getCellColor = (p, d) => {
        const key = `${p}-${d}`;
        const data = grid[key];
        if (!data) return '#222'; // No data
        const rate = data.c / data.t;
        if (rate >= 0.9) return '#10B981'; // Green
        if (rate >= 0.5) return '#F59E0B'; // Yellow
        return '#EF4444'; // Red
    };

    const dealerCols = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const playerRows = [17, 16, 15, 14, 13, 12, 11, 10, 9, 8]; // Descending

    return (
        <div style={{ marginTop: 30 }}>
            <h3 style={{ borderBottom: '1px solid #333', paddingBottom: 10, color: '#888' }}>LEAK FINDER (Hard Totals)</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '30px repeat(10, 1fr)', gap: 2, fontSize: '0.7rem' }}>
                {/* Header Row */}
                <div></div>
                {dealerCols.map(d => (
                    <div key={d} style={{ textAlign: 'center', color: '#666' }}>{d === 11 ? 'A' : d}</div>
                ))}

                {/* Rows */}
                {playerRows.map(p => (
                    <React.Fragment key={p}>
                        <div style={{ color: '#666', lineHeight: '25px' }}>{p}</div>
                        {dealerCols.map(d => (
                            <div
                                key={d}
                                style={{
                                    height: 25,
                                    backgroundColor: getCellColor(p, d),
                                    borderRadius: 2
                                }}
                                title={`Player ${p} vs Dealer ${d}`}
                            />
                        ))}
                    </React.Fragment>
                ))}
            </div>
            <div style={{ marginTop: 10, fontSize: '0.7rem', color: '#666' }}>
                Green = Perfect • Red = High Error Rate • Grey = No Data
            </div>
        </div>
    );
};

export default Heatmap;
