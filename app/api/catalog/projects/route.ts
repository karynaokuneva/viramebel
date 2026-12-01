import { NextResponse } from "next/server";

import { getCatalogProjects } from "@/lib/catalog/getProjects";

export const dynamic = "force-dynamic";

export async function GET() {
  const projects = await getCatalogProjects();

  return NextResponse.json({ projects });
}
