import openpyxl

wb = openpyxl.load_workbook('backend/data/verified-disclosures/44_samco_arbitrage_2026_10.xlsx', data_only=True)
print("Samco sheets:", wb.sheetnames)
ws = wb.active
for r in range(1, 20):
    for c in range(1, 10):
        val = ws.cell(r, c).value
        if val and any(w in str(val).lower() for w in ['benchmark', 'index', 'nifty', 'arbitrage']):
            print(f"R{r}C{c}: {val}")
