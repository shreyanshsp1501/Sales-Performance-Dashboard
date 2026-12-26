# Power BI Setup Guide (Separate `.pbix` Deliverable)

Follow these simple steps in **Power BI Desktop** to build the Power BI Sales Performance Report using the cleaned dataset or Oracle SQL views.

---

## Step 1: Load the Data
- **Option A (From Cleaned CSV — Fastest)**:
  1. Open **Power BI Desktop** -> **Home -> Get Data -> Text/CSV**.
  2. Select `Dataset/superstore_cleaned.csv` and click **Load**.
  3. In **Data View**, verify `Order Date` and `Ship Date` are typed as **Date**, `Postal Code` as **Text**, and `Sales` / `Profit` as **Decimal Number / Currency**.
- **Option B (From Oracle Database)**:
  1. Run `SQL/01_create_tables.sql`, load `Dataset/superstore_cleaned.csv` with `SQL/02_load_superstore.ctl`, and run `SQL/03_sales_queries_and_views.sql`.
  2. In Power BI Desktop -> **Get Data -> Oracle database**, connect to your Oracle instance, and load `VW_SUPERSTORE_DASHBOARD`.

---

## Step 2: Create the DAX Measures
1. In the **Fields** pane, right-click `superstore_cleaned` -> **New measure**.
2. Create each measure from `Power BI/dax_measures.dax`:
   - `Total Sales` (Expected unfiltered: **`$2,296,919.49`**)
   - `Total Profit` (Expected unfiltered: **`$286,409.08`**)
   - `Profit Margin %` (Format as Percentage, 2 decimals -> **`12.47%`**)
   - `Total Orders` (Expected unfiltered: **`5,009`**)
   - `Total Quantity` (Expected unfiltered: **`37,871`**)
   - `Total Customers` (Expected unfiltered: **`793`**)

---

## Step 3: Build the Report Layout (White Background + Blue Theme)
1. **Canvas Theme**: Keep a clean **White** page background and use **Blue** (`#2563EB` / `#1D4ED8`) for chart bars, lines, and card accents.
2. **Add 4 Slicers (Filters)** across the top or left:
   - **Year**: `Order Year` (Dropdown or Tile)
   - **Region**: `Region` (Dropdown)
   - **Category**: `Category` (Dropdown)
   - **Segment**: `Segment` (Dropdown)
3. **Add 5 KPI Cards** across the top row:
   - `Total Sales` | `Total Profit` | `Total Orders` | `Total Quantity` | `Total Customers`
4. **Add the 5 Charts**:
   - **Monthly Sales Trend** (*Line Chart*): X-axis = `Order Year-Month` (sorted ascending), Y-axis = `Total Sales`.
   - **Region-wise Sales** (*Clustered Bar Chart*): Y-axis = `Region`, X-axis = `Total Sales`.
   - **Category-wise Sales** (*Clustered Column Chart*): X-axis = `Category`, Y-axis = `Total Sales` (optional drill-down by adding `Sub-Category` under `Category`).
   - **Top 10 Products** (*Clustered Bar Chart*): Y-axis = `Product Name`, X-axis = `Total Sales`, Visual-level filter -> `Product Name` **Top N = 10** by `Total Sales`.
   - **Segment-wise Sales** (*Clustered Column or Donut Chart*): Legend/Axis = `Segment`, Values = `Total Sales`.

---

## Step 4: Verify & Save `.pbix`
1. Clear all slicers and verify the 5 KPI cards match the Python & Oracle SQL totals (`$2,296,919.49` sales, `$286,409.08` profit, `5,009` orders, `37,871` quantity, `793` customers).
2. Save the file inside this folder as `Power BI/Sales_Performance_Dashboard.pbix`.
