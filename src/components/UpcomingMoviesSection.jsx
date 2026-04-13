import React from 'react';
import UpcomingMovieCard from './UpcomingMovieCard';

const UpcomingMoviesSection = ({ movies = [] }) => {
    return (
        <section className="py-20 px-6 max-w-7xl mx-auto border-t border-gray-100">
            <div className="flex justify-between items-end mb-12">
                <div>
                    <span className="text-primary font-black uppercase tracking-[0.2em] text-sm mb-3 block">Future Releases</span>
                    <h2 className="text-4xl font-black text-gray-900 leading-tight">Coming Soon</h2>
                </div>
                <button className="hidden sm:block text-gray-400 font-bold hover:text-primary transition-colors">See All Expecting →</button>
            </div>

            {/* Responsive Container: Grid on all sizes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-8">
                {movies.length > 0 ? (
                    movies.map(movie => (
                        <div key={movie.id} className="min-w-0">
                            <UpcomingMovieCard movie={movie} />
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                        <p className="text-gray-400 font-medium">New blockbusters are on their way. Stay tuned!</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default UpcomingMoviesSection;
