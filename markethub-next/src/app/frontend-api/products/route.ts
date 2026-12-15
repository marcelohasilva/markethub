import { NextResponse } from "next/server";

const DEFAULT_API_BASE_URL = "http://markethub-api:3000";

export async function GET() {
  const baseUrl = (
    process.env.INTERNAL_API_BASE_URL ?? DEFAULT_API_BASE_URL
  ).replace(/\/$/, "");

  try {
    const response = await fetch(`${baseUrl}/v1/products`, {
      cache: "no-store",
    });
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { message: "Não foi possível acessar a API de produtos.", details: message },
      { status: 502 },
    );
  }
}
