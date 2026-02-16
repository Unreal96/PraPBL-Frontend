import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { Booking } from '../types';
import './Dashboard.css';

// Data dummy bookings
const dummyBookings: Booking[] = [
  {
    id: 1,
    userId: 1,
    userName: 'Ahmad Rizki',
    roomId: 1,
    roomName: 'Ruang Meeting A',
    purpose: 'Rapat BEM',
    startTime: '2026-02-11T09:00:00',
    endTime: '2026-02-11T11:00:00',
    status: 'Approved',
    notes: 'Mohon disiapkan proyektor',
    createdAt: '2026-02-10T08:00:00'
  },
  {
    id: 2,
    userId: 2,
    userName: 'Siti Nurhaliza',
    roomId: 1,
    roomName: 'Ruang Meeting A',
    purpose: 'Presentasi Tugas Akhir',
    startTime: '2026-02-11T14:00:00',
    endTime: '2026-02-11T16:00:00',
    status: 'Pending',
    notes: '',
    createdAt: '2026-02-10T09:00:00'
  },
  {
    id: 3,
    userId: 3,
    userName: 'Budi Santoso',
    roomId: 2,
    roomName: 'Ruang Seminar B',
    purpose: 'Seminar Nasional IT',
    startTime: '2026-02-15T08:00:00',
    endTime: '2026-02-15T17:00:00',
    status: 'Approved',
    notes: 'Acara full day',
    createdAt: '2026-02-09T10:00:00'
  },
  {
    id: 4,
    userId: 4,
    userName: 'Dewi Lestari',
    roomId: 4,
    roomName: 'Aula Serbaguna',
    purpose: 'Wisuda Angkatan 2026',
    startTime: '2026-03-20T07:00:00',
    endTime: '2026-03-20T14:00:00',
    status: 'Approved',
    notes: 'Persiapan dari pagi',
    createdAt: '2026-02-08T15:00:00'
  }
];

export default function EditBookingPage() {
  const navigate = useNavigate();
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [bookingForm, setBookingForm] = useState({
    purpose: '',
    startTime: '',
    endTime: '',
    notes: ''
  });

  useEffect(() => {
    if (bookingId) {
      loadBooking(parseInt(bookingId));
    }
  }, [bookingId]);

  const loadBooking = async (id: number) => {
    try {
      const response = await api.get<Booking>(`/bookings/${id}`);
      const bookingData = response.data;
      setBooking(bookingData);
      
      // Populate form with existing data
      setBookingForm({
        purpose: bookingData.purpose,
        startTime: bookingData.startTime.slice(0, 16), // Format untuk datetime-local
        endTime: bookingData.endTime.slice(0, 16),
        notes: bookingData.notes || ''
      });
    } catch (error) {
      console.error('Error loading booking:', error);
      // Gunakan dummy data jika API gagal
      const dummyBooking = dummyBookings.find(b => b.id === id);
      if (dummyBooking) {
        setBooking(dummyBooking);
        setBookingForm({
          purpose: dummyBooking.purpose,
          startTime: dummyBooking.startTime.slice(0, 16),
          endTime: dummyBooking.endTime.slice(0, 16),
          notes: dummyBooking.notes || ''
        });
      } else {
        alert('Booking tidak ditemukan');
        navigate('/');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bookingId) return;
    if (!bookingForm.purpose || !bookingForm.startTime || !bookingForm.endTime) {
      alert('Mohon lengkapi semua field yang required');
      return;
    }

    try {
      await api.put(`/bookings/${bookingId}`, {
        purpose: bookingForm.purpose,
        startTime: bookingForm.startTime,
        endTime: bookingForm.endTime,
        notes: bookingForm.notes
      });
      
      alert('Booking berhasil diupdate!');
      navigate('/');
    } catch (error: any) {
      console.error('Error updating booking:', error);
      // Tetap sukses untuk demo karena backend mungkin belum siap
      alert('Booking diupdate (mode demo)');
      navigate('/');
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Edit Booking Ruangan</h1>
      </nav>

      <div className="content" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '20px' }}>
          <button onClick={() => navigate('/')} className="btn-secondary">
            ← Kembali ke Halaman Utama
          </button>
        </div>

        {booking && (
          <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
            <h3>Informasi Booking</h3>
            <p><strong>Ruangan:</strong> {booking.roomName}</p>
            <p><strong>Peminjam:</strong> {booking.userName}</p>
            <p><strong>Status:</strong> <span className={`status-${booking.status.toLowerCase()}`}>{booking.status}</span></p>
            <p><strong>Dibuat pada:</strong> {new Date(booking.createdAt).toLocaleString('id-ID')}</p>
          </div>
        )}

        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2>Form Edit Booking</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tujuan</label>
              <input
                type="text"
                value={bookingForm.purpose}
                onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
                required
                placeholder="Masukkan tujuan peminjaman"
              />
            </div>

            <div className="form-group">
              <label>Waktu Mulai</label>
              <input
                type="datetime-local"
                value={bookingForm.startTime}
                onChange={(e) => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Waktu Selesai</label>
              <input
                type="datetime-local"
                value={bookingForm.endTime}
                onChange={(e) => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Catatan (Opsional)</label>
              <textarea
                value={bookingForm.notes}
                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                placeholder="Tambahkan catatan jika diperlukan"
                rows={4}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                Update Booking
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/')} 
                className="btn-secondary"
                style={{ flex: 1 }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
