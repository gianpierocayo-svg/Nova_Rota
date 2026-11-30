import { NextResponse } from "next/server";
import { classificar } from "@/lib/classificar";
export async function POST(req: Request) {
  const { texto } = (await req.json()) as { texto: string };
  return NextResponse.json(await classificar(String(texto ?? "")));
}
