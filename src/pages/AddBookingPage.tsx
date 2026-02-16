import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { Room } from '../types';
import './Dashboard.css';

// Data dummy ruangan
const dummyRooms: Room[] = [
  {
    id: 1,
    name: 'Ruang Meeting A',
    description: 'Ruangan meeting modern dengan AC dan proyektor',
    capacity: 20,
    location: 'Gedung A Lantai 2',
    facilities: 'AC, Proyektor, Whiteboard, WiFi',
    isAvailable: true
  },
  {
    id: 2,
    name: 'Ruang Seminar B',
    description: 'Ruang seminar besar untuk acara kampus',
    capacity: 100,
    location: 'Gedung B Lantai 3',
    facilities: 'AC, Sound System, Proyektor, Kursi Auditorium',
    isAvailable: true
  },
  {
    id: 3,
    name: 'Lab Komputer 1',
    description: 'Laboratorium komputer dengan 40 unit PC',
    capacity: 40,
    location: 'Gedung C Lantai 1',
    facilities: 'PC, AC, Proyektor, WiFi',
    isAvailable: false
  },
  {
    id: 4,
    name: 'Aula Serbaguna',
    description: 'Aula besar untuk acara kampus',
    capacity: 200,
    location: 'Gedung D',
    facilities: 'AC, Sound System, Panggung, Lighting',
    isAvailable: true
  }
];

export default function AddBookingPage() {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [bookingForm, setBookingForm] = useState({
    purpose: '',
    startTime: '',
    endTime: '',
    notes: ''
  });

  useEffect(() => {
    if (roomId) {
      loadRoom(parseInt(roomId));
    }
  }, [roomId]);

  const loadRoom = async (id: number) => {
    try {
      const response = await api.get<Room>(`/rooms/${id}`);
      setRoom(response.data);
    } catch (error) {
      console.error('Error loading room:', error);
      // Gunakan dummy data jika API gagal
      const dummyRoom = dummyRooms.find(r => r.id === id);
      if (dummyRoom) {
        setRoom(dummyRoom);
      } else {
        alert('Ruangan tidak ditemukan');
        navigate('/');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!roomId) return;
    if (!bookingForm.purpose || !bookingForm.startTime || !bookingForm.endTime) {
      alert('Mohon lengkapi semua field yang required');
      return;
    }

    try {
      // Convert datetime-local format to ISO datetime format
      const startTime = new Date(bookingForm.startTime).toISOString();
      const endTime = new Date(bookingForm.endTime).toISOString();

      await api.post('/bookings', {
        roomId: parseInt(roomId),
        purpose: bookingForm.purpose,
        startTime: startTime,
        endTime: endTime,
        notes: bookingForm.notes || undefined
      });
      
      alert('Peminjaman berhasil dibuat! Menunggu persetujuan admin.');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating booking:', error);
      const errorMessage = error.response?.data?.message || 'Gagal membuat peminjaman';
      alert(errorMessage);
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Tambah Booking Ruangan</h1>
      </nav>

      <div className="content" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '20px' }}>
          <button onClick={() => navigate('/')} className="btn-secondary">
            ← Kembali ke Halaman Utama
          </button>
        </div>

        {room && (
          <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
            <h3>Informasi Ruangan</h3>
            <p><strong>Nama:</strong> {room.name}</p>
            <p><strong>Deskripsi:</strong> {room.description}</p>
            <p><strong>Kapasitas:</strong> {room.capacity} orang</p>
            <p><strong>Lokasi:</strong> {room.location}</p>
            <p><strong>Fasilitas:</strong> {room.facilities}</p>
          </div>
        )}

        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2>Form Booking</h2>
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
                Simpan Booking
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
