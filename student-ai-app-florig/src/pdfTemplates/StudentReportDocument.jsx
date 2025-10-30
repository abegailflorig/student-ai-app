import { Page, Text, View, Document, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 12,
    color: "#311B92",
    backgroundColor: "#FAF8FF",
  },
  header: {
    backgroundColor: "#7E57C2",
    padding: 12,
    borderRadius: 6,
    textAlign: "center",
    marginBottom: 20,
  },
  headerText: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  section: {
    marginBottom: 16,
  },
  subtitle: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#4A148C",
    marginBottom: 6,
    borderBottomWidth: 1.5,
    borderBottomColor: "#B39DDB",
    paddingBottom: 3,
  },
  summaryBox: {
    backgroundColor: "#F3E5F5",
    borderRadius: 8,
    padding: 10,
    borderLeftWidth: 5,
    borderLeftColor: "#7B1FA2",
    shadowColor: "#B39DDB",
    shadowOpacity: 0.4,
    shadowRadius: 3,
  },
  summaryText: {
    lineHeight: 1.5,
    color: "#4527A0",
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: "#B39DDB",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#E1BEE7",
    paddingVertical: 6,
  },
  tableHeaderText: {
    flex: 1,
    textAlign: "center",
    fontWeight: "bold",
    color: "#4A148C",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 5,
  },
  tableCell: {
    flex: 1,
    textAlign: "center",
    color: "#311B92",
  },
  tableRowEven: {
    backgroundColor: "#F8F5FC",
  },
  tableRowOdd: {
    backgroundColor: "#F3E5F5",
  },
  statusPassed: {
    color: "#2E7D32",
    fontWeight: "bold",
  },
  statusFailed: {
    color: "#C62828",
    fontWeight: "bold",
  },
});

export default function StudentReportDocument({ report }) {
  if (!report) return null;

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <View style={styles.header}>
          <Text style={styles.headerText}>
            AI Analysis Report – {report.subject?.subject_name || "Unknown Subject"}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}> Summary</Text>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryText}>
              {report.analysis || "No analysis available."}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}> Passed Students</Text>
          <Text>
            {report.passedStudents?.length > 0
              ? report.passedStudents.join(", ")
              : "No students passed."}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}> Failed Students</Text>
          <Text>
            {report.failedStudents?.length > 0
              ? report.failedStudents.join(", ")
              : "No students failed."}
          </Text>
        </View>

        {/* Table */}
        <View style={styles.section}>
          <Text style={styles.subtitle}> Overall Grades</Text>
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              {["Student", "Prelim", "Midterm", "Semifinal", "Final", "Overall", "Status"].map(
                (header, i) => (
                  <Text key={i} style={styles.tableHeaderText}>
                    {header}
                  </Text>
                )
              )}
            </View>

            {(report.results || []).map((r, i) => (
              <View
                key={i}
                style={[
                  styles.tableRow,
                  i % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                ]}
              >
                <Text style={styles.tableCell}>{r.name}</Text>
                <Text style={styles.tableCell}>{r.prelim ?? "-"}</Text>
                <Text style={styles.tableCell}>{r.midterm ?? "-"}</Text>
                <Text style={styles.tableCell}>{r.semifinal ?? "-"}</Text>
                <Text style={styles.tableCell}>{r.final ?? "-"}</Text>
                <Text style={styles.tableCell}>{r.overall}</Text>
                <Text
                  style={[
                    styles.tableCell,
                    r.status === "Passed"
                      ? styles.statusPassed
                      : styles.statusFailed,
                  ]}
                >
                  {r.status}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
