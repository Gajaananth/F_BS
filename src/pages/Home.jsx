import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import Navbar from '../components/Navbar';
import TheatreList from '../components/TheatreList';
import HeroSection from '../components/HeroSection';
import MoviesSection from '../components/MoviesSection';
import UpcomingMoviesSection from '../components/UpcomingMoviesSection';
import Footer from '../components/Footer';
import AboutUs from '../components/AboutUs';
import PartnerRequestForm from '../components/PartnerRequestForm';
import AuthModal from '../components/AuthModal';

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setSelectedMovie } = useBooking();
    const [theatres, setTheatres] = useState([]);
    const [movies, setMovies] = useState([]);
    const [upcomingMovies, setUpcomingMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPartnerFormOpen, setIsPartnerFormOpen] = useState(false);
    const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [theatresRes, moviesRes, upcomingRes] = await Promise.all([
                    api.get('/theatres/public'),
                    api.get('/movies'),
                    api.get('/movies/upcoming')
                ]);
                setTheatres(theatresRes.data.theatres || []);
                setMovies(moviesRes.data.movies || []);
                setUpcomingMovies(upcomingRes?.data?.movies || []);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const hash = location.hash;
        if (hash) {
            const id = hash.replace('#', '');
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        } else {
            // Smooth scroll to top when hash is empty (for 'Home' link)
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [location.hash, movies, theatres]);

    const handleBookClick = (movie) => {
        if (!movie || !movie.id) {
            console.error("Cannot book: Invalid movie data", movie);
            return;
        }
        setSelectedMovie(movie.title);
        navigate(`/movie/${movie.id}`);
    };


    return (
        <div className="min-h-screen">
            <Navbar
                onPartnerRequest={() => setIsPartnerFormOpen(true)}
                onAuthRequest={(mode) => setAuthModal({ isOpen: true, mode })}
            />

            {/* Hero with Search Props */}
            <HeroSection />

            {/* 1. Movies Section */}
            <div id="movies" className="scroll-mt-24">
                <MoviesSection
                    movies={movies}
                    onBook={handleBookClick}
                />
            </div>

            {/* 2. Theatre Grid Section */}
            <div id="theatres" className="scroll-mt-24 pb-12 px-6 max-w-7xl mx-auto border-t border-gray-100">
                <div className="mb-8 mt-12">
                    <h2 className="text-3xl font-bold text-gray-900">Partner Theatres</h2>
                    <p className="text-gray-500">Explore cinemas near you.</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <TheatreList theatres={theatres} />
                )}
            </div>

            {/* 3. Upcoming Movies Section */}
            <div id="upcoming" className="scroll-mt-24">
                <UpcomingMoviesSection movies={upcomingMovies} />
            </div>

            {/* 4. Partner with Us CTA - Restored and Enhanced */}
            <section className="py-24 bg-white relative overflow-hidden border-t border-gray-50">
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="bg-gray-900 rounded-[48px] p-8 md:p-20 overflow-hidden relative group">
                        {/* Background Effects */}
                        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/10 blur-[120px] -z-0 group-hover:bg-primary/20 transition-colors duration-700"></div>

                        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
                            <div className="text-left max-w-2xl">
                                <span className="text-primary font-black uppercase tracking-[0.3em] text-xs mb-6 block">Theater Partnership</span>
                                <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-[1.1]">
                                    List Your <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">Cinemas</span>
                                </h2>
                                <p className="text-gray-400 text-lg mb-10 leading-relaxed font-medium">
                                    Join our network of premium cinemas. Manage bookings effortlessly and grow your audience with Sri Lanka's most advanced ticketing platform.
                                </p>

                                <button
                                    onClick={() => setIsPartnerFormOpen(true)}
                                    className="group flex items-center gap-4 px-10 py-5 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black shadow-2xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 text-lg"
                                >
                                    Partner Request
                                    <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
                                </button>
                            </div>

                            <div className="relative">
                                <div className="w-64 h-64 md:w-80 md:h-80 bg-gradient-to-tr from-white/5 to-white/10 rounded-[40px] flex items-center justify-center backdrop-blur-3xl border border-white/10 group-hover:rotate-3 transition-all duration-700">
                                    <span className="text-9xl transform group-hover:scale-110 transition-transform duration-700">🏢</span>
                                </div>
                                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary rounded-3xl flex items-center justify-center text-5xl shadow-2xl group-hover:-rotate-6 transition-all duration-700 delay-75">
                                    🍿
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. About Us Section */}
            <AboutUs />

            {/* 6. Footer */}
            <Footer />

            {/* Partner Request Form Overlay */}
            <PartnerRequestForm
                isOpen={isPartnerFormOpen}
                onClose={() => setIsPartnerFormOpen(false)}
            />

            <AuthModal
                isOpen={authModal.isOpen}
                initialMode={authModal.mode}
                onClose={() => setAuthModal({ ...authModal, isOpen: false })}
            />
        </div>
    );
};


export default Home;
