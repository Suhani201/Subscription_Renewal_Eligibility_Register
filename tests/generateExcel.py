import json
import os
import sys
import zipfile
from xml.sax.saxutils import escape

HEADERS = [
    "Test Case ID",
    "Engine",
    "Module",
    "Page / Screen",
    "Test Scenario",
    "Execution Steps",
    "Test Data",
    "Expected Result",
    "Actual Result",
    "Status",
    "Priority",
    "Implementation Note",
]


def col_letter(idx):
    s = ""
    while idx > 0:
        idx, rem = divmod(idx - 1, 26)
        s = chr(65 + rem) + s
    return s


def build_styles_xml():
    # Style indices:
    # 0 = default
    # 1 = header (#24476B, white bold)
    # 2 = Pass (#DCFCE7 fill, #166534 bold text)
    # 3 = Fail (#FEE2E2 fill, #991B1B bold text)
    # 4 = Not Run (#FEF3C7 fill, #92400E bold text)
    # 5 = bold total row
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="5">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FF166534"/><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FF991B1B"/><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FF92400E"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF24476B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD1D5DB"/></left>
      <right style="thin"><color rgb="FFD1D5DB"/></right>
      <top style="thin"><color rgb="FFD1D5DB"/></top>
      <bottom style="thin"><color rgb="FFD1D5DB"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="6">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
  </cellXfs>
</styleSheet>"""


def make_cell(ref, val, style_id=0):
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        return f'<c r="{ref}" s="{style_id}"><v>{val}</v></c>'
    text = escape(str(val if val is not None else ""))
    return f'<c r="{ref}" t="inlineStr" s="{style_id}"><is><t>{text}</t></is></c>'


def build_testcase_sheet_xml(rows):
    widths = [14, 12, 20, 28, 34, 34, 24, 42, 46, 12, 10, 34]
    cols_xml = "".join(
        f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>'
        for i, w in enumerate(widths)
    )
    sheet_rows = []
    # Header row
    hdr_cells = "".join(
        make_cell(f"{col_letter(c+1)}1", h, 1) for c, h in enumerate(HEADERS)
    )
    sheet_rows.append(f'<row r="1" ht="24" customHeight="1">{hdr_cells}</row>')

    for idx, row in enumerate(rows, start=2):
        status = row.get("status", "Not Run")
        status_style = 2 if status == "Pass" else (3 if status == "Fail" else 4)
        vals = [
            row["id"],
            row["engine"],
            row["module"],
            row["screen"],
            row["scenario"],
            row["steps"],
            row["testData"],
            row["expected"],
            row.get("actual", ""),
            status,
            row["priority"],
            row.get("note", "Verified in current project code"),
        ]
        cells = []
        for c, v in enumerate(vals):
            st = status_style if c == 9 else 0
            cells.append(make_cell(f"{col_letter(c+1)}{idx}", v, st))
        sheet_rows.append(f'<row r="{idx}">{"".join(cells)}</row>')

    last_row = len(rows) + 1
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>{cols_xml}</cols>
  <sheetData>{"".join(sheet_rows)}</sheetData>
  <autoFilter ref="A1:L{last_row}"/>
</worksheet>"""


def build_summary_sheet_xml(summary_rows):
    widths = [44, 16, 12, 12, 12]
    cols_xml = "".join(
        f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>'
        for i, w in enumerate(widths)
    )
    headers = ["Testing Area", "Total Cases", "Pass", "Fail", "Not Run"]
    sheet_rows = []
    hdr_cells = "".join(
        make_cell(f"{col_letter(c+1)}1", h, 1) for c, h in enumerate(headers)
    )
    sheet_rows.append(f'<row r="1" ht="24" customHeight="1">{hdr_cells}</row>')

    for idx, row in enumerate(summary_rows, start=2):
        cells = [
            make_cell(f"A{idx}", row[0], 5),
            make_cell(f"B{idx}", row[1], 5),
            make_cell(f"C{idx}", row[2], 2),
            make_cell(f"D{idx}", row[3], 3 if row[3] > 0 else 5),
            make_cell(f"E{idx}", row[4], 4 if row[4] > 0 else 5),
        ]
        sheet_rows.append(f'<row r="{idx}">{"".join(cells)}</row>')

    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>{cols_xml}</cols>
  <sheetData>{"".join(sheet_rows)}</sheetData>
  <autoFilter ref="A1:E{len(summary_rows) + 1}"/>
</worksheet>"""


def main():
    json_path = sys.argv[1]
    out_xlsx = sys.argv[2]
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    cases = data["cases"]
    engines = [
        ("All Test Cases", cases),
        ("Engine 1", [c for c in cases if c["engine"] == "Engine 1"]),
        ("Engine 2", [c for c in cases if c["engine"] == "Engine 2"]),
        ("Engine 3", [c for c in cases if c["engine"] == "Engine 3"]),
        ("Engine 4", [c for c in cases if c["engine"] == "Engine 4"]),
    ]

    summary_rows = []
    labels = {
        "Engine 1": "Engine 1 — Database & CRUD",
        "Engine 2": "Engine 2 — Eligibility Logic",
        "Engine 3": "Engine 3 — Pages, Buttons & Frontend",
        "Engine 4": "Engine 4 — Integration, Security & Usability",
    }
    for key in ["Engine 1", "Engine 2", "Engine 3", "Engine 4"]:
        sub = [c for c in cases if c["engine"] == key]
        p = sum(1 for c in sub if c["status"] == "Pass")
        fl = sum(1 for c in sub if c["status"] == "Fail")
        nr = sum(1 for c in sub if c["status"] == "Not Run")
        summary_rows.append([labels[key], len(sub), p, fl, nr])

    summary_rows.append([
        "TOTAL",
        len(cases),
        sum(r[2] for r in summary_rows),
        sum(r[3] for r in summary_rows),
        sum(r[4] for r in summary_rows),
    ])

    sheet_names = [name for name, _ in engines] + ["Summary"]

    content_types = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '<Default Extension="xml" ContentType="application/xml"/>',
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
    ]
    for i in range(1, len(sheet_names) + 1):
        content_types.append(
            f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        )
    content_types.append("</Types>")

    rels_root = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""

    wb_sheets = "".join(
        f'<sheet name="{escape(name)}" sheetId="{i+1}" r:id="rId{i+1}"/>'
        for i, name in enumerate(sheet_names)
    )
    workbook_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>{wb_sheets}</sheets>
</workbook>"""

    wb_rels = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ]
    for i in range(1, len(sheet_names) + 1):
        wb_rels.append(
            f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
        )
    wb_rels.append(
        f'<Relationship Id="rId{len(sheet_names)+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
    )
    wb_rels.append("</Relationships>")

    with zipfile.ZipFile(out_xlsx, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", "\n".join(content_types))
        zf.writestr("_rels/.rels", rels_root)
        zf.writestr("xl/workbook.xml", workbook_xml)
        zf.writestr("xl/_rels/workbook.xml.rels", "\n".join(wb_rels))
        zf.writestr("xl/styles.xml", build_styles_xml())
        for i, (_, subset) in enumerate(engines, start=1):
            zf.writestr(f"xl/worksheets/sheet{i}.xml", build_testcase_sheet_xml(subset))
        zf.writestr(f"xl/worksheets/sheet{len(sheet_names)}.xml", build_summary_sheet_xml(summary_rows))


if __name__ == "__main__":
    main()
