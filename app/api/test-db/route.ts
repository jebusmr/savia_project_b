import net from "node:net";

function testTcp(host: string, port: number, timeout = 10000) {
  return new Promise((resolve) => {
    const started = Date.now();
    const socket = net.createConnection({ host, port });

    const finish = (result: object) => {
      socket.destroy();

      resolve({
        host,
        port,
        elapsedMs: Date.now() - started,
        ...result,
      });
    };

    socket.setTimeout(timeout);

    socket.once("connect", () => {
      finish({ tcp: "connected" });
    });

    socket.once("timeout", () => {
      finish({ tcp: "timeout" });
    });

    socket.once("error", (error: NodeJS.ErrnoException) => {
      finish({
        tcp: "error",
        code: error.code ?? "UNKNOWN",
        message: error.message,
      });
    });
  });
}

export async function GET() {
  const results = await Promise.all([
    testTcp("127.0.0.1", 3306),
    testTcp("localhost", 3306),
    testTcp("srv577.hstgr.io", 3306),
  ]);

  return Response.json({
    success: true,
    results,
  });
}