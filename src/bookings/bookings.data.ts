export const bookingRooms = ['R301', 'R302', 'R401', 'R402'] as const;
export type BookingRoom = (typeof bookingRooms)[number];

export type Booking = {
  id: number;
  room: BookingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'Ananda', date: '2026-12-01', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'Benjawan', date: '2026-12-01', startHour: 13, hours: 1 },
  { id: 3, room: 'R401', bookedBy: 'Chaiwat', date: '2026-12-02', startHour: 10, hours: 3 },
  { id: 4, room: 'R402', bookedBy: 'Darika', date: '2026-12-02', startHour: 14, hours: 2 },
  { id: 5, room: 'R301', bookedBy: 'Ekkachai', date: '2026-12-03', startHour: 8, hours: 1 },
  { id: 6, room: 'R302', bookedBy: 'Fah', date: '2026-12-03', startHour: 15, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'boom', date: '2026-12-04', startHour: 11, hours: 4 },
  { id: 8, room: 'R402', bookedBy: 'Hana', date: '2026-12-04', startHour: 16, hours: 1 },
  { id: 9, room: 'R301', bookedBy: 'Ittipon', date: '2026-12-05', startHour: 12, hours: 2 },
  { id: 10, room: 'R302', bookedBy: 'Jirapat', date: '2026-12-05', startHour: 18, hours: 1 },
];
