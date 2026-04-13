import React from 'react';
import MovieCard from './MovieCard';

const MoviesSection = ({ movies, onBook }) => {

    if (movies.length === 0) {
        return (
            <section className="py-20 px-6 max-w-7xl mx-auto text-center">
                <div className="glass-panel p-10 rounded-2xl">
                    <p className="text-gray-500 text-lg">No movies found matching your search.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h2 className="text-4xl font-bold text-gray-900 mb-2">Now Showing</h2>
                    <p className="text-gray-500">Book tickets for the hottest movies in town.</p>
                </div>
                <button className="text-primary font-bold hover:underline">View All Movies →</button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-8">
                {movies.map(movie => (
                    <MovieCard key={movie.id} movie={movie} onBook={onBook} />
                ))}
            </div>
        </section>
    );
};

export default MoviesSection;
