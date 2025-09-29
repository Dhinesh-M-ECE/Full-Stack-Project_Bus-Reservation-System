import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User, Users } from 'lucide-react';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';

interface Seat {
  id: string;
  number: string;
  type: 'single' | 'double';
  status: 'available' | 'booked' | 'selected';
  price: number;
}

export default function SeatSelection() {
  const navigate = useNavigate();
  const { busId } = useParams();
  const { setCurrentBooking } = useBooking();
  const { user } = useAuth();
  const [selectedBus, setSelectedBus] = useState<any>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    // Get selected bus from localStorage
    const bus = JSON.parse(localStorage.getItem('selectedBus') || '{}');
    setSelectedBus(bus);

    // Generate seat layout
    generateSeatLayout(bus.totalSeats || 40, bus.price || 1000);
  }, []);

  const generateSeatLayout = (totalSeats: number, basePrice: number) => {
    const newSeats: Seat[] = [];
    const bookedSeats = Math.floor(Math.random() * 10) + 5; // Random booked seats
    const bookedSeatNumbers = new Set<number>();
    
    // Randomly select some seats as booked
    while (bookedSeatNumbers.size < bookedSeats) {
      bookedSeatNumbers.add(Math.floor(Math.random() * totalSeats) + 1);
    }

    for (let i = 1; i <= totalSeats; i++) {
      const seatNumber = i.toString().padStart(2, '0');
      const isWindow = i % 4 === 1 || i % 4 === 0;
      const priceMultiplier = isWindow ? 1.2 : 1;
      
      newSeats.push({
        id: seatNumber,
        number: seatNumber,
        type: i % 2 === 0 ? 'double' : 'single',
        status: bookedSeatNumbers.has(i) ? 'booked' : 'available',
        price: Math.round(basePrice * priceMultiplier)
      });
    }
    
    setSeats(newSeats);
  };

  const handleSeatClick = (seatId: string) => {
    const seat = seats.find(s => s.id === seatId);
    if (!seat || seat.status === 'booked') return;

    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(prev => prev.filter(id => id !== seatId));
      setSeats(prev => prev.map(s => 
        s.id === seatId ? { ...s, status: 'available' } : s
      ));
    } else {
      if (selectedSeats.length < 6) { // Max 6 seats per booking
        setSelectedSeats(prev => [...prev, seatId]);
        setSeats(prev => prev.map(s => 
          s.id === seatId ? { ...s, status: 'selected' } : s
        ));
      }
    }
  };

  const getSeatColor = (seat: Seat) => {
    switch (seat.status) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200';
      case 'selected':
        return 'bg-blue-500 text-white border-blue-600';
      case 'booked':
        return 'bg-red-100 text-red-800 border-red-300 cursor-not-allowed';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTotalAmount = () => {
    return selectedSeats.reduce((total, seatId) => {
      const seat = seats.find(s => s.id === seatId);
      return total + (seat?.price || 0);
    }, 0);
  };

  const handleProceedToBooking = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }

    const bookingData = {
      busId: selectedBus.id,
      busName: selectedBus.name,
      operator: selectedBus.operator,
      source: selectedBus.source,
      destination: selectedBus.destination,
      date: selectedBus.date,
      departureTime: selectedBus.departureTime,
      arrivalTime: selectedBus.arrivalTime,
      selectedSeats,
      totalAmount: getTotalAmount(),
      status: 'confirmed' as const,
      passengerName: user?.name || '',
      passengerPhone: user?.phone || '',
      passengerEmail: user?.email || ''
    };

    setCurrentBooking(bookingData);
    navigate('/booking-confirmation');
  };

  if (!selectedBus) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Bus information not found</p>
          <button
            onClick={() => navigate('/search')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/search')}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Search</span>
          </button>
          
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Select Your Seats</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Bus:</span>
                <p className="text-gray-900">{selectedBus.name}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Route:</span>
                <p className="text-gray-900">{selectedBus.source} → {selectedBus.destination}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Date:</span>
                <p className="text-gray-900">{selectedBus.date}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Time:</span>
                <p className="text-gray-900">{selectedBus.departureTime} - {selectedBus.arrivalTime}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seat Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Choose Your Seats</h2>
                  <div className="text-sm text-gray-600">
                    Driver's Seat →
                  </div>
                </div>
                
                {/* Legend */}
                <div className="flex flex-wrap gap-4 mb-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-500 border border-blue-600 rounded"></div>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                    <span>Booked</span>
                  </div>
                </div>
              </div>

              {/* Seat Layout */}
              <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {seats.map((seat, index) => (
                  <React.Fragment key={seat.id}>
                    <button
                      onClick={() => handleSeatClick(seat.id)}
                      className={`
                        relative w-12 h-12 rounded-lg border-2 transition-all duration-200 transform hover:scale-105
                        ${getSeatColor(seat)}
                        ${seat.status === 'booked' ? 'cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      disabled={seat.status === 'booked'}
                      title={`Seat ${seat.number} - ₹${seat.price}`}
                    >
                      <span className="text-xs font-medium">{seat.number}</span>
                      {seat.status === 'selected' && (
                        <User className="absolute inset-0 m-auto h-4 w-4" />
                      )}
                    </button>
                    
                    {/* Add aisle space after every 2 seats */}
                    {(index + 1) % 2 === 0 && (index + 1) % 4 !== 0 && (
                      <div className="w-4"></div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Booking Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Selected Seats:</span>
                  <span className="font-medium">
                    {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Number of Seats:</span>
                  <span className="font-medium">{selectedSeats.length}</span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total Amount:</span>
                    <span className="text-blue-600">₹{getTotalAmount().toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-800 mb-3">Selected Seat Details:</h3>
                  <div className="space-y-2 text-sm">
                    {selectedSeats.map(seatId => {
                      const seat = seats.find(s => s.id === seatId);
                      return (
                        <div key={seatId} className="flex justify-between">
                          <span>Seat {seatId}:</span>
                          <span>₹{seat?.price}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={handleProceedToBooking}
                disabled={selectedSeats.length === 0}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Users className="h-5 w-5" />
                <span>Proceed to Book</span>
              </button>

              <p className="text-xs text-gray-500 mt-4 text-center">
                Maximum 6 seats can be selected per booking
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}