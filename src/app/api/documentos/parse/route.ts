import { NextResponse } from "next/server";
import { getRole } from "@/lib/auth";
import { checkPermission } from "@/lib/permissions";

const MAX_SIZE = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const role = await getRole();
  if (!role || !checkPermission(role, "proyectos", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No se adjuntó ningún archivo" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "El archivo supera el límite de 10 MB" }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const buffer = Buffer.from(await file.arrayBuffer());
  let markdown = "";

  try {
    if (ext === "pdf") {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: new Uint8Array(buffer) });
      const result = await parser.getText();
      markdown = result.text;
    } else if (ext === "docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      markdown = result.value;
    } else if (["txt", "md", "markdown"].includes(ext)) {
      markdown = buffer.toString("utf-8");
    } else if (ext === "html" || ext === "htm") {
      markdown = buffer
        .toString("utf-8")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    } else {
      return NextResponse.json(
        { error: "Formato no soportado. Usá PDF, DOCX, TXT, MD o HTML." },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Error al procesar el archivo" }, { status: 500 });
  }

  return NextResponse.json({
    markdown: markdown.trim(),
    filename: file.name,
    size: file.size,
    type: ext,
  });
}
