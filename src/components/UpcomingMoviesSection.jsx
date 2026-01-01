import React from 'react';
import UpcomingMovieCard from './UpcomingMovieCard';

const UpcomingMoviesSection = () => {
    // Mock Data for Upcoming Movies
    const upcomingMovies = [
        { id: 101, title: 'Avatar: Fire and Ash', releaseDate: 'Dec 2025', image: 'https://image.tmdb.org/t/p/w500/t6HIqrKwXyO2HXBVNFnsRE10qEu.jpg' },
        { id: 102, title: 'Superman: Legacy', releaseDate: 'July 2025', image: 'https://image.tmdb.org/t/p/w500/zX254d3XF00a84n1QO78X5gCVSl.jpg' },
        { id: 103, title: 'The Batman Part II', releaseDate: 'Oct 2026', image: 'https://image.tmdb.org/t/p/w500/c9k4b8V5g5a8a1n3b7c9d9e5f5.jpg' },
        { id: 104, title: 'Avengers: Secret Wars', releaseDate: 'May 2027', image: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg' }
    ];

    return (
        <section className="py-12 px-6 max-w-7xl mx-auto border-t border-gray-100">
            <div className="flex justify-between items-end mb-10">
                <div>
                    <span className="text-primary font-bold text-sm uppercase tracking-wider">Future Releases</span>
                    <h2 className="text-3xl font-bold text-gray-900 mt-1">Coming Soon</h2>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {upcomingMovies.map(movie => (
                    <UpcomingMovieCard key={movie.id} movie={movie} />
                ))}
            </div>
        </section>
    );
};

export default UpcomingMoviesSection;
