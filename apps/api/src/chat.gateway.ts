import { ConnectedSocket, MessageBody, OnGatewayConnection, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import { AuthService } from "./auth.service";
import { PrismaService } from "./prisma.service";
import { SocialService } from "./social.service";

@WebSocketGateway({ path: "/chat", cors: { origin: true } })
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
    private readonly social: SocialService,
  ) {
    this.social.sink = {
      emit: (matchId, message) => this.server?.to(matchId).emit("message", message),
    };
  }

  handleConnection(client: Socket): void {
    const token = String(client.handshake.auth?.token ?? "");
    try {
      const userId = this.auth.userIdFrom(token);
      client.data.userId = userId;
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage("join")
  async join(@ConnectedSocket() client: Socket, @MessageBody() matchId: string): Promise<void> {
    const userId = client.data.userId as string | undefined;
    if (!userId || typeof matchId !== "string") return;
    const match = await this.prisma.match.findFirst({
      where: { id: matchId, unmatchedAt: null, OR: [{ userA: userId }, { userB: userId }] },
    });
    if (match) await client.join(matchId);
  }
}
