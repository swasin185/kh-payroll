import { ServerReport } from "./ServerReport"

export default class A07 extends ServerReport {
    override name = "รายงานเวลาเข้า-ออกงานประจำวัน"
    override description =
        "Daily time in/out attendance report grouped by scan date, department, and employee for a date range, showing scan times, late minutes, work minutes, OT minutes, and status."
    override query = `
      SELECT
        e.empCode,
        e.prefix,
        e.name,
        e.surName,
        e.nickName,
        e.department,
        a.dateAt,
        a.morning,
        a.lunch_out,
        a.lunch_in,
        a.evening,
        a.night,
        a.early,
        a.lateMin1,
        a.lateMin2,
        a.workMin,
        a.otMin,
        a.lunchMin,
        a.status
      FROM employee e
      INNER JOIN attendance a ON e.comCode = a.comCode AND e.empCode = a.empCode
      WHERE e.comCode = ?
        AND a.dateAt BETWEEN ? AND ?
        AND (? IS NULL OR ? = '0' OR e.empCode = ?)
      ORDER BY a.dateAt, e.department, e.empCode`

    public override getParams(): Record<string, string> {
        return { comCode: "", startDate: "", endDate: "", fromId: "" }
    }

    protected override mapQueryParams(inputParams: Record<string, string>): Array<string | undefined> {
        this.params = inputParams
        return [inputParams.comCode, inputParams.startDate, inputParams.endDate, inputParams.fromId, inputParams.fromId, inputParams.fromId]
    }

    private sumTotals(records: any[]) {
        return records.reduce(
            (acc, r) => {
                acc.late += (Number(r.lateMin1) || 0) + (Number(r.lateMin2) || 0)
                acc.work += Number(r.workMin) || 0
                acc.ot += Number(r.otMin) || 0
                return acc
            },
            { late: 0, work: 0, ot: 0 },
        )
    }

    private readonly scanHeaders = [
        { text: "เข้าเช้า", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "พักเที่ยง", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "กลับเที่ยง", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "ออกเย็น", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "ออกค่ำ", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "ข้ามวัน", style: "tableHeader", fontSize: 8, alignment: "center" },
        { text: "สาย", style: "tableHeader", fontSize: 8, alignment: "right" },
        { text: "ทำงาน", style: "tableHeader", fontSize: 8, alignment: "right" },
        { text: "OT", style: "tableHeader", fontSize: 8, alignment: "right" },
        { text: "สถานะ", style: "tableHeader", fontSize: 8 },
    ]

    private formatScanCells(record: any) {
        const lateTotal = (Number(record.lateMin1) || 0) + (Number(record.lateMin2) || 0)
        return [
            { text: record.morning || "-", alignment: "center" },
            { text: record.lunch_out || "-", alignment: "center" },
            { text: record.lunch_in || "-", alignment: "center" },
            { text: record.evening || "-", alignment: "center" },
            { text: record.night || "-", alignment: "center" },
            { text: record.early || "-", alignment: "center" },
            { text: lateTotal > 0 ? `${lateTotal}` : "-", alignment: "right" },
            {
                text: record.workMin !== null && record.workMin !== undefined ? `${record.workMin}` : "-",
                alignment: "right",
            },
            {
                text: record.otMin !== null && record.otMin !== undefined && record.otMin > 0 ? `${record.otMin}` : "-",
                alignment: "right",
            },
            record.status || "-",
        ]
    }

    private buildTable(widths: string[], headerRow: any[], bodyRows: any[][]) {
        return {
            fontSize: 8,
            layout: {
                ...this.DEFAULT_TABLE_LAYOUT,
                paddingLeft: () => 2,
                paddingRight: () => 2,
            },
            table: {
                headerRows: 1,
                widths,
                body: [headerRow, ...bodyRows],
            },
        }
    }

