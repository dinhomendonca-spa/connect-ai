export function registerSocketSecurity(
  socket,
  { isValidRoomId, canSignalParticipant }
) {
  const eventLimits = new Map();

  const eventRules = {
    "join-room": [10, 60000],
    "webrtc-offer": [60, 10000],
    "webrtc-answer": [60, 10000],
    "webrtc-ice-candidate": [300, 10000],
    "send-chat-message": [30, 60000],
    "transcript-entry": [120, 60000],
    "request-transcript": [10, 60000],
    "generate-meeting-report": [3, 60000],
    "media-status-change": [60, 10000],
    "transcription-status-change": [30, 60000],
    "caption-preference-change": [30, 60000],
  };

  const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

  const isText = (value, max) =>
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= max;

  socket.use(([event, payload], next) => {
    const reject = (reason) => {
      next(new Error(reason));
    };

    if (
      !Object.hasOwn(eventRules, event) ||
      !isObject(payload)
    ) {
      return reject("INVALID_EVENT");
    }

    const now = Date.now();
    const [limit, duration] = eventRules[event];

    let windowState = eventLimits.get(event);

    if (
      !windowState ||
      now - windowState.startedAt >= duration
    ) {
      windowState = {
        startedAt: now,
        count: 0,
      };

      eventLimits.set(event, windowState);
    }

    windowState.count += 1;

    if (windowState.count > limit) {
      return reject("RATE_LIMITED");
    }

    if (event !== "join-room") {
      if (
        !socket.data.roomName ||
        !socket.rooms.has(socket.data.roomName)
      ) {
        return reject("ROOM_REQUIRED");
      }
    }

    if (
      Object.hasOwn(payload, "roomId") &&
      !isValidRoomId(payload.roomId)
    ) {
      return reject("INVALID_ROOM_ID");
    }

    if (
      event !== "join-room" &&
      Object.hasOwn(payload, "roomId") &&
      payload.roomId !== socket.data.roomId
    ) {
      return reject("ROOM_MISMATCH");
    }

    if (event === "send-chat-message") {
      if (
        !isObject(payload.message) ||
        !isText(payload.message.text, 4000)
      ) {
        return reject("INVALID_MESSAGE");
      }
    }

    if (event === "transcript-entry") {
      if (
        !isObject(payload.entry) ||
        !isText(payload.entry.text, 5000)
      ) {
        return reject("INVALID_TRANSCRIPT");
      }

      if (
        payload.entry.id !== undefined &&
        !isText(payload.entry.id, 128)
      ) {
        return reject("INVALID_TRANSCRIPT_ID");
      }

      if (
        payload.entry.time !== undefined &&
        !isText(payload.entry.time, 32)
      ) {
        return reject("INVALID_TRANSCRIPT_TIME");
      }
    }

    if (
      event === "webrtc-offer" ||
      event === "webrtc-answer"
    ) {
      const field =
        event === "webrtc-offer" ? "offer" : "answer";

      const description = payload[field];

      if (
        !canSignalParticipant(socket, payload.targetId) ||
        !isObject(description) ||
        description.type !== field ||
        !isText(description.sdp, 131072)
      ) {
        return reject("INVALID_WEBRTC_DESCRIPTION");
      }
    }

    if (event === "webrtc-ice-candidate") {
      if (
        !canSignalParticipant(socket, payload.targetId) ||
        !isObject(payload.candidate) ||
        typeof payload.candidate.candidate !== "string" ||
        payload.candidate.candidate.length > 8192
      ) {
        return reject("INVALID_ICE_CANDIDATE");
      }
    }

    next();
  });


}
