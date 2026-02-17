import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Room, Booking, BookingFilterDto, BookingStatusHistory } from '../types';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'rooms' | 'bookings' | 'myBookings' | 'manageRooms'>('rooms');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allRooms, setAllRooms] = useState<Room[]>([]); // For admin to manage all rooms
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [statusHistory, setStatusHistory] = useState<BookingStatusHistory[]>([]);
  const [bookingForm, setBookingForm] = useState({
    purpose: '',
    startTime: '',
    endTime: '',
    notes: ''
  });
  const [roomForm, setRoomForm] = useState({
    name: '',
    description: '',
    capacity: 0,
    location: '',
    facilities: ''
  });
  const [filterForm, setFilterForm] = useState<BookingFilterDto>({
    status: '',
    searchTerm: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  useEffect(() => {
    loadRooms();
    loadMyBookings();
    // Load all bookings for both Admin and User to search
    loadFilteredBookings();
    if (user?.role === 'Admin') {
      loadAllRoomsForAdmin();
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'bookings') {
      loadFilteredBookings();
    } else if (activeTab === 'manageRooms' && user?.role === 'Admin') {
      loadAllRoomsForAdmin();
    }
  }, [filterForm, activeTab]);

  const loadRooms = async () => {
    try {
      const response = await api.get<Room[]>('/rooms');
      setRooms(response.data);
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
  };

  const loadAllRoomsForAdmin = async () => {
    try {
      // Load all rooms from database without filtering
      const response = await api.get<Room[]>('/rooms/all');
      setAllRooms(response.data);
    } catch (error) {
      console.error('Error loading all rooms:', error);
    }
  };

  const loadFilteredBookings = async () => {
    try {
      const response = await api.post<Booking[]>('/bookings/search', filterForm);
      setBookings(response.data);
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const loadMyBookings = async () => {
    try {
      const response = await api.get<Booking[]>('/bookings/my-bookings');
      setMyBookings(response.data);
    } catch (error) {
      console.error('Error loading my bookings:', error);
    }
  };

  const loadBookingHistory = async (bookingId: number) => {
    try {
      const response = await api.get<BookingStatusHistory[]>(`/bookings/${bookingId}/history`);
      setStatusHistory(response.data);
      setShowHistoryModal(true);
    } catch (error) {
      console.error('Error loading booking history:', error);
      alert('Gagal memuat riwayat peminjaman');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    
    try {
      await api.post('/bookings', {
        roomId: selectedRoom,
        ...bookingForm
      });
      setShowBookingForm(false);
      setBookingForm({ purpose: '', startTime: '', endTime: '', notes: '' });
      setSelectedRoom(null);
      loadMyBookings();
      loadRooms(); // Refresh available rooms
      alert('Peminjaman berhasil dibuat!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Gagal membuat peminjaman');
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/rooms', roomForm);
      setShowRoomForm(false);
      setRoomForm({ name: '', description: '', capacity: 0, location: '', facilities: '' });
      loadRooms();
      if (user?.role === 'Admin') {
        loadAllRoomsForAdmin();
      }
      alert('Ruangan berhasil ditambahkan!');
    } catch (error) {
      alert('Gagal menambahkan ruangan');
    }
  };

  const handleApproveBooking = async (id: number) => {
    const reason = prompt('Alasan persetujuan (opsional):');
    try {
      await api.post(`/bookings/${id}/approve`, { reason });
      loadFilteredBookings();
      loadRooms(); // Refresh available rooms
      alert('Peminjaman disetujui!');
    } catch (error) {
      alert('Gagal menyetujui peminjaman');
    }
  };

  const handleRejectBooking = async (id: number) => {
    const reason = prompt('Alasan penolakan:');
    if (!reason) {
      alert('Alasan penolakan harus diisi');
      return;
    }
    try {
      await api.post(`/bookings/${id}/reject`, { reason });
      loadFilteredBookings();
      loadRooms(); // Refresh available rooms
      alert('Peminjaman ditolak!');
    } catch (error) {
      alert('Gagal menolak peminjaman');
    }
  };

  const handleDeleteRoom = async (id: number) => {
    if (!confirm('Yakin ingin menghapus ruangan ini?')) return;
    try {
      await api.delete(`/rooms/${id}`);
      loadRooms();
      if (user?.role === 'Admin') {
        loadAllRoomsForAdmin();
      }
      alert('Ruangan berhasil dihapus!');
    } catch (error) {
      alert('Gagal menghapus ruangan');
    }
  };

  const handleToggleRoomStatus = async (id: number) => {
    try {
      await api.put(`/rooms/${id}/toggle-status`);
      loadAllRoomsForAdmin();
      loadRooms(); // Refresh available rooms too
      alert('Status ruangan berhasil diubah!');
    } catch (error) {
      alert('Gagal mengubah status ruangan');
    }
  };

  const handleCancelBooking = async (id: number) => {
    const reason = prompt('Alasan pembatalan (opsional):');
    try {
      await api.post(`/bookings/${id}/cancel`, { reason });
      loadMyBookings();
      loadRooms(); // Refresh available rooms
      alert('Peminjaman berhasil dibatalkan!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Gagal membatalkan peminjaman');
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Sistem Peminjaman Ruangan Kampus</h1>
        <div className="nav-right">
          <span className="user-info">
            <strong>{user?.fullName}</strong>
            <span className={`role-badge ${user?.role.toLowerCase()}`}>{user?.role}</span>
          </span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </nav>

      <div className="tabs">
        <button
          className={activeTab === 'rooms' ? 'active' : ''}
          onClick={() => setActiveTab('rooms')}
        >
          Daftar Ruangan
        </button>
        <button
          className={activeTab === 'myBookings' ? 'active' : ''}
          onClick={() => setActiveTab('myBookings')}
        >
          Peminjaman Saya
        </button>
        <button
          className={activeTab === 'bookings' ? 'active' : ''}
          onClick={() => setActiveTab('bookings')}
        >
          Cari Peminjaman
        </button>
        {user?.role === 'Admin' && (
          <button
            className={activeTab === 'manageRooms' ? 'active' : ''}
            onClick={() => setActiveTab('manageRooms')}
          >
            Kelola Ruangan
          </button>
        )}
      </div>

      <div className="content">
        {activeTab === 'rooms' && (
          <div>
            <div className="header">
              <h2>Daftar Ruangan Tersedia</h2>
              {user?.role === 'Admin' && (
                <button onClick={() => setShowRoomForm(true)} className="btn-primary">
                  Tambah Ruangan
                </button>
              )}
            </div>
            <div className="rooms-container">
              {rooms.length === 0 ? (
                <div className="no-data-message">
                  <p>Tidak ada ruangan yang tersedia saat ini.</p>
                  <p>Semua ruangan sudah dibooking untuk hari ini atau sedang tidak aktif.</p>
                </div>
              ) : (
                rooms.map((room, index) => (
                  <div key={room.id} className="room-item">
                    <div className="room-icon">
                      <span className="icon-text">{room.name.charAt(0)}</span>
                      <div className="room-number">{index + 1}</div>
                    </div>
                    <div className="room-content">
                      <div className="room-header-section">
                        <h3 className="room-title">{room.name}</h3>
                        <span className="availability-badge available">Tersedia</span>
                      </div>
                      <p className="room-desc">{room.description}</p>
                      <div className="room-info-grid">
                        <div className="info-item">
                          <div className="info-text">
                            <span className="info-label">Kapasitas</span>
                            <span className="info-value">{room.capacity} orang</span>
                          </div>
                        </div>
                        <div className="info-item">
                          <div className="info-text">
                            <span className="info-label">Lokasi</span>
                            <span className="info-value">{room.location}</span>
                          </div>
                        </div>
                        <div className="info-item full-width">
                          <div className="info-text">
                            <span className="info-label">Fasilitas</span>
                            <span className="info-value">{room.facilities}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="room-action-section">
                      {user?.role === 'Admin' && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedRoom(room.id);
                              setShowBookingForm(true);
                            }}
                            className="btn-book-room"
                          >
                            Pinjam Ruangan
                          </button>
                          <button onClick={() => handleDeleteRoom(room.id)} className="btn-delete-small">
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'myBookings' && (
          <div>
            <h2>Peminjaman Saya</h2>
            <div className="bookings-list">
              {myBookings.length === 0 ? (
                <div className="no-data">
                  <p>Anda belum memiliki peminjaman.</p>
                </div>
              ) : (
                myBookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-header">
                      <h3>{booking.roomName}</h3>
                      <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </div>
                    <p><strong>Tujuan:</strong> {booking.purpose}</p>
                    <p><strong>Waktu:</strong> {new Date(booking.startTime).toLocaleString('id-ID')} - {new Date(booking.endTime).toLocaleString('id-ID')}</p>
                    {booking.notes && <p><strong>Catatan:</strong> {booking.notes}</p>}
                    {(booking.status === 'Pending' || booking.status === 'Approved') && (
                      <div className="booking-actions">
                        <button 
                          onClick={() => handleCancelBooking(booking.id)} 
                          className="btn-cancel"
                        >
                          Batalkan Peminjaman
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'manageRooms' && user?.role === 'Admin' && (
          <div>
            <div className="header">
              <h2>Kelola Semua Ruangan</h2>
              <button onClick={() => setShowRoomForm(true)} className="btn-primary">
                Tambah Ruangan
              </button>
            </div>
            <div className="rooms-container">
              {allRooms.length === 0 ? (
                <div className="no-data-message">
                  <p>Belum ada ruangan.</p>
                  <p>Silakan tambahkan ruangan baru.</p>
                </div>
              ) : (
                allRooms.map((room, index) => (
                  <div key={room.id} className="room-item">
                    <div className="room-icon">
                      <span className="icon-text">{room.name.charAt(0)}</span>
                      <div className="room-number">{index + 1}</div>
                    </div>
                    <div className="room-content">
                      <div className="room-header-section">
                        <h3 className="room-title">{room.name}</h3>
                        <span className={`availability-badge ${room.isAvailable ? 'available' : 'unavailable'}`}>
                          {room.isAvailable ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <p className="room-desc">{room.description}</p>
                      <div className="room-info-grid">
                        <div className="info-item">
                          <div className="info-text">
                            <span className="info-label">Kapasitas</span>
                            <span className="info-value">{room.capacity} orang</span>
                          </div>
                        </div>
                        <div className="info-item">
                          <div className="info-text">
                            <span className="info-label">Lokasi</span>
                            <span className="info-value">{room.location}</span>
                          </div>
                        </div>
                        <div className="info-item full-width">
                          <div className="info-text">
                            <span className="info-label">Fasilitas</span>
                            <span className="info-value">{room.facilities}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="room-action-section">
                      <button 
                        onClick={() => handleToggleRoomStatus(room.id)} 
                        className="btn-toggle-status"
                      >
                        {room.isAvailable ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button onClick={() => handleDeleteRoom(room.id)} className="btn-delete-small">
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div>
            <h2>Cari Peminjaman</h2>
            
            {/* Filter and Search Section */}
            <div className="filter-section">
              <div className="filter-row">
                <div className="filter-group">
                  <label>Cari:</label>
                  <input
                    type="text"
                    placeholder="Cari nama ruangan, peminjam, atau tujuan..."
                    value={filterForm.searchTerm || ''}
                    onChange={(e) => setFilterForm({ ...filterForm, searchTerm: e.target.value })}
                  />
                </div>
                <div className="filter-group">
                  <label>Status:</label>
                  <select
                    value={filterForm.status || ''}
                    onChange={(e) => setFilterForm({ ...filterForm, status: e.target.value })}
                  >
                    <option value="">Semua Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Urutkan:</label>
                  <select
                    value={filterForm.sortBy || 'createdAt'}
                    onChange={(e) => setFilterForm({ ...filterForm, sortBy: e.target.value })}
                  >
                    <option value="createdAt">Tanggal Dibuat</option>
                    <option value="startTime">Waktu Mulai</option>
                    <option value="endTime">Waktu Selesai</option>
                    <option value="status">Status</option>
                    <option value="roomName">Nama Ruangan</option>
                    <option value="userName">Nama Peminjam</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bookings-list">
              {bookings.length === 0 ? (
                <p className="no-data">Tidak ada data peminjaman</p>
              ) : (
                bookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <h3>{booking.roomName}</h3>
                    <p><strong>Peminjam:</strong> {booking.userName}</p>
                    <p><strong>Tujuan:</strong> {booking.purpose}</p>
                    <p><strong>Waktu:</strong> {new Date(booking.startTime).toLocaleString()} - {new Date(booking.endTime).toLocaleString()}</p>
                    <p><strong>Status:</strong> <span className={`status-${booking.status.toLowerCase()}`}>{booking.status}</span></p>
                    {booking.notes && <p><strong>Catatan:</strong> {booking.notes}</p>}
                    <p><strong>Dibuat:</strong> {new Date(booking.createdAt).toLocaleString()}</p>
                    {user?.role === 'Admin' && (
                      <div className="booking-actions">
                        <button onClick={() => loadBookingHistory(booking.id)} className="btn-info">
                          Lihat Riwayat Status
                        </button>
                        {booking.status === 'Pending' && (
                          <>
                            <button onClick={() => handleApproveBooking(booking.id)} className="btn-success">
                              Setujui
                            </button>
                            <button onClick={() => handleRejectBooking(booking.id)} className="btn-danger">
                              Tolak
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {showBookingForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Form Peminjaman Ruangan</h2>
            <form onSubmit={handleCreateBooking}>
              <div className="form-group">
                <label>Tujuan</label>
                <input
                  type="text"
                  value={bookingForm.purpose}
                  onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
                  required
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
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Simpan</button>
                <button type="button" onClick={() => setShowBookingForm(false)} className="btn-secondary">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRoomForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Tambah Ruangan</h2>
            <form onSubmit={handleCreateRoom}>
              <div className="form-group">
                <label>Nama Ruangan</label>
                <input
                  type="text"
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Kapasitas</label>
                <input
                  type="number"
                  value={roomForm.capacity}
                  onChange={(e) => setRoomForm({ ...roomForm, capacity: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Lokasi</label>
                <input
                  type="text"
                  value={roomForm.location}
                  onChange={(e) => setRoomForm({ ...roomForm, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Fasilitas</label>
                <input
                  type="text"
                  value={roomForm.facilities}
                  onChange={(e) => setRoomForm({ ...roomForm, facilities: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Simpan</button>
                <button type="button" onClick={() => setShowRoomForm(false)} className="btn-secondary">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status History Modal */}
      {showHistoryModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Riwayat Status Peminjaman</h2>
            <div className="history-list">
              {statusHistory.length === 0 ? (
                <p>Tidak ada riwayat perubahan status</p>
              ) : (
                statusHistory.map((history) => (
                  <div key={history.id} className="history-item">
                    <div className="history-status">
                      <span className={`status-${history.oldStatus.toLowerCase()}`}>{history.oldStatus}</span>
                      <span className="arrow">→</span>
                      <span className={`status-${history.newStatus.toLowerCase()}`}>{history.newStatus}</span>
                    </div>
                    {history.reason && (
                      <p><strong>Alasan:</strong> {history.reason}</p>
                    )}
                    <p><strong>Diubah oleh:</strong> {history.changedByUserName || 'System'}</p>
                    <p><strong>Tanggal:</strong> {new Date(history.changedAt).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowHistoryModal(false)} className="btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
