import React, { useState } from 'react';
import { Calendar, MapPin, Clock, Bus, Phone, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';
import jsPDF from "jspdf";
import "jspdf-autotable"; 


export default function MyBookings() {
  const { bookings, cancelBooking } = useBooking();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past' | 'cancelled'>('all');
  const [showCancelDialog, setShowCancelDialog] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
          <p className="text-gray-600 mb-4">Please log in to view your bookings</p>
        </div>
      </div>
    );
  }

  const userBookings = bookings.filter(booking => 
    booking.passengerEmail === user.email
  );

  const today = new Date().toISOString().split('T')[0];
  
  const filteredBookings = userBookings.filter(booking => {
    switch (filter) {
      case 'upcoming':
        return booking.date >= today && booking.status === 'confirmed';
      case 'past':
        return booking.date < today;
      case 'cancelled':
        return booking.status === 'cancelled';
      default:
        return true;
    }
  });

  const handleCancelBooking = (bookingId: string) => {
    cancelBooking(bookingId);
    setShowCancelDialog(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <X className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const handleDownloadTicket = (booking: any) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("Bus Ticket", 105, 20, { align: "center" });

  // Booking details
  doc.setFontSize(12);
  doc.text(`Booking ID: ${booking.id}`, 20, 40);
  doc.text(`Passenger: ${booking.passengerName}`, 20, 50);
  doc.text(`Email: ${booking.passengerEmail}`, 20, 60);
  doc.text(`Phone: ${booking.passengerPhone}`, 20, 70);

  doc.text(`From: ${booking.source}`, 20, 90);
  doc.text(`To: ${booking.destination}`, 20, 100);
  doc.text(`Date: ${new Date(booking.date).toLocaleDateString()}`, 20, 110);
  doc.text(`Time: ${booking.departureTime} - ${booking.arrivalTime}`, 20, 120);

  doc.text(`Bus: ${booking.busName}`, 20, 140);
  doc.text(`Operator: ${booking.operator}`, 20, 150);

  doc.text(`Seats: ${booking.selectedSeats.join(", ")}`, 20, 170);
  doc.text(`Amount Paid: ₹${booking.totalAmount.toLocaleString()}`, 20, 180);

  // Footer
  doc.setFontSize(10);
  doc.text("Please carry a valid ID proof during your journey.", 20, 200);
  doc.text("Arrive at the boarding point 15 minutes before departure.", 20, 210);

  // Save file
  doc.save(`ticket_${booking.id}.pdf`);
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const canCancelBooking = (booking: any) => {
    if (booking.status !== 'confirmed') return false;
    
    const bookingDateTime = new Date(`${booking.date}T${booking.departureTime}`);
    const now = new Date();
    const timeDifference = bookingDateTime.getTime() - now.getTime();
    const hoursUntilDeparture = timeDifference / (1000 * 3600);
    
    return hoursUntilDeparture > 2; // Can cancel if more than 2 hours before departure
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
          <p className="text-gray-600">Manage all your bus bookings in one place</p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All Bookings' },
              { key: 'upcoming', label: 'Upcoming' },
              { key: 'past', label: 'Past' },
              { key: 'cancelled', label: 'Cancelled' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <Bus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No Bookings Found</h2>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? "You haven't made any bookings yet" 
                : `No ${filter} bookings found`}
            </p>
            <button
              onClick={() => window.location.href = '/search'}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Book Your First Trip
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredBookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-200">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-6">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{booking.busName}</h3>
                          <p className="text-gray-600">{booking.operator}</p>
                        </div>
                        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          <span className="capitalize">{booking.status}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-800">{booking.source}</p>
                            <p className="text-sm text-gray-600">From</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-800">{booking.destination}</p>
                            <p className="text-sm text-gray-600">To</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Calendar className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-800">
                              {new Date(booking.date).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600">Date</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Clock className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-800">
                              {booking.departureTime} - {booking.arrivalTime}
                            </p>
                            <p className="text-sm text-gray-600">Time</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Booking ID:</span> {booking.id}
                        </div>
                        <div>
                          <span className="font-medium">Seats:</span> {booking.selectedSeats.join(', ')}
                        </div>
                        <div>
                          <span className="font-medium">Booked on:</span> {new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div className="lg:ml-6 mt-4 lg:mt-0 text-center lg:text-right">
                      <div className="mb-4">
                        <p className="text-2xl font-bold text-gray-800">₹{booking.totalAmount.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">{booking.selectedSeats.length} seat(s)</p>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        {canCancelBooking(booking) && (
                          <button
                            onClick={() => setShowCancelDialog(booking.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                          >
                            Cancel Booking
                          </button>
                        )}
                        <button onClick={() => handleDownloadTicket(booking)} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                          Download Ticket
                        </button>
                      </div>
                    </div>
                  </div>

                  {booking.status === 'cancelled' && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <span className="text-red-800 font-medium">This booking has been cancelled</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Booking Dialog */}
        {showCancelDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
              <div className="text-center">
                <AlertTriangle className="h-16 w-16 text-red-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Cancel Booking</h2>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to cancel this booking? This action cannot be undone.
                </p>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setShowCancelDialog(null)}
                    className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Keep Booking
                  </button>
                  <button
                    onClick={() => handleCancelBooking(showCancelDialog)}
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}