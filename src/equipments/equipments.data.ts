export const equipmentTypes = ['camera', 'laptop', 'sensor', 'projector'] as const;
export const equipmentStatuses = ['available', 'borrowed', 'repair'] as const;

export type EquipmentType = (typeof equipmentTypes)[number];
export type EquipmentStatus = (typeof equipmentStatuses)[number];

export type Equipment = {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS R50', type: 'camera', status: 'available', pricePerDay: 450, year: 2565 },
  { id: 2, name: 'Nikon Z50', type: 'camera', status: 'borrowed', pricePerDay: 500, year: 2564 },
  { id: 3, name: 'Dell Latitude 5440', type: 'laptop', status: 'available', pricePerDay: 700, year: 2566 },
  { id: 4, name: 'MacBook Air M2', type: 'laptop', status: 'repair', pricePerDay: 900, year: 2565 },
  { id: 5, name: 'Arduino Sensor Kit', type: 'sensor', status: 'available', pricePerDay: 120, year: 2563 },
  { id: 6, name: 'Temperature Sensor', type: 'sensor', status: 'borrowed', pricePerDay: 80, year: 2562 },
  { id: 7, name: 'Epson EB-X06', type: 'projector', status: 'available', pricePerDay: 600, year: 2564 },
  { id: 8, name: 'BenQ MX560', type: 'projector', status: 'repair', pricePerDay: 550, year: 2561 },
  { id: 9, name: 'Sony Alpha a6400', type: 'camera', status: 'available', pricePerDay: 650, year: 2566 },
  { id: 10, name: 'HP ProBook 440', type: 'laptop', status: 'borrowed', pricePerDay: 500, year: 2563 },
];
