# Sales Performance Dashboard (Sample Superstore)

A clean, beginner-friendly **Sales Performance Dashboard** built using the actual **Sample - Superstore** dataset (`9,994` raw records -> `9,993` cleaned records).

---

## Technologies Used
- **Python (`pandas`, `numpy`)**: Data cleaning (duplicate removal, date standardization, postal code formatting) and sales/profit analysis.
- **Oracle SQL**: Relational tables (`stg_superstore`, `dim_customers`, `dim_products`, `dim_locations`, `fact_orders`), `JOIN` and `GROUP BY` queries, and Power BI reporting views.
- **HTML, CSS & JavaScript**: Clean white-and-blue interactive dashboard with 5 KPI cards, 5 SVG charts, and 4 dynamic filters (`Year`, `Region`, `Category`, `Segment`).
- **Power BI**: Separate report guide (`Power BI/Power_BI_Setup_Guide.md`) and DAX measures (`Power BI/dax_measures.dax`).

---

## Project Structure
```
Sample-Superstore-Sales-Dashboard/
├── Dataset/
│   ├── Sample - Superstore.csv          # Downloaded Sample Superstore dataset (9,994 rows)
│   └── superstore_cleaned.csv           # Cleaned dataset (9,993 rows)
├── Python/
│   ├── data_cleaning_and_analysis.py    # Cleaning, analysis & Dashboard data export
│   └── superstore_analysis.ipynb        # Jupyter notebook walkthrough
├── SQL/
│   ├── 01_create_tables.sql             # Oracle DDL + INSERT load from staging
│   └── 02_sales_queries_and_views.sql   # Analytical queries (JOIN, GROUP BY) & views
├── Dashboard/
│   ├── index.html                       # Interactive dashboard page
│   ├── style.css                        # White background & blue theme
│   ├── app.js                           # Dynamic filters, KPIs & SVG charts
│   └── dashboard_data.js                # Cleaned dataset exported for offline browser use
├── Power BI/
│   ├── dax_measures.dax                 # DAX formulas for KPIs
│   └── Power_BI_Setup_Guide.md          # Step-by-step guide to build & save .pbix
├── requirements.txt
└── README.md
```

---

## Verified Key Results
- **Cleaned Rows**: `9,993` (`1` exact duplicate removed from `9,994` raw rows)
- **Total Sales**: `$2,296,919.49`
- **Total Profit**: `$286,409.08` (`12.47%` profit margin)
- **Total Orders**: `5,009` | **Total Quantity**: `37,871` | **Total Customers**: `793`
- **Top Region**: West (`$725,457.82`) | **Top Category**: Technology (`$836,154.03`) | **Top Segment**: Consumer (`$1,161,401.34`)

---

## How to Run
1. **Run Python Analysis**:
   ```powershell
   pip install -r requirements.txt
   python Python/data_cleaning_and_analysis.py
   ```
2. **Open the Interactive Dashboard**:
   - Double-click `Dashboard/index.html` in Chrome/Edge (works offline immediately).
3. **Run Oracle SQL**:
   - Execute `SQL/01_create_tables.sql` in Oracle SQL Developer / SQL*Plus, import `Dataset/superstore_cleaned.csv` into `stg_superstore`, and run `SQL/02_sales_queries_and_views.sql`.
4. **Build the Separate Power BI Report**:
   - Follow `Power BI/Power_BI_Setup_Guide.md` and use `Power BI/dax_measures.dax` in Power BI Desktop to save `Power BI/Sales_Performance_Dashboard.pbix`.
