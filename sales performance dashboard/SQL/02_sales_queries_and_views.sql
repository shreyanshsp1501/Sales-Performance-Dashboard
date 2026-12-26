-- ============================================================================
-- 02_sales_queries_and_views.sql
-- Oracle SQL Queries (JOIN, GROUP BY, Aggregates) and Reporting Views
-- ============================================================================

-- 1. Overall KPIs
SELECT
    COUNT(DISTINCT order_id)    AS total_orders,
    COUNT(DISTINCT customer_id) AS total_customers,
    SUM(quantity)               AS total_quantity,
    ROUND(SUM(sales), 2)        AS total_sales,
    ROUND(SUM(profit), 2)       AS total_profit
FROM fact_orders;

-- 2. Yearly Sales and Profit
SELECT
    EXTRACT(YEAR FROM order_date) AS order_year,
    COUNT(DISTINCT order_id)      AS total_orders,
    ROUND(SUM(sales), 2)          AS total_sales,
    ROUND(SUM(profit), 2)         AS total_profit
FROM fact_orders
GROUP BY EXTRACT(YEAR FROM order_date)
ORDER BY order_year;

-- 3. Monthly Sales Trend
SELECT
    TO_CHAR(order_date, 'YYYY-MM') AS year_month,
    ROUND(SUM(sales), 2)           AS total_sales,
    ROUND(SUM(profit), 2)          AS total_profit
FROM fact_orders
GROUP BY TO_CHAR(order_date, 'YYYY-MM')
ORDER BY year_month;

-- 4. Region-wise Sales (JOIN + GROUP BY)
SELECT
    l.region,
    COUNT(DISTINCT f.order_id) AS total_orders,
    ROUND(SUM(f.sales), 2)     AS total_sales,
    ROUND(SUM(f.profit), 2)    AS total_profit
FROM fact_orders f
JOIN dim_locations l ON l.location_id = f.location_id
GROUP BY l.region
ORDER BY total_sales DESC;

-- 5. Category-wise Sales (JOIN + GROUP BY)
SELECT
    p.category,
    SUM(f.quantity)         AS total_quantity,
    ROUND(SUM(f.sales), 2)  AS total_sales,
    ROUND(SUM(f.profit), 2) AS total_profit
FROM fact_orders f
JOIN dim_products p ON p.product_id = f.product_id
GROUP BY p.category
ORDER BY total_sales DESC;

-- 6. Segment-wise Sales (JOIN + GROUP BY)
SELECT
    c.segment,
    COUNT(DISTINCT c.customer_id) AS total_customers,
    ROUND(SUM(f.sales), 2)        AS total_sales,
    ROUND(SUM(f.profit), 2)       AS total_profit
FROM fact_orders f
JOIN dim_customers c ON c.customer_id = f.customer_id
GROUP BY c.segment
ORDER BY total_sales DESC;

-- 7. Top 10 Products by Sales
SELECT *
FROM (
    SELECT p.product_name, p.category,
           ROUND(SUM(f.sales), 2) AS total_sales,
           ROUND(SUM(f.profit), 2) AS total_profit
    FROM fact_orders f
    JOIN dim_products p ON p.product_id = f.product_id
    GROUP BY p.product_name, p.category
    ORDER BY total_sales DESC
)
WHERE ROWNUM <= 10;

-- 8. Reporting View for Power BI
CREATE OR REPLACE VIEW vw_superstore_dashboard AS
SELECT
    f.line_id, f.order_id, f.order_date,
    EXTRACT(YEAR FROM f.order_date) AS order_year,
    TO_CHAR(f.order_date, 'YYYY-MM') AS year_month,
    c.customer_id, c.customer_name, c.segment,
    l.region, l.state, l.city,
    p.product_id, p.category, p.sub_category, p.product_name,
    f.sales, f.quantity, f.discount, f.profit
FROM fact_orders f
JOIN dim_customers c ON c.customer_id = f.customer_id
JOIN dim_products  p ON p.product_id  = f.product_id
JOIN dim_locations l ON l.location_id = f.location_id;
