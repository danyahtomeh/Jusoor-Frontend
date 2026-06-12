/**
 * Room ID generation.
 *
 * NOTE: The user asked to stop generating call codes on the frontend — that is
 * the backend's responsibility. Until a backend endpoint is wired up, we return
 * a single fixed room code for everyone so people can still test the call flow.
 */
export const FIXED_ROOM_ID = "JUSOOR";

export const generateRoomId = (): string => FIXED_ROOM_ID;

/** Build a shareable call link */
export const getCallLink = (roomId: string): string => {
  return `${window.location.origin}/call/${roomId}`;
};