    private buildAttendanceTable(records: any[]) {
        return this.buildTable(
            ["auto", "auto", "*", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto"],
            [
                { text: "#", style: "tableHeader", fontSize: 8, alignment: "right" },
                { text: "รหัส", style: "tableHeader", fontSize: 8 },
                { text: "ชื่อ-สกุล", style: "tableHeader", fontSize: 8 },
                ...this.scanHeaders,
            ],
            records.map((record: any, index: number) => {
                const fullName = `${record.prefix || ""} ${record.name || ""} ${record.surName || ""}`.trim()
                return [
                    { text: `${index + 1}`, alignment: "right" },
                    record.empCode || "-",
                    fullName || "-",
                    ...this.formatScanCells(record),
                ]
            }),
        )
    }

    private buildEmployeeDateTable(records: any[]) {
        return this.buildTable(
            ["auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "*"],
            [
                { text: "#", style: "tableHeader", fontSize: 8, alignment: "right" },
                { text: "วันที่", style: "tableHeader", fontSize: 8 },
                ...this.scanHeaders,
            ],
            records.map((record: any, index: number) => [
                { text: `${index + 1}`, alignment: "right" },
                record.dateAt || "-",
                ...this.formatScanCells(record),
            ]),
        )
    }

    private buildSeparator() {
        return {
            canvas: [
                {
                    type: "line",
                    x1: 0,
                    y1: 5,
                    x2: 535,
                    y2: 5,
                    lineWidth: 1,
                    lineColor: "#b0b0b0",
                },
            ],
            margin: [0, 5, 0, 10],
        }
    }

    private buildByEmployee(content: any[]) {
        const grouped = Object.groupBy(this.data, (r: any) => r.empCode || "-")
        const entries = Object.entries(grouped)

        entries.forEach(([empCode, records]) => {
            const emp = records![0]
            const totals = this.sumTotals(records!)
            content.push({
                text: `พนักงาน: ${emp.prefix || ""} ${emp.name || ""} ${emp.surName || ""} (${empCode}) - แผนก: ${emp.department || "-"}`,
                style: "subheader",
                margin: [0, 4, 0, 4],
            })
            content.push(this.buildEmployeeDateTable(records!))
            content.push({
                text: `รวม ${records!.length} วัน  |  สาย: ${totals.late} นาที  |  ทำงาน: ${totals.work} นาที  |  OT: ${totals.ot} นาที`,
                alignment: "right",
                fontSize: 9,
                margin: [0, 4, 0, 4],
            })
            content.push(this.buildSeparator())
        })

        content.push({
            text: `Total: ${entries.length} employees (${this.data.length} records)`,
            bold: true,
            margin: [0, 10, 0, 0],
        })
    }

    private buildByDate(content: any[]) {
        const dateGrouped = Object.groupBy(this.data, (r: any) => r.dateAt || "-")
        const dateEntries = Object.entries(dateGrouped)

        dateEntries.forEach(([dateAt, dateRecords], dateIndex) => {
            content.push({
                text: `วันที่: ${dateAt}`,
                style: "subheader",
                bold: true,
                margin: [0, 4, 0, 6],
                ...(dateIndex > 0 ? { pageBreak: "before" } : {}),
            })

            const deptGrouped = Object.groupBy(dateRecords!, (r: any) => r.department || "-")
            const deptEntries = Object.entries(deptGrouped)

            deptEntries.forEach(([department, deptRecords]) => {
                const deptTotals = this.sumTotals(deptRecords!)
                content.push({
                    text: `แผนก: ${department} (${deptRecords!.length} คน)`,
                    style: "subheader",
                    margin: [0, 4, 0, 4],
                })
                content.push(this.buildAttendanceTable(deptRecords!))
                content.push({
                    text: `รวมแผนก ${department}: ${deptRecords!.length} คน  |  สาย: ${deptTotals.late} นาที  |  ทำงาน: ${deptTotals.work} นาที  |  OT: ${deptTotals.ot} นาที`,
                    alignment: "right",
                    fontSize: 9,
                    margin: [0, 4, 0, 4],
                })
                content.push(this.buildSeparator())
            })

            const dateTotals = this.sumTotals(dateRecords!)
            content.push({
                text: `รวมวันที่ ${dateAt}: ${dateRecords!.length} คน  |  สาย: ${dateTotals.late} นาที  |  ทำงาน: ${dateTotals.work} นาที  |  OT: ${dateTotals.ot} นาที`,
                alignment: "right",
                bold: true,
                fontSize: 9,
                margin: [0, 2, 0, 8],
            })
        })

        content.push({
            text: `Total: ${dateEntries.length} dates (${this.data.length} records)`,
            bold: true,
            margin: [0, 10, 0, 0],
        })
    }

    protected override define(): void {
        const content: any[] = []

        if (this.params.startDate || this.params.endDate) {
            content.push({
                text: `ตั้งแต่วันที่ ${this.params.startDate || "-"} ถึงวันที่ ${this.params.endDate || "-"}`,
                alignment: "center",
                margin: [0, 0, 0, 10],
            })
        }

        if (!this.data || this.data.length === 0) {
            content.push({
                text: "ไม่พบข้อมูลเวลาเข้า-ออกงาน",
                alignment: "center",
                margin: [0, 20, 0, 0],
            })
            this.docDefinition = { content }
            return
        }

        if (this.params.fromId?.trim() && this.params.fromId !== "0") {
            this.buildByEmployee(content)
        } else {
            this.buildByDate(content)
        }

        this.docDefinition = { content }
    }
}
