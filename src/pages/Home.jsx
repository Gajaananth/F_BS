import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import TheatreList from '../components/TheatreList';
import HeroSection from '../components/HeroSection';
import MoviesSection from '../components/MoviesSection';
import UpcomingMoviesSection from '../components/UpcomingMoviesSection';
import TicketSelectionModal from '../components/TicketSelectionModal';

const Home = () => {
    const navigate = useNavigate();
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [district, setDistrict] = useState('');

    // Booking Modal State
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Mock Movies Data (Lifted Up)
    const allMovies = [
        { id: 1, title: 'Inception', genre: 'Sci-Fi', rating: 4.8, duration: '2h 28m', image: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg' },
        { id: 2, title: 'Interstellar', genre: 'Adventure', rating: 4.9, duration: '2h 49m', image: 'https://image.tmdb.org/t/p/w500/gEU2QniL6E8ahDaNBADBzOLDFrJ.jpg' },
        { id: 3, title: 'The Dark Knight', genre: 'Action', rating: 5.0, duration: '2h 32m', image: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg' },
        { id: 4, title: 'Avengers: Endgame', genre: 'Action', rating: 4.7, duration: '3h 1m', image: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg' },
        { id: 5, title: 'Spider-Man', genre: 'Action', rating: 4.6, duration: '2h 13m', image: 'https://image.tmdb.org/t/p/w500/gh4cZbhZxyTbgxQPxD0dOudNPTn.jpg' },
        { id: 6, title: 'Dune', genre: 'Sci-Fi', rating: 4.5, duration: '2h 35m', image: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg' },
        { id: 7, title: 'Joker', genre: 'Drama', rating: 4.4, duration: '2h 2m', image: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg' },
        { id: 8, title: 'Parasite', genre: 'Thriller', rating: 4.6, duration: '2h 12m', image: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg' },
    ];

    useEffect(() => {
        const fetchTheatres = async () => {
            try {
                const res = await api.get('/theatres/public');
                setTheatres(res.data.theatres || []);
            } catch (error) {
                console.error("Failed to fetch theatres:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTheatres();
    }, []);

    // Filter Logic
    const filteredMovies = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredTheatres = theatres.filter(theatre => {
        const matchesSearch = theatre.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (theatre.location && theatre.location.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesDistrict = district ? (theatre.location && theatre.location.toLowerCase().includes(district.toLowerCase())) : true;
        return matchesSearch && matchesDistrict;
    });

    // Handle Book Now Click
    const handleBookClick = (movie) => {
        setSelectedMovie(movie);
        setIsModalOpen(true);
    };

    // Handle Confirm Ticket Count
    const handleConfirmBooking = (count) => {
        setIsModalOpen(false);
        // Navigate to booking page with movie/screen details
        // Since we don't have a direct "Movie -> Screen" link in this mock yet, 
        // We'll navigate to a generic booking or just the first available screen of a theatre (mock behavior).
        // For strictly following requirements: "Book Now -> Seat Selection"
        // We will assume a default screen for the mock ID.
        if (selectedMovie) {
            navigate(`/booking/mock-screen-${selectedMovie.id}?tickets=${count}&movie=${encodeURIComponent(selectedMovie.title)}`);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            {/* Hero with Search Props */}
            <HeroSection
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                district={district}
                setDistrict={setDistrict}
            />

            {/* Movies Section with Filtered Data and Booking Handler */}
            <MoviesSection
                movies={filteredMovies}
                onBook={handleBookClick}
            />

            <UpcomingMoviesSection />

            {/* Theatre Grid Section */}
            <div className="pb-12 px-6 max-w-7xl mx-auto">
                <div className="mb-8 mt-12">
                    <h2 className="text-3xl font-bold text-gray-900">Partner Theatres</h2>
                    <p className="text-gray-500">Explore cinemas near you. {district && `Showing results in ${district}`}</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <TheatreList theatres={filteredTheatres} />
                )}
            </div>

            {/* Ticket Selection Modal */}
            <TicketSelectionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleConfirmBooking}
                movieTitle={selectedMovie?.title}
            />
        </div>
    );
};

export default Home;
