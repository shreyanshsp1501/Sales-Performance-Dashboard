"""
Sample Superstore - Data Cleaning & Sales Analysis
--------------------------------------------------
Reads Dataset/Sample - Superstore.csv, cleans duplicates/missing values/dates,
prints sales, profit, product, category, region & yearly analysis,
and saves Dataset/superstore_cleaned.csv + Dashboard/dashboard_data.js.
"""

import json
import os
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_CSV = os.path.join(BASE_DIR, "Dataset", "Sample - Superstore.csv")
CLEAN_CSV = os.path.join(BASE_DIR, "Dataset", "superstore_cleaned.csv")
DASHBOARD_JS = os.path.join(BASE_DIR, "Dashboard", "dashboard_data.js")


def main():
    # 1. Load raw Sample Superstore dataset
    df = pd.read_csv(RAW_CSV, encoding="windows-1252", dtype={"Postal Code": "string"})
    raw_rows = len(df)

    # 2. Handle missing values and remove exact duplicate records (ignoring Row ID)
    df = df.dropna(subset=["Order ID", "Order Date", "Customer ID", "Product ID", "Sales", "Profit", "Quantity"]).copy()
    df["Postal Code"] = df["Postal Code"].fillna("00000").astype(str).str.strip().str.replace(r"\.0$", "", regex=True).str.zfill(5)

    cols_without_rowid = [c for c in df.columns if c != "Row ID"]
    duplicates_removed = int(df.duplicated(subset=cols_without_rowid, keep="first").sum())
    df = df.drop_duplicates(subset=cols_without_rowid, keep="first").copy()

    # 3. Trim spaces in text columns and parse dates cleanly
    for col in ["Order ID", "Ship Mode", "Customer ID", "Customer Name", "Segment", "Country", "City", "State", "Region", "Product ID", "Category", "Sub-Category", "Product Name"]:
        df[col] = df[col].astype(str).str.strip()

    df["Order Date"] = pd.to_datetime(df["Order Date"], format="mixed")
    df["Ship Date"] = pd.to_datetime(df["Ship Date"], format="mixed")
    df["Order Year"] = df["Order Date"].dt.year
    df["Order Year-Month"] = df["Order Date"].dt.strftime("%Y-%m")
    df = df.sort_values(["Order Date", "Order ID"]).reset_index(drop=True)

    # 4. Save cleaned CSV
    out_df = df.copy()
    out_df["Order Date"] = out_df["Order Date"].dt.strftime("%Y-%m-%d")
    out_df["Ship Date"] = out_df["Ship Date"].dt.strftime("%Y-%m-%d")
    out_df.to_csv(CLEAN_CSV, index=False)

    # 5. Export data for HTML/CSS/JS Dashboard
    dash_df = df[["Order ID", "Order Year", "Order Year-Month", "Customer ID", "Segment", "Region", "Category", "Product Name", "Sales", "Profit", "Quantity"]].rename(
        columns={"Order ID": "o", "Order Year": "y", "Order Year-Month": "ym", "Customer ID": "cid", "Segment": "seg", "Region": "reg", "Category": "cat", "Product Name": "prod", "Sales": "sales", "Profit": "profit", "Quantity": "qty"}
    )
    dash_df["sales"] = dash_df["sales"].round(4)
    dash_df["profit"] = dash_df["profit"].round(4)
    with open(DASHBOARD_JS, "w", encoding="utf-8") as f:
        f.write("window.SUPERSTORE_DATA = ")
        json.dump(dash_df.to_dict(orient="records"), f, separators=(",", ":"))
        f.write(";\n")

    # 6. Print Python (Pandas & NumPy) Analysis
    total_sales = np.round(df["Sales"].sum(), 2)
    total_profit = np.round(df["Profit"].sum(), 2)
    print(f"Rows: {raw_rows:,} raw -> {duplicates_removed} duplicate removed -> {len(df):,} clean")
    print(f"Total Sales: ${total_sales:,.2f} | Total Profit: ${total_profit:,.2f} | Margin: {total_profit / total_sales * 100:.2f}%")
    print(f"Total Orders: {df['Order ID'].nunique():,} | Total Quantity: {int(df['Quantity'].sum()):,} | Total Customers: {df['Customer ID'].nunique():,}")

    print("\n--- Yearly Analysis ---")
    print(df.groupby("Order Year").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Orders=("Order ID", "nunique")).round(2))

    print("\n--- Region-wise Analysis ---")
    print(df.groupby("Region").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Orders=("Order ID", "nunique")).sort_values("Sales", ascending=False).round(2))

    print("\n--- Category-wise Analysis ---")
    print(df.groupby("Category").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Quantity=("Quantity", "sum")).sort_values("Sales", ascending=False).round(2))

    print("\n--- Segment-wise Analysis ---")
    print(df.groupby("Segment").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Customers=("Customer ID", "nunique")).sort_values("Sales", ascending=False).round(2))

    print("\n--- Top 10 Products ---")
    print(df.groupby("Product Name")["Sales"].sum().sort_values(ascending=False).head(10).round(2))


if __name__ == "__main__":
    main()
