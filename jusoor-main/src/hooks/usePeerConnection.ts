import { useEffect, useRef, useState, useCallback } from "react";
import Peer, { MediaConnection, DataConnection } from "peerjs";

type PeerStatus = "idle" | "waiting" | "connecting" | "connected" | "disconnected" | "error";

interface UsePeerConnectionOptions {
  roomId: string;
  localStream: MediaStream | null;
  onRemoteStream: (stream: MediaStream) => void;
  onStatusChange?: (status: PeerStatus) => void;
  /** Receives JSON-serializable messages sent by the remote peer via the data channel. */
  onData?: (data: any) => void;
}

// Free STUN/TURN servers for reliable NAT traversal
const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun.relay.metered.ca:80" },
  {
    urls: "turn:a.relay.metered.ca:80",
    username: "e8dd65b92aad055dadefbb38",
    credential: "01onal5FJFh1m73z",
  },
  {
    urls: "turn:a.relay.metered.ca:443",
    username: "e8dd65b92aad055dadefbb38",
    credential: "01oval5FJFh1m73z",
  },
];

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

/**
 * usePeerConnection — manages PeerJS media + data connections for video calls.
 *
 * In addition to the WebRTC media stream, a DataConnection is established so
 * each peer can stream its locally-detected transcript (speech captions or
 * sign gestures) to the other side. This is what lets a regular user see the
 * deaf peer's signs, and the deaf peer see the regular peer's speech.
 */
export function usePeerConnection({
  roomId,
  localStream,
  onRemoteStream,
  onStatusChange,
  onData,
}: UsePeerConnectionOptions) {
  const peerRef = useRef<Peer | null>(null);
  const callRef = useRef<MediaConnection | null>(null);
  const dataRef = useRef<DataConnection | null>(null);
  const onDataRef = useRef(onData);
  const [status, setStatus] = useState<PeerStatus>("idle");
  const [peerId, setPeerId] = useState<string | null>(null);
  const retriesRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => { onDataRef.current = onData; }, [onData]);

  const updateStatus = useCallback(
    (s: PeerStatus) => {
      if (!mountedRef.current) return;
      setStatus(s);
      onStatusChange?.(s);
    },
    [onStatusChange]
  );

  const wireDataConnection = useCallback((conn: DataConnection) => {
    dataRef.current = conn;
    conn.on("data", (d) => onDataRef.current?.(d));
    conn.on("close", () => { if (dataRef.current === conn) dataRef.current = null; });
    conn.on("error", () => { if (dataRef.current === conn) dataRef.current = null; });
  }, []);

  const handleRemoteStream = useCallback(
    (call: MediaConnection) => {
      callRef.current = call;
      call.on("stream", (remote) => {
        retriesRef.current = 0;
        updateStatus("connected");
        onRemoteStream(remote);
      });
      call.on("close", () => updateStatus("disconnected"));
      call.on("error", () => updateStatus("error"));
    },
    [onRemoteStream, updateStatus]
  );

  // Initialize peer when localStream is ready
  useEffect(() => {
    if (!localStream || !roomId) return;
    mountedRef.current = true;

    const peerIdA = `echo-${roomId}-A`;
    const peerIdB = `echo-${roomId}-B`;

    function createPeer(id: string): Peer {
      return new Peer(id, {
        debug: 0,
        config: { iceServers: ICE_SERVERS },
      });
    }

    function setupPeerA() {
      const peer = createPeer(peerIdA);
      peerRef.current = peer;

      peer.on("open", (id) => {
        if (!mountedRef.current) return;
        setPeerId(id);
        updateStatus("waiting");

        peer.on("call", (incomingCall) => {
          updateStatus("connecting");
          incomingCall.answer(localStream!);
          handleRemoteStream(incomingCall);
        });

        peer.on("connection", (conn) => {
          conn.on("open", () => wireDataConnection(conn));
        });
      });

      peer.on("error", (err) => {
        if (!mountedRef.current) return;
        if (err.type === "unavailable-id") {
          peer.destroy();
          setupPeerB();
        } else {
          console.error("Peer error:", err);
          if (retriesRef.current < MAX_RETRIES) {
            retriesRef.current++;
            peer.destroy();
            setTimeout(() => { if (mountedRef.current) setupPeerA(); }, RETRY_DELAY);
          } else {
            updateStatus("error");
          }
        }
      });

      peer.on("disconnected", () => {
        if (mountedRef.current && peer && !peer.destroyed) {
          try { peer.reconnect(); } catch {}
        }
      });
    }

    function setupPeerB() {
      const peerB = createPeer(peerIdB);
      peerRef.current = peerB;

      peerB.on("open", (id) => {
        if (!mountedRef.current) return;
        setPeerId(id);
        updateStatus("connecting");

        const outgoingCall = peerB.call(peerIdA, localStream!);
        if (outgoingCall) {
          handleRemoteStream(outgoingCall);
        } else {
          updateStatus("error");
        }

        // Open data channel to A.
        try {
          const conn = peerB.connect(peerIdA, { reliable: true });
          conn.on("open", () => wireDataConnection(conn));
        } catch (e) {
          console.error("Data channel failed:", e);
        }
      });

      peerB.on("error", (e) => {
        console.error("PeerB error:", e);
        if (retriesRef.current < MAX_RETRIES) {
          retriesRef.current++;
          peerB.destroy();
          setTimeout(() => { if (mountedRef.current) setupPeerB(); }, RETRY_DELAY);
        } else {
          updateStatus("error");
        }
      });

      peerB.on("disconnected", () => {
        if (mountedRef.current && peerB && !peerB.destroyed) {
          try { peerB.reconnect(); } catch {}
        }
      });
    }

    setupPeerA();

    return () => {
      mountedRef.current = false;
      try { dataRef.current?.close(); } catch {}
      callRef.current?.close();
      peerRef.current?.destroy();
      peerRef.current = null;
      callRef.current = null;
      dataRef.current = null;
    };
  }, [localStream, roomId, handleRemoteStream, updateStatus, wireDataConnection]);

  const disconnect = useCallback(() => {
    mountedRef.current = false;
    try { dataRef.current?.close(); } catch {}
    callRef.current?.close();
    peerRef.current?.destroy();
    peerRef.current = null;
    callRef.current = null;
    dataRef.current = null;
    updateStatus("disconnected");
  }, [updateStatus]);

  const sendData = useCallback((data: any): boolean => {
    const conn = dataRef.current;
    if (!conn || !conn.open) return false;
    try { conn.send(data); return true; } catch { return false; }
  }, []);

  return { status, peerId, disconnect, sendData };
}
