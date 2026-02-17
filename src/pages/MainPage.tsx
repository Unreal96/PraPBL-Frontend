import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Room, Booking } from '../types';
import './Dashboard.css';

// Data dummy untuk tampilan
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

export default function MainPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>(dummyRooms);
  const [bookings, setBookings] = useState<Booking[]>(dummyBookings);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadRooms();
    loadBookings();
  }, []);

  const loadRooms = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<Room[]>('/rooms');
      if (response.data && response.data.length > 0) {
        setRooms(response.data);
      }
    } catch (error) {
      console.error('Error loading rooms:', error);
      console.log('Menggunakan data dummy');
      // Tetap gunakan dummy data jika API gagal
    } finally {
      setIsLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const response = await api.get<Booking[]>('/bookings');
      if (response.data && response.data.length > 0) {
        setBookings(response.data);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      console.log('Menggunakan data dummy untuk bookings');
      // Tetap gunakan dummy data jika API gagal
    }
  };

  const getBookingsForRoom = (roomId: number) => {
    return bookings.filter(booking => booking.roomId === roomId);
  };

  const handleDeleteBooking = async (bookingId: number) => {
    if (!confirm('Yakin ingin menghapus booking ini?')) return;
    try {
      await api.delete(`/bookings/${bookingId}`);
      // Update state lokal
      setBookings(bookings.filter(b => b.id !== bookingId));
      alert('Booking berhasil dihapus!');
    } catch (error) {
      console.error('Error deleting booking:', error);
      // Update state lokal meskipun API gagal (untuk demo)
      setBookings(bookings.filter(b => b.id !== bookingId));
      alert('Booking dihapus dari tampilan');
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Sistem Peminjaman Ruangan Kampus</h1>
      </nav>

      <div className="content">
        {/* Section Daftar Ruangan */}
        <div style={{ marginBottom: '40px' }}>
          <div className="header">
            <h2>Daftar Ruangan</h2>
          </div>
          <div className="rooms-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
            {rooms.map((room) => (
              <div key={room.id} style={{ border: '2px solid #ddd', borderRadius: '8px', padding: '20px', backgroundColor: 'white' }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{room.name}</h3>
                <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>{room.description}</p>
                <p style={{ margin: '5px 0' }}><strong>Kapasitas:</strong> {room.capacity} orang</p>
                <p style={{ margin: '5px 0' }}><strong>Lokasi:</strong> {room.location}</p>
                <p style={{ margin: '5px 0' }}><strong>Fasilitas:</strong> {room.facilities}</p>
                <p style={{ margin: '10px 0 0 0' }}>
                  <strong>Status:</strong> {room.isAvailable ? '✅ Tersedia' : '❌ Tidak Tersedia'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section Daftar Booking */}
        <div>
          <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Daftar Booking</h2>
            <div>
              <label htmlFor="room-filter" style={{ marginRight: '10px', fontWeight: 'bold' }}>Pilih Ruangan:</label>
              <select 
                id="room-filter"
                value={selectedRoomId || ''}
                onChange={(e) => setSelectedRoomId(e.target.value ? parseInt(e.target.value) : null)}
                style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd', marginRight: '20px', fontSize: '14px' }}
              >
                <option value="">Semua Ruangan</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (selectedRoomId) {
                    navigate(`/add-booking/${selectedRoomId}`);
                  } else {
                    navigate(`/add-booking/${rooms[0].id}`);
                  }
                }}
                className="btn-primary"
              >
                + Tambah Booking
              </button>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            {(selectedRoomId ? bookings.filter(b => b.roomId === selectedRoomId) : bookings).length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center', padding: '40px' }}>
                Belum ada booking {selectedRoomId ? 'untuk ruangan ini' : ''}
              </p>
            ) : (
              <div className="bookings-list">
                {(selectedRoomId ? bookings.filter(b => b.roomId === selectedRoomId) : bookings).map((booking) => (
                  <div key={booking.id} className="booking-card" style={{ marginBottom: '15px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{booking.roomName}</h3>
                        <p><strong>Peminjam:</strong> {booking.userName}</p>
                        <p><strong>Tujuan:</strong> {booking.purpose}</p>
                        <p><strong>Waktu Mulai:</strong> {new Date(booking.startTime).toLocaleString('id-ID')}</p>
                        <p><strong>Waktu Selesai:</strong> {new Date(booking.endTime).toLocaleString('id-ID')}</p>
                        <p>
                          <strong>Status:</strong>{' '}
                          <span className={`status-${booking.status.toLowerCase()}`} style={{ 
                            padding: '4px 12px', 
                            borderRadius: '12px',
                            backgroundColor: booking.status === 'Approved' ? '#d4edda' : booking.status === 'Pending' ? '#E3F2FD' : '#f8d7da',
                            color: booking.status === 'Approved' ? '#155724' : booking.status === 'Pending' ? '#1565C0' : '#721c24',
                            fontSize: '13px',
                            fontWeight: 'bold'
                          }}>
                            {booking.status}
                          </span>
                        </p>
                        {booking.notes && <p><strong>Catatan:</strong> {booking.notes}</p>}
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexDirection: 'column', marginLeft: '20px' }}>
                        <button
                          onClick={() => navigate(`/edit-booking/${booking.id}`)}
                          className="btn-primary"
                          style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="btn-danger"
                          style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}
                        >
                          🗑️ Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
