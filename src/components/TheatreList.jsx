import React from 'react';
import TheatreCard from './TheatreCard';

const TheatreList = ({ theatres }) => {
    if (!theatres || theatres.length === 0) {
        return (
            <div className="text-center text-gray-500 py-10 glass-panel rounded-2xl">
                <p className="text-xl">No partner theatres available yet.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
            {theatres.map((theatre) => (
                <TheatreCard key={theatre.id} theatre={theatre} />
            ))}
        </div>
    );
};

export default TheatreList;
