export const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu — xác minh bằng chứng'
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hẹn Hò Nhưng Không Yêu',
    topic: 'Phòng chiến thuật (Khiêm & Hương Giang)'
  }
];

export const ROOM_IDS = ROOMS.map((r) => r.id);
export const channelFor = (roomId) => `private-room-${roomId}`;
