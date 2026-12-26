-- ============================================================================
-- 01_create_tables.sql
-- Oracle SQL DDL for Sample Superstore Relational Tables + Staging Table
-- ============================================================================

-- 1. Staging table matching Dataset/superstore_cleaned.csv
CREATE TABLE stg_superstore (
    row_id           NUMBER(10),
    order_id         VARCHAR2(30)   NOT NULL,
    order_date       DATE           NOT NULL,
    ship_date        DATE           NOT NULL,
    ship_mode        VARCHAR2(30),
    customer_id      VARCHAR2(20)   NOT NULL,
    customer_name    VARCHAR2(100),
    segment          VARCHAR2(30),
    country          VARCHAR2(50),
    city             VARCHAR2(60),
    state            VARCHAR2(50),
    postal_code      VARCHAR2(15),
    region           VARCHAR2(20),
    product_id       VARCHAR2(30)   NOT NULL,
    category         VARCHAR2(40),
    sub_category     VARCHAR2(40),
    product_name     VARCHAR2(200),
    sales            NUMBER(12, 4)  NOT NULL,
    quantity         NUMBER(10)     NOT NULL,
    discount         NUMBER(5, 2),
    profit           NUMBER(12, 4)  NOT NULL,
    order_year       NUMBER(4),
    order_month      NUMBER(2),
    order_year_month VARCHAR2(7),
    shipping_days    NUMBER(5)
);

-- 2. Normalized Dimension Tables
CREATE TABLE dim_customers (
    customer_id   VARCHAR2(20) PRIMARY KEY,
    customer_name VARCHAR2(100) NOT NULL,
    segment       VARCHAR2(30)  NOT NULL
);

CREATE TABLE dim_products (
    product_id   VARCHAR2(30)  PRIMARY KEY,
    category     VARCHAR2(40)  NOT NULL,
    sub_category VARCHAR2(40)  NOT NULL,
    product_name VARCHAR2(200) NOT NULL
);

CREATE TABLE dim_locations (
    location_id NUMBER(10)   PRIMARY KEY,
    country     VARCHAR2(50) NOT NULL,
    region      VARCHAR2(20) NOT NULL,
    state       VARCHAR2(50) NOT NULL,
    city        VARCHAR2(60) NOT NULL,
    postal_code VARCHAR2(15) NOT NULL
);

-- 3. Fact Sales Table
CREATE TABLE fact_orders (
    line_id       NUMBER(10)    PRIMARY KEY,
    order_id      VARCHAR2(30)  NOT NULL,
    order_date    DATE          NOT NULL,
    ship_date     DATE          NOT NULL,
    ship_mode     VARCHAR2(30),
    customer_id   VARCHAR2(20)  NOT NULL REFERENCES dim_customers(customer_id),
    product_id    VARCHAR2(30)  NOT NULL REFERENCES dim_products(product_id),
    location_id   NUMBER(10)    NOT NULL REFERENCES dim_locations(location_id),
    sales         NUMBER(12, 4) NOT NULL,
    quantity      NUMBER(10)    NOT NULL,
    discount      NUMBER(5, 2),
    profit        NUMBER(12, 4) NOT NULL,
    shipping_days NUMBER(5)
);

-- 4. Populate Dimension & Fact Tables from Staging (after SQL*Loader import)
INSERT INTO dim_customers (customer_id, customer_name, segment)
SELECT customer_id, MAX(customer_name), MAX(segment)
FROM stg_superstore
GROUP BY customer_id;

INSERT INTO dim_products (product_id, category, sub_category, product_name)
SELECT product_id, MAX(category), MAX(sub_category), MAX(product_name)
FROM stg_superstore
GROUP BY product_id;

INSERT INTO dim_locations (location_id, country, region, state, city, postal_code)
SELECT ROW_NUMBER() OVER (ORDER BY region, state, city, postal_code),
       country, region, state, city, postal_code
FROM (SELECT DISTINCT country, region, state, city, postal_code FROM stg_superstore);

INSERT INTO fact_orders (
    line_id, order_id, order_date, ship_date, ship_mode,
    customer_id, product_id, location_id,
    sales, quantity, discount, profit, shipping_days
)
SELECT
    ROW_NUMBER() OVER (ORDER BY s.order_date, s.order_id, s.product_id),
    s.order_id,
    s.order_date,
    s.ship_date,
    s.ship_mode,
    s.customer_id,
    s.product_id,
    l.location_id,
    s.sales,
    s.quantity,
    s.discount,
    s.profit,
    s.shipping_days
FROM stg_superstore s
JOIN dim_locations l
  ON l.country = s.country
 AND l.region = s.region
 AND l.state = s.state
 AND l.city = s.city
 AND l.postal_code = s.postal_code;

COMMIT;
