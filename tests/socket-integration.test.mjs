import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { io as createClient } from "socket.io-client";
import { registerSocketSecurity } from "../lib/socket-security.mjs";

async function createEnvironment(t) {
  const httpServer = createServer();

  const io = new Server(httpServer, {
    maxHttpBufferSize: 256 * 1024,
  });

  const clients = [];

  io.on("connection", (socket) => {
    registerSocketSecurity(socket, {
      isValidRoomId: (id) =>
        typeof id === "string" &&
        /^[a-zA-Z0-9_-]{1,128}$/.test(id),

      canSignalParticipant: (sender, targetId) => {
        const target = io.sockets.sockets.get(targetId);

        return Boolean(
          target &&
          sender.id !== targetId &&
          sender.data.roomName &&
          target.data.roomName === sender.data.roomName &&
          sender.rooms.has(sender.data.roomName) &&
          target.rooms.has(sender.data.roomName)
        );
      },
    });

    socket.on("error", (error) => {
      socket.emit("security-error", error.message);
    });

    socket.on("join-room", async ({ roomId }, ack) => {
      socket.data.roomId = roomId;
      socket.data.roomName = "room:" + roomId;
      await socket.join(socket.data.roomName);
      ack?.({ ok: true });
    });

    socket.on("send-chat-message", (_, ack) => {
      ack?.({ ok: true });
    });

    socket.on("webrtc-offer", (payload, ack) => {
      io.to(payload.targetId).emit("webrtc-offer", {
        senderId: socket.id,
        offer: payload.offer,
      });

      ack?.({ ok: true });
    });
  });

  await new Promise((resolve) => {
    httpServer.listen(0, "127.0.0.1", resolve);
  });

  t.after(async () => {
    for (const client of clients) {
      client.disconnect();
    }

    await new Promise((resolve) => io.close(resolve));
  });

  const url =
    "http://127.0.0.1:" + httpServer.address().port;

  async function connect() {
    const client = createClient(url, {
      transports: ["websocket"],
      reconnection: false,
      forceNew: true,
      timeout: 2000,
      autoConnect: false,
    });

    clients.push(client);

    await new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
      client.connect();
    });

    return client;
  }

  return { connect };
}

function send(client, event, payload) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout: " + event));
    }, 3000);

    function cleanup() {
      clearTimeout(timer);
      client.off("security-error", onError);
    }

    function onError(error) {
      cleanup();
      resolve({ error });
    }

    client.once("security-error", onError);

    client.emit(event, payload, (response) => {
      cleanup();
      resolve(response);
    });
  });
}

async function join(client, roomId) {
  assert.deepEqual(
    await send(client, "join-room", { roomId }),
    { ok: true }
  );
}

function offer(targetId) {
  return {
    targetId,
    offer: { type: "offer", sdp: "v=0" },
  };
}

test("real socket accepts a valid room", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  await join(client, "room-1");
});

test("real socket rejects malformed payload", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  assert.deepEqual(
    await send(client, "join-room", null),
    { error: "INVALID_EVENT" }
  );

  assert.equal(client.connected, true);

  await join(client, "room-1");
});

test("real socket rejects invalid room ID", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  assert.deepEqual(
    await send(client, "join-room", {
      roomId: "../invalid",
    }),
    { error: "INVALID_ROOM_ID" }
  );
});

test("real socket rejects chat before joining", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  assert.deepEqual(
    await send(client, "send-chat-message", {
      roomId: "room-1",
      message: { text: "Hello" },
    }),
    { error: "ROOM_REQUIRED" }
  );
});

test("real socket accepts authorized chat", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  await join(client, "room-1");

  assert.deepEqual(
    await send(client, "send-chat-message", {
      roomId: "room-1",
      message: { text: "Hello" },
    }),
    { ok: true }
  );
});

test("real socket blocks cross-room chat", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  await join(client, "room-1");

  assert.deepEqual(
    await send(client, "send-chat-message", {
      roomId: "room-2",
      message: { text: "Hello" },
    }),
    { error: "ROOM_MISMATCH" }
  );
});

test("real socket forwards authorized offers", async (t) => {
  const env = await createEnvironment(t);

  const sender = await env.connect();
  const receiver = await env.connect();

  await join(sender, "room-1");
  await join(receiver, "room-1");

  const received = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Offer not received"));
    }, 3000);

    receiver.once("webrtc-offer", (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });

  const [response, payload] = await Promise.all([
    send(sender, "webrtc-offer", offer(receiver.id)),
    received,
  ]);

  assert.deepEqual(response, { ok: true });

  assert.equal(payload.senderId, sender.id);
  assert.equal(payload.offer.type, "offer");
});

test("real socket blocks cross-room offers", async (t) => {
  const env = await createEnvironment(t);

  const sender = await env.connect();
  const receiver = await env.connect();

  await join(sender, "room-1");
  await join(receiver, "room-2");

  assert.deepEqual(
    await send(sender, "webrtc-offer", offer(receiver.id)),
    { error: "INVALID_WEBRTC_DESCRIPTION" }
  );
});

test("real socket blocks signaling to itself", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  await join(client, "room-1");

  assert.deepEqual(
    await send(client, "webrtc-offer", offer(client.id)),
    { error: "INVALID_WEBRTC_DESCRIPTION" }
  );
});

test("real socket enforces chat rate limit", async (t) => {
  const env = await createEnvironment(t);
  const client = await env.connect();

  await join(client, "room-1");

  const payload = {
    roomId: "room-1",
    message: { text: "Hello" },
  };

  for (let i = 0; i < 30; i++) {
    assert.deepEqual(
      await send(client, "send-chat-message", payload),
      { ok: true }
    );
  }

  assert.deepEqual(
    await send(client, "send-chat-message", payload),
    { error: "RATE_LIMITED" }
  );
});
