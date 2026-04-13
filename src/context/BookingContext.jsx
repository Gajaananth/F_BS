import React, { createContext, useContext, useState, useEffect } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedTheatre, setSelectedTheatre] = useState('');
    const [selectedMovie, setSelectedMovie] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');

    // Clear downstream selections when upstream changes
    useEffect(() => {
        // When City changes, we MUST clear Theatre because it's city-specific
        setSelectedTheatre('');
        // We DON'T clear Movie because a user might have picked a movie first then picked a city
        setSelectedDate('');
        setSelectedTime('');
    }, [selectedCity]);

    useEffect(() => {
        // When Theatre changes, clear specific show data
        setSelectedDate('');
        setSelectedTime('');
    }, [selectedTheatre]);

    useEffect(() => {
        setSelectedTime('');
    }, [selectedDate]);

    const value = {
        selectedCity, setSelectedCity,
        selectedTheatre, setSelectedTheatre,
        selectedMovie, setSelectedMovie,
        selectedDate, setSelectedDate,
        selectedTime, setSelectedTime
    };

    return (
        <BookingContext.Provider value={value}>
            {children}
        </BookingContext.Provider>
    );
};

export const useBooking = () => {
    const context = useContext(BookingContext);
    if (!context) {
        throw new Error('useBooking must be used within a BookingProvider');
    }
    return context;
};
