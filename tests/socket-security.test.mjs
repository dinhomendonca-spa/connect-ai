import test from "node:test";
import assert from "node:assert/strict";
import { registerSocketSecurity } from "../lib/socket-security.mjs";

function createSocket(joined = true) {
  let middleware;

  const socket = {
    id: "socket-1",
    data: {
      roomId: joined ? "room-1" : undefined,
      roomName: joined ? "room:room-1" : undefined,
    },
    rooms: new Set(
      joined ? ["socket-1", "room:room-1"] : ["socket-1"]
    ),
    use(callback) {
      middleware = callback;
    },
  };

  registerSocketSecurity(socket, {
    isValidRoomId: (id) =>
      typeof id === "string" &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(id),

    canSignalParticipant: (_, targetId) =>
      targetId === "socket-2",
  });

  return {
    send(event, payload) {
      let result;

      middleware([event, payload], (error) => {
        result = error?.message ?? "OK";
      });

      return result;
    },
  };
}

test("rejects unknown events", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("unknown-event", {}),
    "INVALID_EVENT"
  );
});

test("rejects null payloads", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("join-room", null),
    "INVALID_EVENT"
  );
});

test("rejects array payloads", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("join-room", []),
    "INVALID_EVENT"
  );
});

test("rejects invalid room identifiers", () => {
  const socket = createSocket(false);

  assert.equal(
    socket.send("join-room", { roomId: "../invalid" }),
    "INVALID_ROOM_ID"
  );
});

test("accepts valid room identifiers", () => {
  const socket = createSocket(false);

  assert.equal(
    socket.send("join-room", { roomId: "room-1" }),
    "OK"
  );
});

test("rejects chat outside a room", () => {
  const socket = createSocket(false);

  assert.equal(
    socket.send("send-chat-message", {
      roomId: "room-1",
      message: { text: "Hello" },
    }),
    "ROOM_REQUIRED"
  );
});

test("rejects cross-room messages", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("send-chat-message", {
      roomId: "room-2",
      message: { text: "Hello" },
    }),
    "ROOM_MISMATCH"
  );
});

test("accepts valid chat messages", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("send-chat-message", {
      roomId: "room-1",
      message: { text: "Hello" },
    }),
    "OK"
  );
});

test("rejects oversized chat messages", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("send-chat-message", {
      roomId: "room-1",
      message: { text: "x".repeat(4001) },
    }),
    "INVALID_MESSAGE"
  );
});

test("rejects empty messages", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("send-chat-message", {
      roomId: "room-1",
      message: { text: "   " },
    }),
    "INVALID_MESSAGE"
  );
});

test("enforces chat rate limits", () => {
  const socket = createSocket();

  const payload = {
    roomId: "room-1",
    message: { text: "Hello" },
  };

  for (let i = 0; i < 30; i++) {
    assert.equal(
      socket.send("send-chat-message", payload),
      "OK"
    );
  }

  assert.equal(
    socket.send("send-chat-message", payload),
    "RATE_LIMITED"
  );
});

test("accepts valid transcript entries", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("transcript-entry", {
      roomId: "room-1",
      entry: { text: "Meeting transcript" },
    }),
    "OK"
  );
});

test("rejects oversized transcript entries", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("transcript-entry", {
      roomId: "room-1",
      entry: { text: "x".repeat(5001) },
    }),
    "INVALID_TRANSCRIPT"
  );
});

test("rejects invalid transcript identifiers", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("transcript-entry", {
      roomId: "room-1",
      entry: { id: {}, text: "Hello" },
    }),
    "INVALID_TRANSCRIPT_ID"
  );
});

test("accepts authorized WebRTC offers", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("webrtc-offer", {
      targetId: "socket-2",
      offer: { type: "offer", sdp: "v=0" },
    }),
    "OK"
  );
});

test("rejects unauthorized WebRTC targets", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("webrtc-offer", {
      targetId: "socket-3",
      offer: { type: "offer", sdp: "v=0" },
    }),
    "INVALID_WEBRTC_DESCRIPTION"
  );
});

test("rejects incorrect SDP types", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("webrtc-answer", {
      targetId: "socket-2",
      answer: { type: "offer", sdp: "v=0" },
    }),
    "INVALID_WEBRTC_DESCRIPTION"
  );
});

test("accepts valid ICE candidates", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("webrtc-ice-candidate", {
      targetId: "socket-2",
      candidate: { candidate: "candidate:test" },
    }),
    "OK"
  );
});

test("rejects malformed ICE candidates", () => {
  const socket = createSocket();

  assert.equal(
    socket.send("webrtc-ice-candidate", {
      targetId: "socket-2",
      candidate: { candidate: null },
    }),
    "INVALID_ICE_CANDIDATE"
  );
});

test("enforces report generation limits", () => {
  const socket = createSocket();

  for (let i = 0; i < 3; i++) {
    assert.equal(
      socket.send("generate-meeting-report", {
        roomId: "room-1",
      }),
      "OK"
    );
  }

  assert.equal(
    socket.send("generate-meeting-report", {
      roomId: "room-1",
    }),
    "RATE_LIMITED"
  );
});
