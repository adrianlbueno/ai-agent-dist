// types/roomObject.ts

export type RoomObjectType = "plant" | "lamp" | "cube" | "poster";

export type RoomObject = {
  id: string;
  type: RoomObjectType;
  position: [number, number, number];
  color?: string;
  scale?: number;
};