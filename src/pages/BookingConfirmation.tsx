import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Download, Calendar, MapPin, Clock, User, Phone, Mail, Bus } from 'lucide-react';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const { currentBooking, addBooking } = useBooking();
  const { user } = useAuth();
  const [bookingId, setBookingId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const [isConfirmed, setIsConfirmed] = useState(false);

useEffect(() => {
  if (!currentBooking || !user || isConfirmed) return;

  const confirmBooking = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const id = addBooking(currentBooking);
    setBookingId(id);
    setIsLoading(false);
    setIsConfirmed(true);  // prevent duplicates
  };

  confirmBooking();
}, [currentBooking, user, addBooking]);


  const handleDownloadTicket = () => {
    // In a real app, this would generate and download a PDF ticket
    alert('Ticket download feature will be implemented with PDF generation');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Confirming Your Booking</h2>
          <p className="text-gray-600">Please wait while we process your booking...</p>
        </div>
      </div>
    );
  }

  if (!currentBooking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
          <p className="text-gray-600 mb-4">No booking information found</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600 text-lg mb-4">
            Your bus ticket has been successfully booked
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 font-medium">
              Booking ID: <span className="font-bold text-blue-900">{bookingId}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Details */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Bus className="h-6 w-6 mr-2 text-blue-600" />
              Journey Details
            </h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between py-4 border-b">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-800">From</p>
                    <p className="text-gray-600">{currentBooking.source}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800">{currentBooking.departureTime}</p>
                  <p className="text-sm text-gray-600">{currentBooking.date}</p>
                </div>
              </div>

              <div className="flex items-center justify-between py-4 border-b">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-800">To</p>
                    <p className="text-gray-600">{currentBooking.destination}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800">{currentBooking.arrivalTime}</p>
                  <p className="text-sm text-gray-600">{currentBooking.date}</p>
                </div>
              </div>

              <div className="py-4 border-b">
                <div className="flex items-center space-x-3 mb-2">
                  <Bus className="h-5 w-5 text-gray-400" />
                  <p className="font-medium text-gray-800">Bus Information</p>
                </div>
                <p className="text-gray-600 ml-8">{currentBooking.busName}</p>
                <p className="text-sm text-gray-500 ml-8">{currentBooking.operator}</p>
              </div>

              <div className="py-4 border-b">
                <p className="font-medium text-gray-800 mb-2">Selected Seats</p>
                <div className="flex flex-wrap gap-2 ml-0">
                  {currentBooking.selectedSeats.map((seat) => (
                    <span key={seat} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {seat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-4">
                <div className="flex justify-between items-center">
                  <p className="text-xl font-semibold text-gray-800">Total Amount</p>
                  <p className="text-2xl font-bold text-blue-600">₹{currentBooking.totalAmount.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Details */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <User className="h-6 w-6 mr-2 text-blue-600" />
                Passenger Details
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-800">Name</p>
                    <p className="text-gray-600">{currentBooking.passengerName}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-800">Phone</p>
                    <p className="text-gray-600">{currentBooking.passengerPhone}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-800">Email</p>
                    <p className="text-gray-600">{currentBooking.passengerEmail}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">What's Next?</h2>
              
              <div className="space-y-4">
                <button
                  onClick={handleDownloadTicket}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="h-5 w-5" />
                  <span>Download Ticket</span>
                </button>
                
                <button
                  onClick={() => navigate('/my-bookings')}
                  className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  View My Bookings
                </button>
                
                <button
                  onClick={() => navigate('/')}
                  className="w-full text-blue-600 py-3 px-6 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  Book Another Trip
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 mt-8">
          <h3 className="font-semibold text-yellow-800 mb-3">Important Information:</h3>
          <ul className="text-yellow-700 text-sm space-y-1">
            <li>• Please carry a valid ID proof during your journey</li>
            <li>• Arrive at the boarding point 15 minutes before departure</li>
            <li>• Download and save your ticket for easy access</li>
            <li>• Cancellation allowed up to 2 hours before departure</li>
          </ul>
        </div>
      </div>
    </div>
  );
}