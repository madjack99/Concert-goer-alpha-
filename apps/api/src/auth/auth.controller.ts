import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";

const SESSION_COOKIE = "concert_session";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function readSessionToken(request: Request) {
  const prefix = `${SESSION_COOKIE}=`;
  const cookie = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice(prefix.length));
  } catch {
    return null;
  }
}

function setSessionCookie(response: Response, token: string) {
  const secure = process.env.SESSION_COOKIE_SECURE === "true" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`,
  );
  response.setHeader("Cache-Control", "no-store");
}

function clearSessionCookie(response: Response) {
  const secure = process.env.SESSION_COOKIE_SECURE === "true" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/api; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`,
  );
  response.setHeader("Cache-Control", "no-store");
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  async register(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const result = await this.authService.register(body);
    setSessionCookie(response, result.token);
    return { user: result.user };
  }

  @Post("login")
  async login(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const result = await this.authService.login(body);
    setSessionCookie(response, result.token);
    return { user: result.user };
  }

  @Get("me")
  async getCurrentUser(@Req() request: Request) {
    const token = readSessionToken(request);
    if (!token) throw new UnauthorizedException("Sign in to continue.");
    return { user: await this.authService.getUserForSession(token) };
  }

  @Put("preferences")
  async updatePreferences(@Req() request: Request, @Body() body: unknown) {
    const token = readSessionToken(request);
    if (!token) throw new UnauthorizedException("Sign in to continue.");
    const user = await this.authService.getUserForSession(token);
    return { user: await this.authService.updatePreferences(user.id, body) };
  }

  @Delete("session")
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(readSessionToken(request));
    clearSessionCookie(response);
    return { status: "ok" };
  }
}
