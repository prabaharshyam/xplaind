"""The price list of the lesson, loaded without and with settings, and the page counts."""
import io
import pandas as pd
RAW = ('Price list, pharmacy\nitem_code,supplier,price,date\n000412,José,"1,250.00",05/11/2026\n000087,Müller,"14.50",06/11/2026\n'
       '000951,Lindqvist,"2,980.00",2026-11-12\n').encode("utf-8-sig")
print("1. as it is: the columns are called", list(pd.read_csv(io.BytesIO(RAW)).columns), "and there is no error")
a = pd.read_csv(io.BytesIO(RAW), skiprows=1, encoding="latin-1"); print("2. top line skipped, wrong book\n", a, "\n", a.dtypes.to_dict())
b = pd.read_csv(io.BytesIO(RAW), skiprows=1, encoding="utf-8-sig", dtype={"item_code": str}, thousands=",")
b["date"] = pd.to_datetime(b["date"], format="%d/%m/%Y", errors="coerce"); print("3. four settings\n", b, "\n empty dates:", b["date"].isna().sum())
print(2086 + 230 + 20 + 64)
