import { ServerReport } from "./ServerReport"

export default class A08 extends ServerReport {
    override name = "ส่งออกข้อมูลพนักงาน (Mobile Migration)"
    override description =
        "Exports full employee master data (code, personal info, department, bank account, contact, tax deductions, and scan code) for migrating to the mobile system."
    override query = `
      SELECT
        comCode,
        empCode,
        taxId,
        prefix,
        name,
        surName,
        nickName,
        birthDate,
        department,
        timeCode,
        beginDate,
        endDate,
        empType,
        bankAccount,
        address,
        phone,
        extPhone,
        lineId,
        supplier,
        childAll,
        childEdu,
        isSpouse,
        isChildShare,
        isExcSocialIns,
        deductInsure,
        deductHome,
        deductElse,
        scanCode
      FROM employee
      WHERE comCode = ?
      ORDER BY empCode`

    public override getParams(): Record<string, string> {
        return { comCode: "" }
    }

    protected override define(): void {
        this.BASE_PAGE_CONFIG.pageOrientation = "landscape"

        const content: any[] = []

        if (!this.data || this.data.length === 0) {
            content.push({
                text: "ไม่พบข้อมูลพนักงาน",
                alignment: "center",
                margin: [0, 20, 0, 0],
            })
            this.docDefinition = { content }
            return
        }

        content.push({
            fontSize: 8,
            layout: {
                ...this.DEFAULT_TABLE_LAYOUT,
                paddingLeft: () => 2,
                paddingRight: () => 2,
            },
            table: {
                headerRows: 1,
                widths: ["auto", "auto", "*", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto"],
                body: [
                    [
                        { text: "#", style: "tableHeader", fontSize: 8, alignment: "right" },
                        { text: "รหัส", style: "tableHeader", fontSize: 8 },
                        { text: "ชื่อ-สกุล", style: "tableHeader", fontSize: 8 },
                        { text: "ชื่อเล่น", style: "tableHeader", fontSize: 8 },
                        { text: "แผนก", style: "tableHeader", fontSize: 8 },
                        { text: "ประเภท", style: "tableHeader", fontSize: 8 },
                        { text: "เบอร์โทร", style: "tableHeader", fontSize: 8 },
                        { text: "Line ID", style: "tableHeader", fontSize: 8 },
                        { text: "Scan Code", style: "tableHeader", fontSize: 8 },
                        { text: "วันเริ่มงาน", style: "tableHeader", fontSize: 8 },
                        { text: "วันลาออก", style: "tableHeader", fontSize: 8 },
                    ],
                    ...this.data.map((record: any, index: number) => {
                        const fullName = `${record.prefix || ""} ${record.name || ""} ${record.surName || ""}`.trim()
                        return [
                            { text: `${index + 1}`, alignment: "right" },
                            record.empCode ?? "-",
                            fullName || "-",
                            record.nickName || "-",
                            record.department || "-",
                            record.empType || "-",
                            record.phone || "-",
                            record.lineId || "-",
                            record.scanCode || "-",
                            record.beginDate || "-",
                            record.endDate || "-",
                        ]
                    }),
                ],
            },
        })

        content.push({
            text: `Total: ${this.data.length} employees`,
            bold: true,
            margin: [0, 10, 0, 0],
        })

        this.docDefinition = { content }
    }
}
