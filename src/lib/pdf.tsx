import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";

// ── Styles ────────────────────────────────────────────────────────────────────

const S = StyleSheet.create({
  page:         { fontFamily: "Helvetica", fontSize: 9, color: "#0F172A", paddingHorizontal: 40, paddingVertical: 36 },
  // Header
  header:       { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24, paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: "#1E40AF" },
  brand:        { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#1E40AF" },
  headerRight:  { alignItems: "flex-end" },
  headerLabel:  { fontSize: 8, color: "#64748B" },
  headerCode:   { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#0F172A", marginTop: 2 },
  // Section
  section:      { marginBottom: 18 },
  sectionTitle: { fontSize: 8, fontFamily: "Helvetica-Bold", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 },
  // Info grid
  infoGrid:     { flexDirection: "row", flexWrap: "wrap", gap: 0 },
  infoCell:     { width: "50%", paddingBottom: 8 },
  infoLabel:    { fontSize: 7.5, color: "#64748B", marginBottom: 2 },
  infoValue:    { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#0F172A" },
  // Progress
  progressWrap: { marginVertical: 4 },
  progressLabel:{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  progressTrack:{ height: 8, backgroundColor: "#E2E8F0", borderRadius: 4 },
  progressFill: { height: 8, borderRadius: 4 },
  // Table
  tableHeader:  { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingVertical: 5, paddingHorizontal: 8 },
  tableRow:     { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingVertical: 6, paddingHorizontal: 8 },
  tableRowLast: { flexDirection: "row", paddingVertical: 6, paddingHorizontal: 8 },
  thText:       { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: "#64748B" },
  tdText:       { fontSize: 8.5, color: "#0F172A" },
  tdMuted:      { fontSize: 8.5, color: "#64748B" },
  col1:         { width: "42%" },
  col2:         { width: "18%" },
  col3:         { width: "40%" },
  // Badge
  badge:        { borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText:    { fontSize: 7, fontFamily: "Helvetica-Bold" },
  // Footer
  footer:       { position: "absolute", bottom: 24, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#E2E8F0", paddingTop: 8 },
  footerText:   { fontSize: 7.5, color: "#94A3B8" },
});

// ── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  LEAD: "Prospecto", PROPOSAL: "Propuesta", NEGOTIATION: "Negociación",
  CONTRACT_REVIEW: "Revisión", KICKOFF: "Inicio", EXECUTION: "En ejecución",
  DELIVERY: "Entrega", CLOSED: "Cerrado", LOST: "Perdido",
};

const ACTIVITY_LABELS: Record<string, string> = {
  PENDING: "Pendiente", IN_PROGRESS: "En curso", COMPLETED: "Completada",
  DELAYED: "Atrasada", BLOCKED: "Bloqueada",
};

const PROGRESS_COLOR = (p: number) =>
  p >= 80 ? "#16A34A" : p >= 40 ? "#1E40AF" : "#F59E0B";

const fmt = (d: Date | null) =>
  d ? d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";

// ── PDF Document ──────────────────────────────────────────────────────────────

type Activity = {
  name:            string;
  status:          string;
  progressPercent: number;
  completedTasks:  number;
  totalTasks:      number;
};

type ProjectData = {
  code:         string;
  name:         string;
  description:  string | null;
  status:       string;
  startDate:    Date | null;
  endDate:      Date | null;
  clientName:   string;
  managerName:  string | null;
  activities:   Activity[];
  overallProgress: number;
};

function ProjectReportDoc({ data }: { data: ProjectData }) {
  const now = new Date();

  return (
    <Document title={`Reporte — ${data.code}`} author="GestorIC">
      <Page size="A4" style={S.page}>

        {/* ── Header ── */}
        <View style={S.header}>
          <Text style={S.brand}>GestorIC</Text>
          <View style={S.headerRight}>
            <Text style={S.headerLabel}>Reporte de avance</Text>
            <Text style={S.headerCode}>{data.code}</Text>
            <Text style={[S.headerLabel, { marginTop: 2 }]}>
              Generado {fmt(now)}
            </Text>
          </View>
        </View>

        {/* ── Project Info ── */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>Información del proyecto</Text>
          <View style={S.infoGrid}>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Nombre</Text>
              <Text style={S.infoValue}>{data.name}</Text>
            </View>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Cliente</Text>
              <Text style={S.infoValue}>{data.clientName}</Text>
            </View>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Estado</Text>
              <Text style={S.infoValue}>{STATUS_LABELS[data.status] ?? data.status}</Text>
            </View>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Gerente</Text>
              <Text style={S.infoValue}>{data.managerName ?? "—"}</Text>
            </View>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Fecha inicio</Text>
              <Text style={S.infoValue}>{fmt(data.startDate)}</Text>
            </View>
            <View style={S.infoCell}>
              <Text style={S.infoLabel}>Fecha fin estimada</Text>
              <Text style={S.infoValue}>{fmt(data.endDate)}</Text>
            </View>
          </View>
          {data.description && (
            <View style={{ marginTop: 4 }}>
              <Text style={S.infoLabel}>Descripción</Text>
              <Text style={[S.tdText, { marginTop: 2 }]}>{data.description}</Text>
            </View>
          )}
        </View>

        {/* ── Overall Progress ── */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>Avance general</Text>
          <View style={S.progressWrap}>
            <View style={S.progressLabel}>
              <Text style={S.tdMuted}>
                {data.activities.length} actividad{data.activities.length !== 1 ? "es" : ""}
              </Text>
              <Text style={{ fontSize: 14, fontFamily: "Helvetica-Bold", color: PROGRESS_COLOR(data.overallProgress) }}>
                {data.overallProgress}%
              </Text>
            </View>
            <View style={S.progressTrack}>
              <View style={[S.progressFill, {
                width: `${data.overallProgress}%`,
                backgroundColor: PROGRESS_COLOR(data.overallProgress),
              }]} />
            </View>
          </View>
        </View>

        {/* ── Activities ── */}
        {data.activities.length > 0 && (
          <View style={S.section}>
            <Text style={S.sectionTitle}>Actividades</Text>
            <View style={{ borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 4, overflow: "hidden" }}>
              {/* Table header */}
              <View style={S.tableHeader}>
                <Text style={[S.thText, S.col1]}>Actividad</Text>
                <Text style={[S.thText, S.col2]}>Estado</Text>
                <Text style={[S.thText, S.col3]}>Avance</Text>
              </View>
              {/* Rows */}
              {data.activities.map((a, i) => (
                <View
                  key={i}
                  style={i < data.activities.length - 1 ? S.tableRow : S.tableRowLast}
                >
                  <View style={S.col1}>
                    <Text style={S.tdText}>{a.name}</Text>
                    {a.totalTasks > 0 && (
                      <Text style={[S.tdMuted, { fontSize: 7.5, marginTop: 1 }]}>
                        {a.completedTasks}/{a.totalTasks} tareas
                      </Text>
                    )}
                  </View>
                  <View style={S.col2}>
                    <Text style={[S.tdMuted, { fontSize: 8 }]}>
                      {ACTIVITY_LABELS[a.status] ?? a.status}
                    </Text>
                  </View>
                  <View style={[S.col3, { justifyContent: "center" }]}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <View style={[S.progressTrack, { flex: 1, height: 5 }]}>
                        <View style={[S.progressFill, {
                          width: `${a.progressPercent}%`,
                          height: 5,
                          backgroundColor: PROGRESS_COLOR(a.progressPercent),
                        }]} />
                      </View>
                      <Text style={{ fontSize: 8, fontFamily: "Helvetica-Bold", color: PROGRESS_COLOR(a.progressPercent), width: 28, textAlign: "right" }}>
                        {a.progressPercent}%
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Footer ── */}
        <View style={S.footer} fixed>
          <Text style={S.footerText}>GestorIC · Reporte de avance · {data.code}</Text>
          <Text style={S.footerText} render={({ pageNumber, totalPages }) =>
            `Página ${pageNumber} de ${totalPages}`
          } />
        </View>

      </Page>
    </Document>
  );
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function generateProjectReport(data: ProjectData): Promise<Buffer> {
  return renderToBuffer(<ProjectReportDoc data={data} />);
}

export type { ProjectData };
